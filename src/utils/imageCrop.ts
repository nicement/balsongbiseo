import { BoundingBox } from '../types';

/**
 * Normalizes and clamps bounding box coordinates (0~1000 scale).
 */
export function normalizeBoundingBox(box?: BoundingBox): BoundingBox {
  if (!box) {
    return { ymin: 150, xmin: 50, ymax: 300, xmax: 950 };
  }
  let ymin = Math.max(0, Math.min(1000, Number(box.ymin) || 0));
  let xmin = Math.max(0, Math.min(1000, Number(box.xmin) || 0));
  let ymax = Math.max(0, Math.min(1000, Number(box.ymax) || 1000));
  let xmax = Math.max(0, Math.min(1000, Number(box.xmax) || 1000));

  if (ymin > ymax) [ymin, ymax] = [ymax, ymin];
  if (xmin > xmax) [xmin, xmax] = [xmax, xmin];

  // Guarantee minimum height and width (kept small: rows of a dense sheet are only ~10-20 units tall)
  if (ymax - ymin < 6) ymax = Math.min(1000, ymin + 12);
  if (xmax - xmin < 40) xmax = Math.min(1000, xmin + 80);

  return { ymin, xmin, ymax, xmax };
}

/**
 * Creates default bounding boxes for items when an image doesn't provide explicit coordinates
 * (e.g. from sample preset or client-side fallback).
 * Divides the handwriting lines proportionally by row so each item gets its exact distinct row slice!
 */
export function estimateBoundingBox(
  itemIndex: number,
  totalItems: number
): BoundingBox {
  const safeTotal = Math.max(1, totalItems);
  // Header on paper takes top ~15%
  const headerOffset = 150;
  const contentHeight = 780;
  const rowHeight = contentHeight / safeTotal;

  const ymin = Math.round(headerOffset + itemIndex * rowHeight);
  const ymax = Math.round(Math.min(980, ymin + rowHeight * 0.92));

  return {
    ymin,
    xmin: 60,
    ymax,
    xmax: 960,
  };
}

/**
 * Robust offscreen Canvas image crop utility.
 * Takes an image URL/Data URL and normalized bounding box (0~1000)
 * and returns a crisp Data URL of the cropped snippet.
 */
export async function cropImageRegion(
  imageSource: string,
  box: BoundingBox,
  paddingPercent: number = 2
): Promise<string> {
  return new Promise((resolve) => {
    if (!imageSource) {
      resolve('');
      return;
    }

    const img = new Image();
    // CRITICAL: Do NOT set crossOrigin on blob: or data: URLs, as Chromium & WebKit reject them with CORS errors!
    if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      try {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;

        if (width === 0 || height === 0) {
          resolve(imageSource);
          return;
        }

        const safeBox = normalizeBoundingBox(box);
        let { ymin, xmin, ymax, xmax } = safeBox;

        // Apply gentle padding
        const padY = ((ymax - ymin) * paddingPercent) / 100;
        const padX = ((xmax - xmin) * paddingPercent) / 100;

        ymin = Math.max(0, ymin - padY);
        xmin = Math.max(0, xmin - padX);
        ymax = Math.min(1000, ymax + padY);
        xmax = Math.min(1000, xmax + padX);

        const cropX = Math.round((xmin / 1000) * width);
        const cropY = Math.round((ymin / 1000) * height);
        const cropW = Math.max(20, Math.round(((xmax - xmin) / 1000) * width));
        const cropH = Math.max(20, Math.round(((ymax - ymin) / 1000) * height));

        const canvas = document.createElement('canvas');
        canvas.width = cropW;
        canvas.height = cropH;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageSource);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch (err) {
        console.warn('Canvas crop fallback:', err);
        resolve(imageSource);
      }
    };

    img.onerror = (err) => {
      console.warn('Failed to load image for crop:', err);
      resolve(imageSource);
    };

    img.src = imageSource;
  });
}

/**
 * Re-encodes a photo as an upright JPEG data URL (EXIF rotation baked in, long side capped).
 * The same pixels go to the AI and to the evidence crop, so returned box coordinates line up,
 * and the data URL stays valid after the upload queue's blob URL is revoked.
 */
