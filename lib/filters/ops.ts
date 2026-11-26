import type { PixelImage, RGB } from "./types";

/**
 * Pure pixel operations. Each op takes an image and returns a NEW image.
 * Color math follows the CSS Filter Effects spec so the baked export
 * matches the live CSS preview as closely as possible.
 */

type Matrix3 = readonly [number, number, number, number, number, number, number, number, number];

export function cloneImage(img: PixelImage): PixelImage {
  return { data: new Uint8ClampedArray(img.data), width: img.width, height: img.height };
}

const IDENTITY: Matrix3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function multiply(a: Matrix3, b: Matrix3): Matrix3 {
  // returns a·b (apply b first, then a)
  const r: number[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      r.push(a[row * 3] * b[col] + a[row * 3 + 1] * b[3 + col] + a[row * 3 + 2] * b[6 + col]);
    }
  }
  return r as unknown as Matrix3;
}

export function sepiaMatrix(amount: number): Matrix3 {
  const a = 1 - amount;
  return [
    0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a,
    0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a,
    0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a,
  ];
}

export function saturateMatrix(s: number): Matrix3 {
  return [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
  ];
}

export function hueRotateMatrix(deg: number): Matrix3 {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ];
}

/** A CSS-filter-like step, applied in order like `filter: a() b() c()`. */
export type ColorStep =
  | { kind: "sepia"; amount: number }
  | { kind: "saturate"; amount: number }
  | { kind: "hue"; deg: number }
  | { kind: "brightness"; amount: number }
  | { kind: "contrast"; amount: number };

/** Per-channel affine transform: out = M·in + offset (0..255 space). */
interface Affine {
  m: Matrix3;
  o: readonly [number, number, number];
}

function stepToAffine(step: ColorStep): Affine {
  switch (step.kind) {
    case "sepia":
      return { m: sepiaMatrix(step.amount), o: [0, 0, 0] };
    case "saturate":
      return { m: saturateMatrix(step.amount), o: [0, 0, 0] };
    case "hue":
      return { m: hueRotateMatrix(step.deg), o: [0, 0, 0] };
    case "brightness": {
      const b = step.amount;
      return { m: [b, 0, 0, 0, b, 0, 0, 0, b], o: [0, 0, 0] };
    }
    case "contrast": {
      const c = step.amount;
      const off = 127.5 * (1 - c);
      return { m: [c, 0, 0, 0, c, 0, 0, 0, c], o: [off, off, off] };
    }
  }
}

function compose(first: Affine, second: Affine): Affine {
  const m = multiply(second.m, first.m);
  const o = [0, 1, 2].map(
    (row) =>
      second.m[row * 3] * first.o[0] +
      second.m[row * 3 + 1] * first.o[1] +
      second.m[row * 3 + 2] * first.o[2] +
      second.o[row],
  ) as unknown as [number, number, number];
  return { m, o };
}

/**
 * Applies a chain of color steps. Steps are folded into one affine transform
 * except where CSS clamps between steps; the drift from skipping intermediate
 * clamps is small for our gentle parameter ranges.
 */
export function colorChain(img: PixelImage, steps: readonly ColorStep[]): PixelImage {
  const t = steps.map(stepToAffine).reduce(compose, { m: IDENTITY, o: [0, 0, 0] });
  const { m, o } = t;
  const out = new Uint8ClampedArray(img.data.length);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    out[i] = m[0] * r + m[1] * g + m[2] * b + o[0];
    out[i + 1] = m[3] * r + m[4] * g + m[5] * b + o[1];
    out[i + 2] = m[6] * r + m[7] * g + m[8] * b + o[2];
    out[i + 3] = d[i + 3];
  }
  return { data: out, width: img.width, height: img.height };
}

export type BlendMode = "multiply" | "screen" | "softLight";

function blendChannel(mode: BlendMode, base: number, top: number): number {
  const cb = base / 255;
  const cs = top / 255;
  switch (mode) {
    case "multiply":
      return cb * cs * 255;
    case "screen":
      return (cb + cs - cb * cs) * 255;
    case "softLight": {
      if (cs <= 0.5) return (cb - (1 - 2 * cs) * cb * (1 - cb)) * 255;
      const dcb = cb <= 0.25 ? ((16 * cb - 12) * cb + 4) * cb : Math.sqrt(cb);
      return (cb + (2 * cs - 1) * (dcb - cb)) * 255;
    }
  }
}

/** Blends a color (or a per-pixel color function) over the image at `alpha`. */
export function blend(
  img: PixelImage,
  mode: BlendMode,
  color: RGB | ((x: number, y: number) => readonly [number, number, number, number]),
  alpha = 1,
): PixelImage {
  const out = new Uint8ClampedArray(img.data.length);
  const d = img.data;
  const { width } = img;
  const isFn = typeof color === "function";
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    let tr: number, tg: number, tb: number, a: number;
    if (isFn) {
      const c = color(p % width, (p / width) | 0);
      tr = c[0]; tg = c[1]; tb = c[2]; a = c[3] * alpha;
    } else {
      tr = color[0]; tg = color[1]; tb = color[2]; a = alpha;
    }
    out[i] = d[i] + (blendChannel(mode, d[i], tr) - d[i]) * a;
    out[i + 1] = d[i + 1] + (blendChannel(mode, d[i + 1], tg) - d[i + 1]) * a;
    out[i + 2] = d[i + 2] + (blendChannel(mode, d[i + 2], tb) - d[i + 2]) * a;
    out[i + 3] = d[i + 3];
  }
  return { data: out, width: img.width, height: img.height };
}

