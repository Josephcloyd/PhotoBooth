import type { Photo } from "./reducer";

/** Captures are downscaled to this long side: plenty for 300 DPI slots, light on phone memory. */
export const MAX_CAPTURE_SIDE = 1600;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ACCEPTED_UPLOAD = /^image\/(jpeg|png|webp|heic|heif|gif|avif)$/i;

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `p-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function newSeed(): number {
  return (Math.random() * 2 ** 31) | 0;
}

export function fitWithin(w: number, h: number, maxSide: number): { w: number; h: number } {
  const ratio = Math.min(1, maxSide / Math.max(w, h));
  return { w: Math.round(w * ratio), h: Math.round(h * ratio) };
}

function drawToCanvas(source: CanvasImageSource, srcW: number, srcH: number, mirror: boolean): HTMLCanvasElement {
  const { w, h } = fitWithin(srcW, srcH, MAX_CAPTURE_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  return canvas;
}

/** Grabs the current video frame (mirrored to match the selfie preview when asked). */
export function captureFrame(video: HTMLVideoElement, mirror: boolean): Photo {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) throw new Error("The camera isn't ready yet. Please try again.");
  const canvas = drawToCanvas(video, vw, vh, mirror);
  return { id: newId(), source: canvas, width: canvas.width, height: canvas.height, seed: newSeed() };
}

interface ImageCaptureLike {
  takePhoto: () => Promise<Blob>;
}
type ImageCaptureCtor = new (track: MediaStreamTrack) => ImageCaptureLike;

const HIGH_RES_TIMEOUT_MS = 2500;

/** True where the browser can take a full-resolution still (mainly Chrome on Android). */
export function canCaptureHighRes(): boolean {
  return typeof window !== "undefined" && "ImageCapture" in window;
}

function timeout<T>(ms: number): Promise<T> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

/**
 * Prefers the camera's still-photo mode (sharper than a video frame on many
 * Android phones), falling back to grabbing the current video frame if it's
 * unsupported, slow, or fails.
 */
export async function capturePhoto(video: HTMLVideoElement, stream: MediaStream | null, mirror: boolean): Promise<Photo> {
  const track = stream?.getVideoTracks()[0];
  const Ctor = (window as unknown as { ImageCapture?: ImageCaptureCtor }).ImageCapture;
  if (track && Ctor && track.readyState === "live") {
    try {
      const blob = await Promise.race([new Ctor(track).takePhoto(), timeout<Blob>(HIGH_RES_TIMEOUT_MS)]);
      const bmp = await createImageBitmap(blob);
      try {
        // Only worth it if the still is actually bigger than the video frame.
        if (bmp.width * bmp.height > video.videoWidth * video.videoHeight) {
          const canvas = drawToCanvas(bmp, bmp.width, bmp.height, mirror);
          return { id: newId(), source: canvas, width: canvas.width, height: canvas.height, seed: newSeed() };
        }
      } finally {
        bmp.close();
      }
    } catch {
      // fall through to the video frame
    }
  }
  return captureFrame(video, mirror);
}

export class UploadError extends Error {}

/** Turns an uploaded file into a Photo, honouring EXIF orientation. */
export async function fileToPhoto(file: File): Promise<Photo> {
  if (!ACCEPTED_UPLOAD.test(file.type)) throw new UploadError(`"${file.name}" isn't a supported image.`);
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(`"${file.name}" is larger than 25 MB.`);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UploadError(`We couldn't read "${file.name}". Try a JPG or PNG.`);
  }
  try {
    const canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height, false);
    return { id: newId(), source: canvas, width: canvas.width, height: canvas.height, seed: newSeed() };
  } finally {
    bitmap.close();
  }
}
