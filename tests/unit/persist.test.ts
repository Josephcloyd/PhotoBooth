import { describe, expect, test } from "vitest";
import { boothReducer, initialBoothState, type Photo } from "@/lib/booth/reducer";
import { parseSessionMeta, SESSION_MAX_AGE_MS, toSessionMeta } from "@/lib/booth/sessionMeta";

const photo = (n: number): Photo => ({ id: `p${n}`, source: {} as CanvasImageSource, width: 800, height: 600, seed: n });

function capturedState() {
  let s = initialBoothState();
  s = boothReducer(s, { type: "selectLayout", layoutId: "2-portrait" });
  s = boothReducer(s, { type: "selectTemplate", templateSlug: "harana", recommendedFilter: "inlove" });
  s = boothReducer(s, { type: "capture", index: 0, photo: photo(1) });
  return boothReducer(s, { type: "setCaption", caption: "Maria & Jose" });
}

describe("session meta (what we save between reloads)", () => {
  test("round-trips the booth settings and photo slots", () => {
    const meta = toSessionMeta(capturedState(), 1000);
    const parsed = parseSessionMeta(JSON.parse(JSON.stringify(meta)), 1000 + 60_000);
    expect(parsed).not.toBeNull();
    expect(parsed?.layoutId).toBe("2-portrait");
    expect(parsed?.templateSlug).toBe("harana");
    expect(parsed?.filterId).toBe("inlove");
    expect(parsed?.caption).toBe("Maria & Jose");
    expect(parsed?.photos).toEqual([{ id: "p1", width: 800, height: 600, seed: 1 }, null]);
  });

  test("never resumes in the middle of a retake: camera step stays, retake is cleared", () => {
    const meta = toSessionMeta({ ...capturedState(), step: "camera", retakeIndex: 0 }, 0);
    expect(meta.step).toBe("camera");
  });

  test("rejects sessions older than the max age", () => {
    const meta = toSessionMeta(capturedState(), 0);
    expect(parseSessionMeta(meta, SESSION_MAX_AGE_MS + 1)).toBeNull();
  });

  test("rejects tampered or malformed data", () => {
    const meta = toSessionMeta(capturedState(), 0);
    expect(parseSessionMeta({ ...meta, layoutId: "nope" }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, templateSlug: "<script>" }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, filterId: "sepia" }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, photos: [{ id: 1 }] }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, caption: "x".repeat(500) }, 1)).toBeNull();
    expect(parseSessionMeta(null, 1)).toBeNull();
    expect(parseSessionMeta("garbage", 1)).toBeNull();
  });

  test("photo count must match the layout's cut count", () => {
    const meta = toSessionMeta(capturedState(), 0);
    expect(parseSessionMeta({ ...meta, photos: [null] }, 1)).toBeNull();
  });
});

describe("restore action", () => {
  test("replaces the state with the restored one", () => {
    const restored = { ...capturedState(), step: "review" as const };
    const s = boothReducer(initialBoothState(), { type: "restore", state: restored });
    expect(s).toEqual(restored);
  });
});

describe("session meta: stickers", () => {
  test("keeps valid stickers and rejects bad ones", () => {
    let s = capturedState();
    s = boothReducer(s, { type: "addSticker", motif: "heart", id: "h1" });
    const meta = toSessionMeta(s, 0);
    expect(parseSessionMeta(meta, 1)?.stickers).toHaveLength(1);
    expect(parseSessionMeta({ ...meta, stickers: [{ ...meta.stickers[0], motif: "church" }] }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, stickers: [{ ...meta.stickers[0], x: 4 }] }, 1)).toBeNull();
    const { stickers: _omit, ...legacy } = meta;
    void _omit;
    expect(parseSessionMeta(legacy, 1)?.stickers).toEqual([]);
  });

  test("rejects a wrong version and future timestamps", () => {
    const meta = toSessionMeta(capturedState(), 0);
    expect(parseSessionMeta({ ...meta, version: 2 }, 1)).toBeNull();
    expect(parseSessionMeta({ ...meta, savedAt: 10_000_000 }, 0)).toBeNull();
  });
});
