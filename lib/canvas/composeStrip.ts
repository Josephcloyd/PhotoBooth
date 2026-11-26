import { getFilter, type FilterId } from "@/lib/filters";
import type { Layout, Rect } from "@/lib/layouts";
import type { Photo, Sticker } from "@/lib/booth/reducer";
import type { TemplateConfig, Paint } from "@/lib/templates";
import { hasFooterSideDecor, resolvePlacements } from "@/lib/templates/anchors";
import { motifAspect, type MotifId } from "@/lib/templates/motifs";
import { roundRectPath } from "@/lib/templates/painters";
import { mulberry32 } from "@/lib/filters/ops";
import { runFilter } from "@/lib/filters/runFilter";
import type { StripAssets } from "./assets";
import { coverCrop } from "./coverCrop";
import { drawPlaceholder } from "./placeholder";

export interface ComposeInput {
  layout: Layout;
  template: TemplateConfig;
  photos: ReadonlyArray<Photo | null>;
  filterId: FilterId;
  caption: string;
  dateText: string | null;
  hearts: boolean;
  /** 1 = full 300 DPI export; smaller values for on-screen previews. */
  scale: number;
  assets: StripAssets;
  /** Event logo shown in the header (replaces the template's header-center motif). */
  logo?: EventLogo | null;
  /** Guest-placed stickers, drawn on top of everything except the caption. */
  stickers?: ReadonlyArray<Sticker>;
  /** Guest-chosen border colour (null = template default). */
  borderColor?: string | null;
  /** Small credit line at the top of the strip, e.g. "BY: GETLAUNCH.PH" (event mode). */
  topLine?: string;
}

export interface EventLogo {
  image: CanvasImageSource;
  width: number;
  height: number;
}

/* ---------- filtered-photo cache (re-typing a caption must not re-filter) ---------- */

const MAX_CACHE = 48;
const filteredCache = new Map<string, HTMLCanvasElement>();

function cacheGet(key: string): HTMLCanvasElement | undefined {
  const hit = filteredCache.get(key);
  if (hit) {
    filteredCache.delete(key);
    filteredCache.set(key, hit);
  }
  return hit;
}

function cacheSet(key: string, value: HTMLCanvasElement): void {
  filteredCache.set(key, value);
  while (filteredCache.size > MAX_CACHE) {
    const oldest = filteredCache.keys().next().value;
    if (oldest === undefined) break;
    filteredCache.delete(oldest);
  }
}

export function clearFilterCache(): void {
  filteredCache.clear();
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function get2d(c: HTMLCanvasElement, willRead = false): CanvasRenderingContext2D {
  const ctx = c.getContext("2d", willRead ? { willReadFrequently: true } : undefined);
  if (!ctx) throw new Error("Your browser could not create a drawing canvas.");
  return ctx;
}

function slotSize(pxW: number, pxH: number): { w: number; h: number } {
  return { w: Math.max(1, Math.round(pxW)), h: Math.max(1, Math.round(pxH)) };
}

const slotKey = (photo: Photo, filterId: FilterId, w: number, h: number) => `${photo.id}|${filterId}|${w}x${h}`;

/** Cover-crops a photo to exactly w×h pixels (never stretched). */
function cropToSlot(photo: Photo, w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = makeCanvas(w, h);
  const ctx = get2d(canvas, true);
  const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo.source, sx, sy, sw, sh, 0, 0, w, h);
  return { canvas, ctx };
}

/**
 * Filters every slot photo ahead of drawing, in a Web Worker, so the main
 * thread stays responsive. composeStrip then finds them in the cache.
 */
export async function prepareFilteredPhotos(input: Pick<ComposeInput, "layout" | "photos" | "filterId" | "scale">): Promise<void> {
  if (input.filterId === "normal") return;
  await Promise.all(
    input.layout.slots.map(async (rect, i) => {
      const photo = input.photos[i];
      if (!photo) return;
      const { w, h } = slotSize(rect.w * input.scale, rect.h * input.scale);
      const key = slotKey(photo, input.filterId, w, h);
      if (cacheGet(key)) return;
      const { canvas, ctx } = cropToSlot(photo, w, h);
      ctx.putImageData(await runFilter(input.filterId, ctx.getImageData(0, 0, w, h), photo.seed), 0, 0);
      cacheSet(key, canvas);
    }),
  );
}

/** Async entry point: filters in the background, then draws. */
export async function renderStrip(input: ComposeInput): Promise<HTMLCanvasElement> {
  await prepareFilteredPhotos(input);
  return composeStrip(input);
}

/** Cover-crops a photo to the slot's pixel size and bakes the filter (sync fallback). */
function filteredPhoto(photo: Photo, filterId: FilterId, pxW: number, pxH: number): HTMLCanvasElement {
  const { w, h } = slotSize(pxW, pxH);
  const key = slotKey(photo, filterId, w, h);
  const cached = cacheGet(key);
  if (cached) return cached;

  const { canvas: c, ctx } = cropToSlot(photo, w, h);
  if (filterId !== "normal") {
    const img = ctx.getImageData(0, 0, w, h);
    const out = getFilter(filterId).apply(img, { seed: photo.seed });
    ctx.putImageData(new ImageData(new Uint8ClampedArray(out.data), w, h), 0, 0);
  }
  cacheSet(key, c);
  return c;
}

