import { describe, expect, test } from "vitest";
import { boothReducer, initialBoothState } from "@/lib/booth/reducer";
import { parseSessionMeta, toSessionMeta } from "@/lib/booth/sessionMeta";
import { BORDER_COLORS, isBorderColor } from "@/lib/templates/borders";
import { TEMPLATES } from "@/lib/templates";

describe("border colours", () => {
  test("offers the eight greens plus olive and sage", () => {
    expect(BORDER_COLORS).toHaveLength(10);
    expect(BORDER_COLORS.map((c) => c.name)).toEqual(expect.arrayContaining(["Olive Green", "Sage Green"]));
    expect(new Set(BORDER_COLORS.map((c) => c.hex)).size).toBe(10);
  });

  test("guests can pick a border colour and go back to the template default", () => {
    let s = initialBoothState();
    expect(s.borderColor).toBeNull();
    s = boothReducer(s, { type: "setBorderColor", color: "#8E9665" });
    expect(s.borderColor).toBe("#8E9665");
    s = boothReducer(s, { type: "setBorderColor", color: null });
    expect(s.borderColor).toBeNull();
  });

  test("unknown colours are ignored", () => {
    const s = boothReducer(initialBoothState(), { type: "setBorderColor", color: "#123456" });
    expect(s.borderColor).toBeNull();
    expect(isBorderColor("javascript:alert(1)")).toBe(false);
  });

  test("the chosen colour survives a reload, and tampered values are rejected", () => {
    let s = boothReducer(initialBoothState(), { type: "selectLayout", layoutId: "2-portrait" });
    s = boothReducer(s, { type: "setBorderColor", color: "#A8AE9C" });
    const meta = toSessionMeta(s, 0);
    expect(parseSessionMeta(meta, 1)?.borderColor).toBe("#A8AE9C");
    expect(parseSessionMeta({ ...meta, borderColor: "red" }, 1)).toBeNull();
    const { borderColor: _old, ...legacy } = meta;
    void _old;
    expect(parseSessionMeta(legacy, 1)?.borderColor).toBeNull();
  });
});

describe("main templates", () => {
  test("the four Bario Fiesta templates are listed first", () => {
    expect(TEMPLATES.slice(0, 4).map((t) => t.slug)).toEqual(["bario-fiesta", "maskara-fiesta", "simpleng-pista", "sayawan"]);
    expect(TEMPLATES.slice(0, 4).every((t) => t.featured)).toBe(true);
    expect(TEMPLATES.slice(4).some((t) => t.featured)).toBe(false);
  });
});
