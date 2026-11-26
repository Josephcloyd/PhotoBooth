import { describe, expect, test } from "vitest";
import { FILTERS, getFilter, type PixelImage } from "@/lib/filters";

function solid(w: number, h: number, rgb: [number, number, number]): PixelImage {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rgb[0];
    data[i + 1] = rgb[1];
    data[i + 2] = rgb[2];
    data[i + 3] = 255;
  }
  return { data, width: w, height: h };
}

function pixel(img: PixelImage, x: number, y: number) {
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]];
}

function mean(img: PixelImage) {
  let r = 0, g = 0, b = 0;
  const n = img.width * img.height;
  for (let i = 0; i < img.data.length; i += 4) {
    r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2];
  }
  return [r / n, g / n, b / n];
}

describe("filters", () => {
  test("exposes the four filters in order", () => {
    expect(FILTERS.map((f) => f.id)).toEqual(["normal", "vintage", "rosy", "inlove"]);
  });

  test("every filter has a CSS preview string and returns a same-size image", () => {
    for (const f of FILTERS) {
      expect(typeof f.preview.css).toBe("string");
      const out = f.apply(solid(20, 10, [120, 120, 120]), { seed: 1 });
      expect(out.width).toBe(20);
      expect(out.height).toBe(10);
      expect(out.data.length).toBe(20 * 10 * 4);
    }
  });

  test("filters do not mutate their input", () => {
    const input = solid(8, 8, [100, 150, 200]);
    const copy = new Uint8ClampedArray(input.data);
    for (const f of FILTERS) f.apply(input, { seed: 3 });
    expect(input.data).toEqual(copy);
  });

  test("normal leaves pixels unchanged", () => {
    const input = solid(4, 4, [10, 200, 90]);
    expect(getFilter("normal").apply(input, { seed: 1 }).data).toEqual(input.data);
  });

  test("vintage warms a neutral grey (red > blue) and darkens corners with a vignette", () => {
    const out = getFilter("vintage").apply(solid(60, 60, [128, 128, 128]), { seed: 1 });
    const [r, , b] = mean(out);
    expect(r).toBeGreaterThan(b + 10);
    const center = pixel(out, 30, 30);
    const corner = pixel(out, 0, 0);
    expect(center[0] + center[1] + center[2]).toBeGreaterThan(corner[0] + corner[1] + corner[2]);
  });

  test("vintage fades blacks (pure black is lifted)", () => {
    const out = getFilter("vintage").apply(solid(30, 30, [0, 0, 0]), { seed: 1 });
    expect(pixel(out, 15, 15)[0]).toBeGreaterThan(8);
  });

  test("rosy pushes neutral grey toward pink (red > green)", () => {
    const [r, g] = mean(getFilter("rosy").apply(solid(20, 20, [128, 128, 128]), { seed: 1 }));
    expect(r).toBeGreaterThan(g + 5);
  });

  test("in love brightens and adds pink/lavender (red and blue above green)", () => {
    const [r, g, b] = mean(getFilter("inlove").apply(solid(40, 40, [120, 120, 120]), { seed: 1 }));
    expect(r).toBeGreaterThan(130);
    expect(r).toBeGreaterThan(g);
    expect(b).toBeGreaterThan(g);
  });

  test("same seed gives identical grain (deterministic)", () => {
    const f = getFilter("vintage");
    const a = f.apply(solid(16, 16, [90, 90, 90]), { seed: 42 });
    const b = f.apply(solid(16, 16, [90, 90, 90]), { seed: 42 });
    expect(a.data).toEqual(b.data);
  });

  test("alpha channel is preserved", () => {
    for (const f of FILTERS) {
      const out = f.apply(solid(5, 5, [50, 60, 70]), { seed: 1 });
      expect(pixel(out, 2, 2)[3]).toBe(255);
    }
  });

  test("unknown filter falls back to normal", () => {
    expect(getFilter("does-not-exist").id).toBe("normal");
  });
});
