"use client";

import type { BoothState, Photo } from "./reducer";
import { parseSessionMeta, toSessionMeta, type SessionMeta } from "./sessionMeta";

/**
 * Keeps an in-progress strip in IndexedDB so a refresh or a quick switch to
 * another app doesn't lose the photos. Stored only on this device, expires
 * after 24 hours, and is never used in event (kiosk) mode.
 */

const DB_NAME = "fiesta-booth";
const STORE = "session";
const KEY = "current";
const JPEG_QUALITY = 0.92;

interface StoredSession {
  meta: SessionMeta;
  blobs: Record<string, Blob>;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Could not open storage"));
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error ?? new Error("Storage error"));
      tx.onabort = () => reject(tx.error ?? new Error("Storage aborted"));
    });
  } finally {
    db.close();
  }
}

/** Encoded JPEGs per photo id, so each photo is only encoded once. */
const blobCache = new Map<string, Blob>();

async function photoBlob(p: Photo): Promise<Blob> {
  const hit = blobCache.get(p.id);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = p.width;
  c.height = p.height;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.drawImage(p.source, 0, 0, p.width, p.height);
  const blob = await new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), "image/jpeg", JPEG_QUALITY),
  );
  blobCache.set(p.id, blob);
  return blob;
}

export async function saveSession(state: BoothState): Promise<void> {
  const blobs: Record<string, Blob> = {};
  for (const p of state.photos) if (p) blobs[p.id] = await photoBlob(p);
  const record: StoredSession = { meta: toSessionMeta({ ...state, retakeIndex: null }), blobs };
  await withStore("readwrite", (s) => s.put(record, KEY));
}

export async function clearSession(): Promise<void> {
  blobCache.clear();
  try {
    await withStore("readwrite", (s) => s.delete(KEY));
  } catch {
    // Storage unavailable (private mode): nothing was saved, nothing to clear.
  }
}

async function blobToPhoto(blob: Blob, meta: { id: string; seed: number }): Promise<Photo> {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  blobCache.set(meta.id, blob);
  return { id: meta.id, source: c, width: c.width, height: c.height, seed: meta.seed };
}

/** Returns a restorable state, or null if there's nothing valid to resume. */
export async function loadSession(): Promise<BoothState | null> {
  let raw: unknown;
  try {
    raw = await withStore("readonly", (s) => s.get(KEY));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Partial<StoredSession>;
  const meta = parseSessionMeta(record.meta);
  if (!meta || !record.blobs || !meta.photos.some((p) => p !== null)) {
    await clearSession();
    return null;
  }
  try {
    const photos = await Promise.all(
      meta.photos.map((m) => {
        if (!m) return null;
        const blob = record.blobs?.[m.id];
        if (!(blob instanceof Blob)) throw new Error("missing photo");
        return blobToPhoto(blob, m);
      }),
    );
    const complete = photos.every((p) => p !== null);
    return {
      step: meta.step === "review" && !complete ? "camera" : meta.step,
      layoutId: meta.layoutId,
      templateSlug: meta.templateSlug,
      filterId: meta.filterId,
      filterChosen: meta.filterChosen,
      photos,
      retakeIndex: null,
      caption: meta.caption,
      showDate: meta.showDate,
      hearts: meta.hearts,
      stickers: meta.stickers,
      borderColor: meta.borderColor,
    };
  } catch {
    await clearSession();
    return null;
  }
}
