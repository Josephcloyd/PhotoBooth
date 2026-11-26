/** Export helpers: everything stays on the device (Blob + object URLs). */

export function canvasToBlob(canvas: HTMLCanvasElement, type: "image/png" | "image/jpeg", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image file."))),
      type,
      quality,
    );
  });
}

/**
 * Two 2x6 strips side by side on one 4x6 sheet (1200x1800), with a faint
 * center cut guide.
 */
export function twoUpSheet(strip: HTMLCanvasElement): HTMLCanvasElement {
  const sheet = document.createElement("canvas");
  sheet.width = strip.width * 2;
  sheet.height = strip.height;
  const ctx = sheet.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");
  ctx.drawImage(strip, 0, 0);
  ctx.drawImage(strip, strip.width, 0);
  ctx.save();
  ctx.strokeStyle = "rgba(59,35,64,0.25)";
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(strip.width, 0);
  ctx.lineTo(strip.width, sheet.height);
  ctx.stroke();
  ctx.restore();
  return sheet;
}

/** Flattens onto white for JPEG (which has no transparency). */
export function flattenForJpeg(canvas: HTMLCanvasElement, maxSide?: number): HTMLCanvasElement {
  const ratio = maxSide ? Math.min(1, maxSide / Math.max(canvas.width, canvas.height)) : 1;
  const out = document.createElement("canvas");
  out.width = Math.round(canvas.width * ratio);
  out.height = Math.round(canvas.height * ratio);
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, 0, 0, out.width, out.height);
  return out;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give Safari time to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function stripFilename(ext: string, suffix = "", now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  return `barrio-fiesta-booth-${stamp}${suffix ? `-${suffix}` : ""}.${ext}`;
}

export function formatStampDate(date = new Date()): string {
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