export async function normalizeImageToDataUrl(file: Blob, maxSide: number = 3072): Promise<string> {
  const readRaw = () =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx || canvas.width === 0 || canvas.height === 0) return readRaw();
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    // Browser cannot decode this format (e.g. HEIC on desktop): send the original bytes as-is
    return readRaw();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Corrects drifting row boxes on table photos (e.g. a printed/spreadsheet list).
 *
 * The AI's row boxes are usually spaced slightly wrong, so the error grows row after row.
 * The photo itself is periodic (grid lines / gaps between text rows), so each row is re-located
 * from the previous one: the step the AI reported is nudged (by at most ~half a row) to the shift
 * at which the brightness profile best matches itself. Non-table inputs are returned unchanged.
 */
export async function refineRowBoxes(imageSource: string, boxes: BoundingBox[]): Promise<BoundingBox[]> {
  if (boxes.length < 4) return boxes;
  for (let i = 1; i < boxes.length; i++) {
    if (boxes[i].ymin <= boxes[i - 1].ymin) return boxes; // not a single top-to-bottom list
  }

  const img = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = imageSource;
    });
  } catch {
    return boxes;
  }
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  if (!W || !H) return boxes;

  // Only thin, wide rows: handwritten memos and labels are left to the AI's boxes
  const isThin = (b: BoundingBox) => ((b.xmax - b.xmin) * W) / Math.max(1, (b.ymax - b.ymin) * H) > 6;
  if (boxes.filter(isThin).length < boxes.length * 0.8) return boxes;

  // Brightness profile down a narrow strip through the middle of the rows
  // (narrow so that a slightly tilted photo doesn't smear neighbouring rows together)
  const xmin = Math.min(...boxes.map((b) => b.xmin));
  const xmax = Math.max(...boxes.map((b) => b.xmax));
  const stripX = ((xmin + (xmax - xmin) * 0.35) / 1000) * W;
  const stripW = Math.max(8, (((xmax - xmin) * 0.3) / 1000) * W);
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return boxes;
  ctx.drawImage(img, stripX, 0, stripW, H, 0, 0, 32, H);
  const data = ctx.getImageData(0, 0, 32, H).data;
  const profile = new Float32Array(H);
  for (let y = 0; y < H; y++) {
    let sum = 0;
    for (let x = 0; x < 32; x++) {
      const i = (y * 32 + x) * 4;
      sum += data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    }
    profile[y] = sum / 32;
  }

  const tops = boxes.map((b) => (b.ymin / 1000) * H);
  const steps = tops.slice(1).map((t, i) => t - tops[i]).sort((a, b) => a - b);
  const pitch = steps[Math.floor(steps.length / 2)];
  if (pitch < 6) return boxes; // rows too small to tell apart

  // Similarity of the profile around `y` with itself shifted down by `shift` (normalized cross-correlation)
  const similarity = (y: number, shift: number) => {
    const from = Math.round(y - pitch * 0.25);
    const len = Math.round(pitch * 1.5);
    if (from < 0 || from + shift + len >= H) return -1;
    let ma = 0;
    let mb = 0;
    for (let i = 0; i < len; i++) {
      ma += profile[from + i];
      mb += profile[from + shift + i];
    }
    ma /= len;
    mb /= len;
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let i = 0; i < len; i++) {
      const a = profile[from + i] - ma;
      const b = profile[from + shift + i] - mb;
      ab += a * b;
      aa += a * a;
      bb += b * b;
    }
    return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : -1;
  };

  const refined = [tops[0]];
  for (let k = 1; k < tops.length; k++) {
    const prev = refined[k - 1];
    const reported = tops[k] - tops[k - 1];
    let best = reported;
    let bestScore = 0.5; // below this the photo isn't periodic enough here: keep the AI's step
    const reach = Math.round(pitch * 0.45);
    for (let d = -reach; d <= reach; d++) {
      const shift = Math.round(reported) + d;
      if (shift < 1) continue;
      // Prefer the smallest correction among near-equal matches
      const score = similarity(prev, shift) - (Math.abs(d) / pitch) * 0.05;
      if (score > bestScore) {
        bestScore = score;
        best = shift;
      }
    }
    refined.push(prev + best);
  }

  return boxes.map((b, k) => {
    const ymin = Math.max(0, Math.min(1000, (refined[k] / H) * 1000));
    return { ...b, ymin, ymax: Math.min(1000, ymin + (b.ymax - b.ymin)) };
  });
}
