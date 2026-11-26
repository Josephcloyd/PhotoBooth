import type { FilterId } from "@/lib/filters";
import { runFilter } from "@/lib/filters/runFilter";
import type { Photo } from "@/lib/booth/reducer";
import { canvasToBlob, flattenForJpeg, stripFilename } from "@/lib/canvas/exporters";

/**
 * "E-copy" = the digital copy a guest takes home. Without a server there are
 * three ways to hand it over, all produced here on the device:
 *  1. Full-quality PNG (print-ready, 300 DPI)
 *  2. Phone-friendly JPG (small enough for Messenger / Viber / email)
 *  3. ZIP of the individual filtered photos
 * plus the Web Share API, which opens the phone's share sheet (Messenger,
 * Viber, Gmail, AirDrop, Nearby Share, ...).
 */

export const SOCIAL_MAX_SIDE = 1600;
export const SOCIAL_JPEG_QUALITY = 0.9;

export async function stripPng(strip: HTMLCanvasElement): Promise<File> {
  const blob = await canvasToBlob(strip, "image/png");
  return new File([blob], stripFilename("png"), { type: "image/png" });
}

export async function stripJpeg(strip: HTMLCanvasElement): Promise<File> {
  const blob = await canvasToBlob(flattenForJpeg(strip, SOCIAL_MAX_SIDE), "image/jpeg", SOCIAL_JPEG_QUALITY);
  return new File([blob], stripFilename("jpg", "ecopy"), { type: "image/jpeg" });
}

/** One filtered photo at its captured resolution (uncropped). */
async function photoJpeg(photo: Photo, filterId: FilterId): Promise<Blob> {
  const c = document.createElement("canvas");
  c.width = photo.width;
  c.height = photo.height;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");
  ctx.drawImage(photo.source, 0, 0, photo.width, photo.height);
  if (filterId !== "normal") {
    ctx.putImageData(await runFilter(filterId, ctx.getImageData(0, 0, c.width, c.height), photo.seed), 0, 0);
  }
  return canvasToBlob(c, "image/jpeg", 0.92);
}

export async function photosZip(photos: ReadonlyArray<Photo | null>, filterId: FilterId): Promise<File> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const real = photos.filter((p): p is Photo => p !== null);
  for (let i = 0; i < real.length; i++) {
    zip.file(`shot-${i + 1}.jpg`, await photoJpeg(real[i], filterId));
  }
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  return new File([blob], stripFilename("zip", "photos"), { type: "application/zip" });
}

export function canShareFiles(files: File[]): boolean {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files });
  } catch {
    return false;
  }
}

export type ShareResult = "shared" | "cancelled" | "unsupported";

export async function shareFiles(files: File[], text: string): Promise<ShareResult> {
  if (!canShareFiles(files)) return "unsupported";
  try {
    await navigator.share({ files, title: "My Barrio Fiesta Booth photo strip", text });
    return "shared";
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    throw err instanceof Error ? err : new Error("Sharing failed.");
  }
}
