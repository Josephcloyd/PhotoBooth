"use client";

import type { EventLogo } from "@/lib/canvas/composeStrip";

/**
 * The event logo is kept on the host's device (IndexedDB), never uploaded.
 * It can't travel in a share link, so each device used as a booth needs it
 * added once on the Event setup page.
 */

const DB = "fiesta-booth-event";
const STORE = "assets";
const KEY = "logo";
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const LOGO_TYPES = /^image\/(png|jpeg|webp|svg\+xml|gif)$/;
/** Logos are downscaled to this long side: crisp at 300 DPI header sizes, small in storage. */
const LOGO_MAX_SIDE = 900;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("Storage unavailable"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Storage unavailable"));
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req.result);
      t.onerror = () => reject(t.error ?? new Error("Storage error"));
    });
  } finally {
    db.close();
  }
}

export class LogoError extends Error {}

async function toLogo(blob: Blob): Promise<EventLogo> {
  const bmp = await createImageBitmap(blob);
  const ratio = Math.min(1, LOGO_MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * ratio));
  c.height = Math.max(1, Math.round(bmp.height * ratio));
  const ctx = c.getContext("2d");
  if (!ctx) throw new LogoError("Your browser could not process the logo.");
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return { image: c, width: c.width, height: c.height };
}

/** Validates, stores and returns the logo ready for drawing. */
export async function saveLogo(file: File): Promise<EventLogo> {
  if (!LOGO_TYPES.test(file.type)) throw new LogoError("Please choose a PNG, JPG, WebP, GIF or SVG image.");
  if (file.size > MAX_LOGO_BYTES) throw new LogoError("That logo is larger than 5 MB. Please use a smaller file.");
  let logo: EventLogo;
  try {
    logo = await toLogo(file);
  } catch {
    throw new LogoError("We couldn't read that image. Try a PNG with a transparent background.");
  }
  try {
    await tx("readwrite", (s) => s.put(file, KEY));
  } catch {
    throw new LogoError("Couldn't save the logo on this device (private browsing?). It will work until you close the tab.");
  }
  return logo;
}

export async function loadLogo(): Promise<EventLogo | null> {
  try {
    const blob = await tx<unknown>("readonly", (s) => s.get(KEY));
    return blob instanceof Blob ? await toLogo(blob) : null;
  } catch {
    return null;
  }
}

export async function clearLogo(): Promise<void> {
  try {
    await tx("readwrite", (s) => s.delete(KEY));
  } catch {
    // nothing stored
  }
}
