import {
  blend,
  bloom,
  cloneImage,
  colorChain,
  fadeBlacks,
  grain,
  lerpColor,
  liftHighlights,
  vignette,
} from "./ops";
import type { FilterDef, FilterId, PixelImage, RGB } from "./types";

export type { FilterDef, FilterId, FilterOptions, PixelImage, PreviewOverlay } from "./types";

/** Tiny tiled SVG noise used for the preview grain overlay (no network). */
const GRAIN_SVG =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.2 -0.1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const AMBER: RGB = [255, 200, 140];
const ROSE: RGB = [255, 170, 190];
const PINK: RGB = [255, 182, 213];
const LAVENDER: RGB = [196, 170, 255];
const LEAK: RGB = [255, 176, 120];

const normal: FilterDef = {
  id: "normal",
  name: "Normal",
  tagline: "True to life",
  preview: { css: "none", overlays: [] },
  apply: (img) => cloneImage(img),
};

const vintage: FilterDef = {
  id: "vintage",
  name: "Vintage",
  tagline: "Lola's photo album",
  preview: {
    css: "sepia(0.35) contrast(1.1) saturate(0.8) brightness(1.05)",
    overlays: [
      { background: "rgb(255,200,140)", blend: "multiply", opacity: 0.15 },
      { background: "rgb(24,17,14)", blend: "lighten", opacity: 1 },
      { background: "radial-gradient(ellipse at center, transparent 50%, rgba(40,22,12,0.55) 100%)", blend: "normal" },
      { background: GRAIN_SVG, blend: "overlay", opacity: 0.35 },
    ],
  },
  apply: (img, { seed }) => {
    let out = colorChain(img, [
      { kind: "sepia", amount: 0.35 },
      { kind: "contrast", amount: 1.1 },
      { kind: "saturate", amount: 0.8 },
      { kind: "brightness", amount: 1.05 },
    ]);
    out = blend(out, "multiply", AMBER, 0.15);
    out = fadeBlacks(out, 24);
    out = vignette(out, 0.42, 0.4);
    return grain(out, 7, seed);
  },
};

const rosy: FilterDef = {
  id: "rosy",
  name: "Rosy",
  tagline: "Blushing cheeks",
  preview: {
    css: "brightness(1.05) saturate(1.1)",
    overlays: [
      { background: "rgb(255,170,190)", blend: "soft-light", opacity: 0.22 },
      { background: "radial-gradient(ellipse at 50% 35%, rgba(255,255,255,0.18), transparent 70%)", blend: "screen" },
    ],
  },
  apply: (img) => {
    let out = colorChain(img, [
      { kind: "brightness", amount: 1.05 },
      { kind: "saturate", amount: 1.1 },
    ]);
    out = blend(out, "softLight", ROSE, 0.22);
    return liftHighlights(out, 0.08);
  },
};

const inLove: FilterDef = {
  id: "inlove",
  name: "In Love",
  tagline: "Kilig glow",
  preview: {
    css: "brightness(1.08) contrast(0.95) saturate(1.15) hue-rotate(-8deg)",
    overlays: [
      { background: "linear-gradient(135deg, rgb(255,182,213), rgb(196,170,255))", blend: "screen", opacity: 0.18 },
      { background: "radial-gradient(circle at 100% 0%, rgba(255,176,120,0.75), transparent 45%)", blend: "screen", opacity: 0.6 },
      { background: "radial-gradient(ellipse at center, rgba(255,240,245,0.2), transparent 70%)", blend: "screen" },
    ],
  },
  apply: (img) => {
    const { width: w, height: h } = img;
    let out = colorChain(img, [
      { kind: "brightness", amount: 1.08 },
      { kind: "contrast", amount: 0.95 },
      { kind: "saturate", amount: 1.15 },
      { kind: "hue", deg: -8 },
    ]);
    const span = w + h || 1;
    out = blend(out, "screen", (x, y) => [...lerpColor(PINK, LAVENDER, (x + y) / span), 1] as const, 0.18);
    out = bloom(out, 0.35);
    const leakR = Math.max(w, h) * 0.55;
    out = blend(
      out,
      "screen",
      (x, y) => {
        const t = Math.max(0, 1 - Math.hypot(w - x, y) / leakR);
        return [LEAK[0], LEAK[1], LEAK[2], t * t * 0.45] as const;
      },
      1,
    );
    return out;
  },
};

export const FILTERS: readonly FilterDef[] = [normal, vintage, rosy, inLove];

export function getFilter(id: string | null | undefined): FilterDef {
  return FILTERS.find((f) => f.id === id) ?? normal;
}

export function isFilterId(id: unknown): id is FilterId {
  return typeof id === "string" && FILTERS.some((f) => f.id === id);
}

export function applyFilter(id: FilterId, img: PixelImage, seed: number): PixelImage {
  return getFilter(id).apply(img, { seed });
}
