import { describe, expect, test } from "vitest";
import { LAYOUTS, getLayout, layoutsByCuts } from "@/lib/layouts";

describe("layouts", () => {
  test("defines all six layout variants", () => {
    expect(LAYOUTS.map((l) => l.id).sort()).toEqual(
      ["2-landscape", "2-portrait", "4-landscape", "4-portrait", "6-landscape", "6-portrait"].sort(),
    );
  });

  test.each([
    ["2-portrait", 1200, 1800],
    ["2-landscape", 1800, 1200],
    ["4-portrait", 600, 1800],
    ["4-landscape", 1800, 1200],
    ["6-portrait", 1200, 1800],
    ["6-landscape", 1800, 1200],
  ])("%s exports at 300 DPI size %ix%i", (id, w, h) => {
    const layout = getLayout(id);
    expect(layout.width).toBe(w);
    expect(layout.height).toBe(h);
  });

  test("slot count matches cut count and every slot sits inside the canvas without overlap", () => {
    for (const layout of LAYOUTS) {
      expect(layout.slots).toHaveLength(layout.cuts);
      for (const s of layout.slots) {
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.y).toBeGreaterThanOrEqual(layout.header.h);
        expect(s.x + s.w).toBeLessThanOrEqual(layout.width);
        expect(s.y + s.h).toBeLessThanOrEqual(layout.footer.y);
      }
      for (let i = 0; i < layout.slots.length; i++) {
        for (let j = i + 1; j < layout.slots.length; j++) {
          const a = layout.slots[i];
          const b = layout.slots[j];
          const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
          expect(overlap).toBe(false);
        }
      }
    }
  });

  test("only the 2x6 strip offers two-up printing", () => {
    expect(LAYOUTS.filter((l) => l.printTwoUp).map((l) => l.id)).toEqual(["4-portrait"]);
  });

  test("groups by cut count in portrait/landscape order", () => {
    expect(layoutsByCuts(4).map((l) => l.orientation)).toEqual(["portrait", "landscape"]);
  });

  test("unknown id throws a clear error", () => {
    expect(() => getLayout("nope")).toThrow(/Unknown layout/);
  });
});

describe("layouts.json shape", () => {
  const isRect = (r: unknown) =>
    typeof r === "object" && r !== null && ["x", "y", "w", "h"].every((k) => typeof (r as Record<string, unknown>)[k] === "number");

  test("every entry has the fields the app relies on", () => {
    for (const l of LAYOUTS) {
      expect([2, 4, 6]).toContain(l.cuts);
      expect(["portrait", "landscape"]).toContain(l.orientation);
      expect(Number.isInteger(l.width) && l.width > 0).toBe(true);
      expect(Number.isInteger(l.height) && l.height > 0).toBe(true);
      expect(typeof l.printTwoUp).toBe("boolean");
      expect(isRect(l.header) && isRect(l.footer)).toBe(true);
      expect(l.slots.every(isRect)).toBe(true);
      for (const s of l.slots) expect(s.w > 0 && s.h > 0).toBe(true);
    }
  });

  test("ids are unique", () => {
    expect(new Set(LAYOUTS.map((l) => l.id)).size).toBe(LAYOUTS.length);
  });
});
