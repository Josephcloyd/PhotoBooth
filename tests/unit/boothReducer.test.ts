import { describe, expect, test } from "vitest";
import { boothReducer, initialBoothState, canAdvance, type BoothState } from "@/lib/booth/reducer";

const photo = (n: number) => ({ id: `p${n}` }) as unknown as import("@/lib/booth/reducer").Photo;

function withLayout(state = initialBoothState()): BoothState {
  return boothReducer(state, { type: "selectLayout", layoutId: "4-portrait" });
}

describe("booth reducer", () => {
  test("starts on the layout step with no selections", () => {
    const s = initialBoothState();
    expect(s.step).toBe("layout");
    expect(s.layoutId).toBeNull();
    expect(canAdvance(s)).toBe(false);
  });

  test("preselected template is kept and step stays on layout", () => {
    const s = initialBoothState({ templateSlug: "harana" });
    expect(s.templateSlug).toBe("harana");
    expect(s.step).toBe("layout");
  });

  test("selecting a layout sizes the photo array and allows advancing", () => {
    const s = withLayout();
    expect(s.photos).toEqual([null, null, null, null]);
    expect(canAdvance(s)).toBe(true);
  });

  test("changing layout keeps existing photos that still fit", () => {
    let s = withLayout();
    s = boothReducer(s, { type: "capture", index: 0, photo: photo(1) });
    s = boothReducer(s, { type: "selectLayout", layoutId: "2-landscape" });
    expect(s.photos).toHaveLength(2);
    expect(s.photos[0]).toEqual(photo(1));
  });

  test("goTo cannot skip ahead past unmet steps", () => {
    const s = boothReducer(initialBoothState(), { type: "goTo", step: "camera" });
    expect(s.step).toBe("layout");
  });

  test("selecting a template applies its recommended filter unless the user picked one", () => {
    let s = withLayout();
    s = boothReducer(s, { type: "selectTemplate", templateSlug: "plaza-vintage", recommendedFilter: "vintage" });
    expect(s.filterId).toBe("vintage");
    s = boothReducer(s, { type: "selectFilter", filterId: "rosy" });
    s = boothReducer(s, { type: "selectTemplate", templateSlug: "harana", recommendedFilter: "inlove" });
    expect(s.filterId).toBe("rosy");
  });

  test("capturing every shot moves to review", () => {
    let s = withLayout();
    s = boothReducer(s, { type: "selectTemplate", templateSlug: "banderitas", recommendedFilter: "normal" });
    s = boothReducer(s, { type: "goTo", step: "camera" });
    for (let i = 0; i < 4; i++) s = boothReducer(s, { type: "capture", index: i, photo: photo(i) });
    s = boothReducer(s, { type: "finishCapture" });
    expect(s.step).toBe("review");
  });

  test("finishCapture is ignored while shots are missing", () => {
    let s = withLayout();
    s = boothReducer(s, { type: "capture", index: 0, photo: photo(0) });
    s = boothReducer(s, { type: "finishCapture" });
    expect(s.step).not.toBe("review");
  });

  test("retake targets a single slot and returns to camera", () => {
    let s = withLayout();
    for (let i = 0; i < 4; i++) s = boothReducer(s, { type: "capture", index: i, photo: photo(i) });
    s = boothReducer(s, { type: "selectTemplate", templateSlug: "banderitas", recommendedFilter: "normal" });
    s = boothReducer(s, { type: "finishCapture" });
    s = boothReducer(s, { type: "retake", index: 2 });
    expect(s.step).toBe("camera");
    expect(s.retakeIndex).toBe(2);
    s = boothReducer(s, { type: "capture", index: 2, photo: photo(9) });
    expect(s.photos[2]).toEqual(photo(9));
    expect(s.photos[1]).toEqual(photo(1));
  });

  test("state updates are immutable", () => {
    const s = withLayout();
    const next = boothReducer(s, { type: "capture", index: 1, photo: photo(1) });
    expect(s.photos[1]).toBeNull();
    expect(next).not.toBe(s);
  });

  test("reset keeps layout and template but clears photos and caption", () => {
    let s = withLayout();
    s = boothReducer(s, { type: "selectTemplate", templateSlug: "harana", recommendedFilter: "inlove" });
    s = boothReducer(s, { type: "capture", index: 0, photo: photo(0) });
    s = boothReducer(s, { type: "setCaption", caption: "Maria & Jose" });
    s = boothReducer(s, { type: "takeAnother" });
    expect(s.photos.every((p) => p === null)).toBe(true);
    expect(s.caption).toBe("");
    expect(s.layoutId).toBe("4-portrait");
    expect(s.step).toBe("camera");
  });
});