function makePaint(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  assets: StripAssets,
  seed: number,
  scale: number,
  borderColor: string | null,
): Paint {
  const unit = Math.min(layout.width, layout.height);
  return {
    ctx,
    W: layout.width,
    H: layout.height,
    unit,
    layout,
    scale,
    borderColor,
    year: String(new Date().getFullYear()),
    fonts: assets.fonts,
    rand: mulberry32(seed),
    motif: (id: MotifId, cx: number, cy: number, width: number, opts = {}) => {
      const img = assets.motifs.get(id);
      if (!img) return;
      const h = width / motifAspect(id);
      ctx.save();
      ctx.globalAlpha *= opts.opacity ?? 1;
      ctx.translate(cx, cy);
      if (opts.rotate) ctx.rotate((opts.rotate * Math.PI) / 180);
      if (opts.flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -width / 2, -h / 2, width, h);
      ctx.restore();
    },
  };
}

function drawDecorations(p: Paint, template: TemplateConfig, layer: "under" | "over", skipHeaderCenter = false): void {
  for (const d of template.decorations) {
    if ((d.layer ?? "over") !== layer) continue;
    if (skipHeaderCenter && d.anchor === "header-center") continue;
    for (const pl of resolvePlacements(p.layout, d, motifAspect(d.motif))) {
      p.motif(d.motif, pl.cx, pl.cy, pl.width, { rotate: d.rotate, opacity: d.opacity, flip: d.flip });
    }
  }
}

