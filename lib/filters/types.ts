/** Minimal ImageData shape so filters run (and are testable) without a DOM. */
export interface PixelImage {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

export interface FilterOptions {
  /** Seed for grain so the same photo always renders identically. */
  seed: number;
}

/** One stacked layer used to fake the effect in the live CSS preview. */
export interface PreviewOverlay {
  background: string;
  blend: "normal" | "multiply" | "screen" | "soft-light" | "overlay" | "lighten";
  opacity?: number;
}

export type FilterId = "normal" | "vintage" | "rosy" | "inlove";

export interface FilterDef {
  id: FilterId;
  name: string;
  tagline: string;
  /** Live preview approximation (CSS `filter` + overlay layers). */
  preview: { css: string; overlays: PreviewOverlay[] };
  /** Pure: returns a new image and never mutates its input. */
  apply: (img: PixelImage, opts: FilterOptions) => PixelImage;
}

export type RGB = readonly [number, number, number];
