import type { Photo } from "@/lib/booth/reducer";
import type { FilterId } from "@/lib/filters";
import { runFilter } from "@/lib/filters/runFilter";
import type { Layout } from "@/lib/layouts";
import type { TemplateConfig } from "@/lib/templates";
import type { CanvasFonts } from "@/lib/canvas/assets";
import { coverCrop } from "@/lib/canvas/coverCrop";
import { stripFilename } from "@/lib/canvas/exporters";

/** Long side of each GIF frame: big enough for chats, small enough to send quickly. */
export const GIF_MAX_SIDE = 520;
export const GIF_FRAME_MS = 650;
const FOOTER_RATIO = 0.16;

/** Frame size for a slot aspect ratio, plus a caption band under the photo. */
export function gifFrameSize(slotW: number, slotH: number): { w: number; photoH: number; h: number } {
  const ratio = slotW / slotH;
  const w = ratio >= 1 ? GIF_MAX_SIDE : Math.round(GIF_MAX_SIDE * ratio);
  const photoH = Math.round(w / ratio);
  const h = photoH + Math.round(w * FOOTER_RATIO);
  return { w, photoH, h };
}

interface GifInput {
  layout: Layout;
  template: TemplateConfig;
  photos: ReadonlyArray<Photo | null>;
  filterId: FilterId;
  caption: string;
  fonts: CanvasFonts;
}

/** Animated, looping GIF of the shots (filtered), each framed with the caption. */
export async function stripGif(input: GifInput): Promise<File> {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const slot = input.layout.slots[0];
  const { w, photoH, h } = gifFrameSize(slot.w, slot.h);
  const photos = input.photos.filter((p): p is Photo => p !== null);
  if (!photos.length) throw new Error("Take some photos first.");

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");

  const gif = GIFEncoder();
  const cap = input.template.caption;
  const text = input.caption.trim() || cap.defaultText;
  const family = input.fonts[cap.font];
  const fontSize = Math.round((h - photoH) * (cap.font === "script" ? 0.55 : 0.4));
  const font = cap.font === "script" ? `${fontSize}px ${family}` : cap.font === "serif" ? `italic 600 ${fontSize}px ${family}` : `700 ${fontSize}px ${family}`;

  for (const photo of photos) {
    ctx.fillStyle = input.template.background.color;
    ctx.fillRect(0, 0, w, h);
    const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, w, photoH);
    ctx.drawImage(photo.source, sx, sy, sw, sh, 0, 0, w, photoH);
    if (input.filterId !== "normal") {
      ctx.putImageData(await runFilter(input.filterId, ctx.getImageData(0, 0, w, photoH), photo.seed), 0, 0);
    }
    ctx.fillStyle = cap.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font;
    ctx.fillText(text, w / 2, photoH + (h - photoH) / 2, w * 0.9);

    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), w, h, { palette, delay: GIF_FRAME_MS, repeat: 0 });
  }
  gif.finish();
  const bytes = gif.bytes();
  return new File([new Uint8Array(bytes)], stripFilename("gif", "animated"), { type: "image/gif" });
}
