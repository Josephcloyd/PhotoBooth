import { describe, expect, test } from "vitest";
import { boothReducer, initialBoothState, MAX_STICKERS, STICKER_MOTIFS } from "@/lib/booth/reducer";

function base() {
  return boothReducer(initialBoothState(), { type: "selectLayout", layoutId: "4-portrait" });
}

describe("stickers", () => {
  test("adds a sticker centred with a default size", () => {
    const s = boothReducer(base(), { type: "addSticker", motif: "heart", id: "a" });
    expect(s.stickers).toEqual([{ id: "a", motif: "heart", x: 0.5, y: 0.5, size: 0.18, rotate: 0 }]);
  });

  test("rejects motifs that aren't in the sticker set", () => {
    const s = boothReducer(base(), { type: "addSticker", motif: "church" as never, id: "a" });
    expect(s.stickers).toHaveLength(0);
    expect(STICKER_MOTIFS).toContain("heart");
  });

  test("moves within the strip bounds", () => {
    let s = boothReducer(base(), { type: "addSticker", motif: "heart", id: "a" });
    s = boothReducer(s, { type: "updateSticker", id: "a", patch: { x: 1.7, y: -0.3 } });
    expect(s.stickers[0].x).toBe(1);
    expect(s.stickers[0].y).toBe(0);
  });

  test("size and rotation are clamped", () => {
    let s = boothReducer(base(), { type: "addSticker", motif: "heart", id: "a" });
    s = boothReducer(s, { type: "updateSticker", id: "a", patch: { size: 5, rotate: 400 } });
    expect(s.stickers[0].size).toBeLessThanOrEqual(0.6);
    expect(s.stickers[0].rotate).toBe(40);
  });

  test("removes a sticker and caps the total", () => {
    let s = base();
    for (let i = 0; i < MAX_STICKERS + 3; i++) s = boothReducer(s, { type: "addSticker", motif: "sparkle", id: `s${i}` });
    expect(s.stickers).toHaveLength(MAX_STICKERS);
    s = boothReducer(s, { type: "removeSticker", id: "s0" });
    expect(s.stickers.find((x) => x.id === "s0")).toBeUndefined();
  });

  test("take another clears stickers", () => {
    let s = boothReducer(base(), { type: "addSticker", motif: "heart", id: "a" });
    s = boothReducer(s, { type: "takeAnother" });
    expect(s.stickers).toEqual([]);
  });
});