/** Darkens toward the edges. `strength` 0..1 is the corner darkening. */
export function vignette(img: PixelImage, strength: number, start = 0.45): PixelImage {
  const out = new Uint8ClampedArray(img.data.length);
  const { width: w, height: h, data: d } = img;
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  const maxD = Math.hypot(cx, cy) || 1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const dist = Math.hypot(x - cx, y - cy) / maxD;
      const t = Math.min(1, Math.max(0, (dist - start) / (1 - start)));
      const f = 1 - strength * t * t * (3 - 2 * t);
      out[i] = d[i] * f;
      out[i + 1] = d[i + 1] * f;
      out[i + 2] = d[i + 2] * f;
      out[i + 3] = d[i + 3];
    }
  }
  return { data: out, width: w, height: h };
}

/** Deterministic PRNG so grain is identical for the same seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Monochrome film grain of +/- `amount` levels. */
export function grain(img: PixelImage, amount: number, seed: number): PixelImage {
  const rand = mulberry32(seed);
  const out = new Uint8ClampedArray(img.data.length);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 2 * amount;
    out[i] = d[i] + n;
    out[i + 1] = d[i + 1] + n;
    out[i + 2] = d[i + 2] + n;
    out[i + 3] = d[i + 3];
  }
  return { data: out, width: img.width, height: img.height };
}

/** Maps every channel through a 256-entry tone curve. */
export function toneCurve(img: PixelImage, curve: (v: number) => number): PixelImage {
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) lut[v] = curve(v);
  const out = new Uint8ClampedArray(img.data.length);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    out[i] = lut[d[i]];
    out[i + 1] = lut[d[i + 1]];
    out[i + 2] = lut[d[i + 2]];
    out[i + 3] = d[i + 3];
  }
  return { data: out, width: img.width, height: img.height };
}

/** Faded film look: pure black becomes `lift`. */
export const fadeBlacks = (img: PixelImage, lift: number) =>
  toneCurve(img, (v) => lift + (v * (255 - lift)) / 255);

/** Gently brightens the upper tones while leaving shadows alone. */
export const liftHighlights = (img: PixelImage, amount: number) =>
  toneCurve(img, (v) => {
    const t = v / 255;
    return v + amount * 255 * t * t * (1 - t) * 2;
  });

/** Separable box blur (two passes ≈ gaussian). Returns a new image. */
export function boxBlur(img: PixelImage, radius: number): PixelImage {
  const r = Math.max(1, Math.round(radius));
  const { width: w, height: h } = img;
  const tmp = new Float32Array(img.data.length);
  const out = new Uint8ClampedArray(img.data.length);
  const src = img.data;
  const size = r * 2 + 1;

  for (let y = 0; y < h; y++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += src[(y * w + Math.min(w - 1, Math.max(0, k))) * 4 + c];
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 4 + c] = sum / size;
        const addX = Math.min(w - 1, x + r + 1);
        const subX = Math.max(0, x - r);
        sum += src[(y * w + addX) * 4 + c] - src[(y * w + subX) * 4 + c];
      }
    }
  }
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += tmp[(Math.min(h - 1, Math.max(0, k)) * w + x) * 4 + c];
      for (let y = 0; y < h; y++) {
        out[(y * w + x) * 4 + c] = sum / size;
        const addY = Math.min(h - 1, y + r + 1);
        const subY = Math.max(0, y - r);
        sum += tmp[(addY * w + x) * 4 + c] - tmp[(subY * w + x) * 4 + c];
      }
    }
  }
  for (let i = 3; i < out.length; i += 4) out[i] = src[i];
  return { data: out, width: w, height: h };
}

/** Soft glow: screen a blurred, highlight-only copy back over the image. */
export function bloom(img: PixelImage, strength: number): PixelImage {
  const highlights = toneCurve(img, (v) => Math.max(0, (v - 150) * 2.2));
  const blurred = boxBlur(boxBlur(highlights, Math.max(2, Math.min(img.width, img.height) * 0.02)), 2);
  const out = new Uint8ClampedArray(img.data.length);
  const d = img.data;
  const b = blurred.data;
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const base = d[i + c] / 255;
      const top = (b[i + c] / 255) * strength;
      out[i + c] = (base + top - base * top) * 255;
    }
    out[i + 3] = d[i + 3];
  }
  return { data: out, width: img.width, height: img.height };
}

export function lerpColor(a: RGB, b: RGB, t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
