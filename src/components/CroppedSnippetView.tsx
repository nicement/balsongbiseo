import React, { useRef, useEffect, useState } from 'react';
import { BoundingBox } from '../types';
import { normalizeBoundingBox } from '../utils/imageCrop';
import { ZoomIn } from 'lucide-react';

interface CroppedSnippetViewProps {
  imageUrl?: string;
  box?: BoundingBox;
  alt?: string;
  className?: string;
  itemNumber?: number;
  onOpenInspect?: () => void;
}

export const CroppedSnippetView: React.FC<CroppedSnippetViewProps> = ({
  imageUrl,
  box,
  alt = '원본 사진 근거',
  className = '',
  itemNumber,
  onOpenInspect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasRenderedCanvas, setHasRenderedCanvas] = useState(false);
  // Display height (px) when the strip is shown at readable size with sideways scrolling
  const [scrollHeight, setScrollHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (width === 0 || height === 0) return;

      const safeBox = normalizeBoundingBox(box);
      // Add slight padding around the text
      const padY = ((safeBox.ymax - safeBox.ymin) * 3) / 100;
      const padX = ((safeBox.xmax - safeBox.xmin) * 2) / 100;

      const ymin = Math.max(0, safeBox.ymin - padY);
      const xmin = Math.max(0, safeBox.xmin - padX);
      const ymax = Math.min(1000, safeBox.ymax + padY);
      const xmax = Math.min(1000, safeBox.xmax + padX);

      const cropX = Math.round((xmin / 1000) * width);
      const cropW = Math.max(20, Math.round(((xmax - xmin) / 1000) * width));
      const boxY = Math.round((ymin / 1000) * height);
      const boxH = Math.max(20, Math.round(((ymax - ymin) / 1000) * height));

      // A single spreadsheet row is a very thin strip: include the rows above and below.
      // The target row is deliberately not outlined: the AI's row position isn't exact enough to point at one line.
      const isThinRow = cropW / boxH > 8;
      const cropH = isThinRow ? Math.min(height, boxH * 3) : boxH;
      const cropY = isThinRow ? Math.max(0, Math.min(height - cropH, boxY - boxH)) : boxY;

      canvas.width = cropW;
      canvas.height = cropH;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

      // Squeezing a wide strip into the card width makes the text unreadable on phones:
      // keep a readable height and let it scroll sideways (skipped for tiny thumbnails).
      const containerHeight = containerRef.current?.clientHeight || 0;
      setScrollHeight(cropW / cropH > 4 && containerHeight >= 100 ? Math.min(100, containerHeight - 16) : null);
      setHasRenderedCanvas(true);
    };

    img.src = imageUrl;
  }, [imageUrl, box]);

  if (!imageUrl) {
    return (
      <div className={`flex items-center justify-center bg-neutral-900 text-neutral-500 text-xs rounded-lg p-4 ${className}`}>
        연결된 원본 사진 없음
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={onOpenInspect}
      className={`relative group bg-neutral-950 rounded-xl overflow-hidden border border-neutral-800 flex items-center justify-center cursor-pointer transition-all hover:border-emerald-500 ${className}`}
      title="클릭하여 원본과 1:1 대조 및 확대"
    >
      <div className="flex items-center w-full h-full overflow-x-auto">
        <canvas
          ref={canvasRef}
          className={`m-auto select-none ${scrollHeight ? 'max-w-none' : 'max-h-full max-w-full object-contain'}`}
          style={{
            display: hasRenderedCanvas ? 'block' : 'none',
            ...(scrollHeight ? { height: scrollHeight, width: 'auto' } : {}),
          }}
        />
      </div>

      {!hasRenderedCanvas && (
        <img
          src={imageUrl}
          alt={alt}
          className="max-h-full max-w-full object-contain select-none opacity-40"
        />
      )}

      {/* Item index badge */}
      {typeof itemNumber === 'number' && (
        <span className="absolute top-2 left-2 bg-neutral-900/90 text-emerald-400 font-extrabold text-[11px] px-2 py-0.5 rounded-md border border-neutral-700 shadow-sm">
          {itemNumber}번 건 근거
        </span>
      )}

      {/* Hover action overlay */}
      <div className="absolute inset-0 bg-neutral-950/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
        <span className="bg-neutral-900/95 text-white text-xs px-2.5 py-1 rounded-full font-bold shadow-lg border border-neutral-700 flex items-center gap-1">
          <ZoomIn className="w-3.5 h-3.5 text-emerald-400" />
          <span>확대 대조</span>
        </span>
      </div>
    </div>
  );
};
