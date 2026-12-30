import { ParcelItem } from '../types';

// IndexedDB rather than localStorage: evidence photos are multi-MB data URLs (localStorage caps at ~5MB).
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const openStore = (mode: IDBTransactionMode) =>
  new Promise<IDBObjectStore>((resolve, reject) => {
    const req = indexedDB.open('balsongbiseo', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result.transaction('kv', mode).objectStore('kv'));
    req.onerror = () => reject(req.error);
  });

const done = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

/** Saves the work list on this device. Each source photo is stored once, not once per row. */
export async function saveItems(items: ParcelItem[]): Promise<void> {
  const store = await openStore('readwrite');
  if (items.length === 0) {
    await done(store.delete('items'));
    return;
  }
  const images: string[] = [];
  const rows = items.map(({ sourceImagePreview, cropPreviewUrl, ...rest }) => {
    let img = -1;
    if (sourceImagePreview) {
      img = images.indexOf(sourceImagePreview);
      if (img < 0) img = images.push(sourceImagePreview) - 1;
    }
    return { ...rest, img };
  });
  await done(store.put({ savedAt: Date.now(), images, rows }, 'items'));
}

/** Reads the saved work list and when it was saved; work older than 7 days is deleted instead. */
export async function loadItems(): Promise<{ items: ParcelItem[]; savedAt: number }> {
  const store = await openStore('readwrite');
  const saved = await done(store.get('items'));
  if (!saved) return { items: [], savedAt: 0 };
  if (Date.now() - saved.savedAt > MAX_AGE_MS) {
    await done(store.delete('items'));
    return { items: [], savedAt: 0 };
  }
  const items = saved.rows.map(({ img, ...rest }: any) => ({
    ...rest,
    sourceImagePreview: saved.images[img],
    cropPreviewUrl: saved.images[img],
  }));
  return { items, savedAt: saved.savedAt };
}
