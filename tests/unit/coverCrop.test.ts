import { describe, expect, test } from "vitest";
import { coverCrop } from "@/lib/canvas/coverCrop";

describe("coverCrop", () => {
  test("same aspect ratio uses the full source", () => {
    expect(coverCrop(1600, 900, 800, 450)).toEqual({ sx: 0, sy: 0, sw: 1600, sh: 900 });
  });

  test("wide source into a square slot crops the sides, centered", () => {
    expect(coverCrop(1600, 900, 500, 500)).toEqual({ sx: 350, sy: 0, sw: 900, sh: 900 });
  });

  test("tall source into a wide slot crops top and bottom, centered", () => {
    const r = coverCrop(720, 1280, 600, 300);
    expect(r.sw).toBe(720);
    expect(r.sh).toBe(360);
    expect(r.sy).toBe(460);
  });

  test("never stretches: crop aspect equals slot aspect", () => {
    const cases: Array<[number, number, number, number]> = [
      [4032, 3024, 510, 327],
      [1080, 1920, 785, 780],
      [640, 480, 1020, 625],
    ];
    for (const [w, h, sw, sh] of cases) {
      const r = coverCrop(w, h, sw, sh);
      expect(r.sw / r.sh).toBeCloseTo(sw / sh, 2);
      expect(r.sx).toBeGreaterThanOrEqual(0);
      expect(r.sy).toBeGreaterThanOrEqual(0);
      expect(r.sx + r.sw).toBeLessThanOrEqual(w + 0.001);
      expect(r.sy + r.sh).toBeLessThanOrEqual(h + 0.001);
    }
  });

  test("rejects non-positive dimensions", () => {
    expect(() => coverCrop(0, 100, 10, 10)).toThrow();
  });
});