function drawSlot(p: Paint, input: ComposeInput, rect: Rect, index: number): void {
  const { ctx, unit } = p;
  const { template, photos, filterId, scale } = input;
  const slot = template.slot;
  const radius = slot.radius * Math.min(rect.w, rect.h);

  if (slot.paintFrame) slot.paintFrame(p, rect, index);
  if (slot.matte) {
    const m = slot.matte.width * unit;
    const outer = { x: rect.x - m, y: rect.y - m, w: rect.w + m * 2, h: rect.h + m * 2 };
    ctx.save();
    if (slot.shadow) {
      ctx.shadowColor = "rgba(59,35,64,0.22)";
      ctx.shadowBlur = unit * 0.02 * scale;
      ctx.shadowOffsetY = unit * 0.006 * scale;
    }
    ctx.fillStyle = slot.matte.color;
    roundRectPath(ctx, outer, radius + m);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  roundRectPath(ctx, rect, radius);
  ctx.clip();
  const photo = photos[index];
  if (photo) {
    ctx.drawImage(filteredPhoto(photo, filterId, rect.w * scale, rect.h * scale), rect.x, rect.y, rect.w, rect.h);
  } else {
    drawPlaceholder(ctx, rect, index);
  }
  if (input.hearts && filterId === "inlove") drawHeartSparkles(p, rect, photo?.seed ?? index + 1);
  if (slot.paintOverlay) slot.paintOverlay(p, rect, index);
  ctx.restore();

  if (slot.frame) {
    ctx.save();
    ctx.strokeStyle = slot.frame.color;
    ctx.lineWidth = Math.max(1, slot.frame.width * unit);
    roundRectPath(ctx, rect, radius);
    ctx.stroke();
    ctx.restore();
  }
}

/** "In Love" extra: a few floating hearts and sparkles, placed by the photo's seed. */
function drawHeartSparkles(p: Paint, rect: Rect, seed: number): void {
  const rand = mulberry32(seed * 7919);
  const s = Math.min(rect.w, rect.h);
  for (let i = 0; i < 6; i++) {
    const nearEdge = rand() > 0.5;
    const x = rect.x + (nearEdge ? (rand() > 0.5 ? 0.08 + rand() * 0.14 : 0.78 + rand() * 0.14) : 0.1 + rand() * 0.8) * rect.w;
    const y = rect.y + (0.06 + rand() * 0.3) * rect.h;
    const size = s * (0.05 + rand() * 0.06);
    p.motif(i % 3 === 2 ? "sparkle" : "heart", x, y, size, { rotate: (rand() - 0.5) * 30, opacity: 0.55 + rand() * 0.3 });
  }
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, maxW: number): number {
  let s = size;
  ctx.font = font(s);
  while (s > 10 && ctx.measureText(text).width > maxW) {
    s *= 0.92;
    ctx.font = font(s);
  }
  return s;
}

function drawCaption(p: Paint, input: ComposeInput): void {
  const { ctx, W, unit } = p;
  const { template, layout, assets } = input;
  const { footer } = layout;
  const cap = template.caption;
  const raw = input.caption.trim() || cap.defaultText;
  const text = cap.uppercase ? raw.toUpperCase() : raw;
  const maxW = W * (hasFooterSideDecor(template.decorations) ? 0.56 : 0.84);
  const family = assets.fonts[cap.font];
  const fontFor = (s: number) =>
    cap.font === "script" || cap.font === "typewriter"
      ? `${s}px ${family}`
      : cap.font === "serif"
        ? `italic 600 ${s}px ${family}`
        : `700 ${s}px ${family}`;
  const base = Math.min(footer.h * (cap.font === "script" ? 0.34 : 0.24), unit * (cap.font === "script" ? 0.11 : 0.075));
  const hasDate = Boolean(input.dateText);
  const cy = footer.y + footer.h * (hasDate ? 0.42 : 0.5);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const size = fitFont(ctx, text, fontFor, base, maxW);
  if (cap.box) {
    const textW = ctx.measureText(text).width;
    const padX = size * 0.9;
    const boxW = Math.min(W * 0.86, Math.max(textW + padX * 2, W * 0.5));
    const boxH = size * (hasDate ? 2.7 : 1.9);
    const boxY = cy - size * 0.95;
    ctx.save();
    ctx.fillStyle = cap.box.fill;
    roundRectPath(ctx, { x: (W - boxW) / 2, y: boxY, w: boxW, h: boxH }, size * 0.25);
    ctx.fill();
    if (cap.box.stroke) {
      ctx.strokeStyle = cap.box.stroke;
      ctx.lineWidth = Math.max(1.5, unit * 0.004);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = cap.color;
  ctx.font = fontFor(size);
  ctx.fillText(text, W / 2, cy);

  if (hasDate && input.dateText) {
    const dateSize = fitFont(ctx, input.dateText.toUpperCase(), (s) => (cap.font === "typewriter" ? `${s}px ${assets.fonts.typewriter}` : `600 ${s}px ${assets.fonts.sans}`), Math.min(footer.h * 0.085, unit * 0.026), maxW);
    ctx.fillStyle = cap.dateColor ?? cap.color;
    ctx.globalAlpha = 0.9;
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${dateSize * 0.18}px`;
    ctx.fillText(input.dateText.toUpperCase(), W / 2, cy + base * 0.62 + dateSize * 0.6);
  }
  ctx.restore();
}

/**
 * Draws the full strip synchronously (assets must already be loaded).
 * Returns a canvas of layout size × scale.
 */
export function composeStrip(input: ComposeInput): HTMLCanvasElement {
  const { layout, template, scale } = input;
  const canvas = makeCanvas(layout.width * scale, layout.height * scale);
  const ctx = get2d(canvas);
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = "high";

  const p = makePaint(ctx, layout, input.assets, hashString(template.slug + layout.id), scale, input.borderColor ?? null);

  ctx.fillStyle = template.background.color;
  ctx.fillRect(0, 0, layout.width, layout.height);
  template.background.paint?.(p);
  drawBorderBand(p, template);
  const hasLogo = Boolean(input.logo);
  drawDecorations(p, template, "under", hasLogo);
  layout.slots.forEach((rect, i) => drawSlot(p, input, rect, i));
  template.foreground?.(p);
  drawDecorations(p, template, "over", hasLogo);
  if (input.logo) drawLogo(p, input.logo);
  for (const st of input.stickers ?? []) {
    p.motif(st.motif, st.x * layout.width, st.y * layout.height, st.size * p.unit, { rotate: st.rotate });
  }
  drawCaption(p, input);
  if (input.topLine?.trim()) drawTopLine(p, input);
  return canvas;
}

/** Outer border band in the template colour, or the guest's chosen colour. */
function drawBorderBand(p: Paint, template: TemplateConfig): void {
  if (template.customBorder) return;
  const color = p.borderColor ?? template.border?.color;
  if (!color) return;
  const w = (template.border?.width ?? 0.03) * p.unit;
  const { ctx, W, H } = p;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.strokeRect(w / 2, w / 2, W - w, H - w);
  ctx.restore();
}

/** Typewriter credit line near the top edge, centred. */
function drawTopLine(p: Paint, input: ComposeInput): void {
  const { ctx, W, unit, layout } = p;
  const text = (input.topLine ?? "").trim().toUpperCase();
  const size = Math.min(unit * 0.03, layout.header.h * 0.16);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = input.template.caption.color;
  const fitted = fitFont(ctx, text, (s) => `${s}px ${input.assets.fonts.typewriter}`, size, W * 0.8);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${fitted * 0.12}px`;
  ctx.fillText(text, W / 2, layout.header.y + Math.max(unit * 0.035, layout.header.h * 0.14));
  ctx.restore();
}

/** Fits the event logo inside the header zone, centered, on a soft round backing. */
function drawLogo(p: Paint, logo: EventLogo): void {
  const { ctx, W, layout } = p;
  const { header } = layout;
  const maxH = header.h * 0.62;
  const maxW = W * 0.42;
  const ratio = Math.min(maxW / logo.width, maxH / logo.height);
  const w = logo.width * ratio;
  const h = logo.height * ratio;
  const cx = W / 2;
  const cy = header.y + header.h * 0.56;
  ctx.save();
  ctx.fillStyle = "rgba(255,252,247,0.85)";
  roundRectPath(ctx, { x: cx - w / 2 - h * 0.12, y: cy - h / 2 - h * 0.12, w: w + h * 0.24, h: h * 1.24 }, h * 0.3);
  ctx.fill();
  ctx.drawImage(logo.image, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
