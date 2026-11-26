import { findLayout } from "@/lib/layouts";
import type { FilterId } from "@/lib/filters";
import type { MotifId } from "@/lib/templates/motifs";
import { isBorderColor } from "@/lib/templates/borders";

export const STEPS = ["layout", "template", "camera", "review"] as const;
export type Step = (typeof STEPS)[number];

export const STEP_LABELS: Record<Step, string> = {
  layout: "Layout",
  template: "Template",
  camera: "Camera",
  review: "Review",
};

/** A captured or uploaded shot, stored unfiltered so filters can change later. */
export interface Photo {
  id: string;
  source: CanvasImageSource;
  width: number;
  height: number;
  /** Grain seed: keeps the baked filter identical across re-renders. */
  seed: number;
}

/** Decorations guests can place on the strip. Positions are fractions of the strip size. */
export const STICKER_MOTIFS = ["heart", "sparkle", "sampaguita", "rose", "iceCream", "musicNote", "abaniko", "capizShell", "candyJar", "jeepney", "parol"] as const satisfies readonly MotifId[];
export type StickerMotif = (typeof STICKER_MOTIFS)[number];
export const MAX_STICKERS = 12;
const STICKER_DEFAULT_SIZE = 0.18;
const STICKER_MIN_SIZE = 0.06;
const STICKER_MAX_SIZE = 0.6;
const STICKER_MAX_ROTATE = 40;

export interface Sticker {
  id: string;
  motif: StickerMotif;
  /** Centre, as a fraction of strip width / height. */
  x: number;
  y: number;
  /** Width as a fraction of the strip's short side. */
  size: number;
  rotate: number;
}

export interface BoothState {
  step: Step;
  layoutId: string | null;
  templateSlug: string | null;
  filterId: FilterId;
  /** True once the user picks a filter themselves; templates stop overriding it. */
  filterChosen: boolean;
  photos: ReadonlyArray<Photo | null>;
  retakeIndex: number | null;
  caption: string;
  showDate: boolean;
  hearts: boolean;
  stickers: ReadonlyArray<Sticker>;
  /** Guest-chosen border colour (a BORDER_COLORS hex), or null for the template default. */
  borderColor: string | null;
}

export type BoothAction =
  | { type: "selectLayout"; layoutId: string }
  | { type: "selectTemplate"; templateSlug: string; recommendedFilter: FilterId }
  | { type: "selectFilter"; filterId: FilterId }
  | { type: "goTo"; step: Step }
  | { type: "next" }
  | { type: "back" }
  | { type: "capture"; index: number; photo: Photo }
  | { type: "finishCapture" }
  | { type: "retake"; index: number }
  | { type: "setCaption"; caption: string }
  | { type: "setShowDate"; showDate: boolean }
  | { type: "setHearts"; hearts: boolean }
  | { type: "takeAnother" }
  | { type: "addSticker"; motif: StickerMotif; id: string }
  | { type: "updateSticker"; id: string; patch: Partial<Pick<Sticker, "x" | "y" | "size" | "rotate">> }
  | { type: "removeSticker"; id: string }
  | { type: "setBorderColor"; color: string | null }
  /** Replaces everything, e.g. resuming a saved session or resetting in event mode. */
  | { type: "restore"; state: BoothState };

export const MAX_CAPTION_LENGTH = 40;

export function initialBoothState(preset: { templateSlug?: string | null } = {}): BoothState {
  return {
    step: "layout",
    layoutId: null,
    templateSlug: preset.templateSlug ?? null,
    filterId: "normal",
    filterChosen: false,
    photos: [],
    retakeIndex: null,
    caption: "",
    showDate: true,
    hearts: true,
    stickers: [],
    borderColor: null,
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function patchSticker(st: Sticker, patch: Partial<Pick<Sticker, "x" | "y" | "size" | "rotate">>): Sticker {
  return {
    ...st,
    x: clamp(patch.x ?? st.x, 0, 1),
    y: clamp(patch.y ?? st.y, 0, 1),
    size: clamp(patch.size ?? st.size, STICKER_MIN_SIZE, STICKER_MAX_SIZE),
    rotate: clamp(patch.rotate ?? st.rotate, -STICKER_MAX_ROTATE, STICKER_MAX_ROTATE),
  };
}

const allCaptured = (s: BoothState) => s.photos.length > 0 && s.photos.every((p) => p !== null);

/** Whether the given step's requirements are met. */
function stepComplete(s: BoothState, step: Step): boolean {
  switch (step) {
    case "layout":
      return s.layoutId !== null;
    case "template":
      return s.templateSlug !== null;
    case "camera":
      return allCaptured(s);
    case "review":
      return true;
  }
}

export function canAdvance(s: BoothState): boolean {
  return stepComplete(s, s.step);
}

/** A step is reachable when every earlier step is complete. */
export function canReach(s: BoothState, step: Step): boolean {
  const idx = STEPS.indexOf(step);
  return STEPS.slice(0, idx).every((prev) => stepComplete(s, prev));
}

function resizePhotos(photos: BoothState["photos"], count: number): Array<Photo | null> {
  return Array.from({ length: count }, (_, i) => photos[i] ?? null);
}

export function boothReducer(state: BoothState, action: BoothAction): BoothState {
  switch (action.type) {
    case "selectLayout": {
      const layout = findLayout(action.layoutId);
      if (!layout) return state;
      return { ...state, layoutId: layout.id, photos: resizePhotos(state.photos, layout.cuts) };
    }
    case "selectTemplate":
      return {
        ...state,
        templateSlug: action.templateSlug,
        filterId: state.filterChosen ? state.filterId : action.recommendedFilter,
      };
    case "selectFilter":
      return { ...state, filterId: action.filterId, filterChosen: true };
    case "goTo":
      return canReach(state, action.step) ? { ...state, step: action.step, retakeIndex: null } : state;
    case "next": {
      const idx = STEPS.indexOf(state.step);
      if (!canAdvance(state) || idx >= STEPS.length - 1) return state;
      return { ...state, step: STEPS[idx + 1] };
    }
    case "back": {
      const idx = STEPS.indexOf(state.step);
      return idx > 0 ? { ...state, step: STEPS[idx - 1], retakeIndex: null } : state;
    }
    case "capture": {
      if (action.index < 0 || action.index >= state.photos.length) return state;
      const photos = state.photos.map((p, i) => (i === action.index ? action.photo : p));
      const next = { ...state, photos };
      if (state.retakeIndex === action.index && allCaptured(next)) {
        return { ...next, retakeIndex: null, step: "review" };
      }
      return next;
    }
    case "finishCapture":
      return allCaptured(state) && canReach(state, "review")
        ? { ...state, step: "review", retakeIndex: null }
        : state;
    case "retake":
      if (action.index < 0 || action.index >= state.photos.length) return state;
      return { ...state, step: "camera", retakeIndex: action.index };
    case "setCaption":
      return { ...state, caption: action.caption.slice(0, MAX_CAPTION_LENGTH) };
    case "setShowDate":
      return { ...state, showDate: action.showDate };
    case "setHearts":
      return { ...state, hearts: action.hearts };
    case "restore":
      return action.state;
    case "addSticker":
      if (!(STICKER_MOTIFS as readonly string[]).includes(action.motif) || state.stickers.length >= MAX_STICKERS) return state;
      return {
        ...state,
        stickers: [...state.stickers, { id: action.id, motif: action.motif, x: 0.5, y: 0.5, size: STICKER_DEFAULT_SIZE, rotate: 0 }],
      };
    case "updateSticker":
      return { ...state, stickers: state.stickers.map((st) => (st.id === action.id ? patchSticker(st, action.patch) : st)) };
    case "setBorderColor":
      if (action.color !== null && !isBorderColor(action.color)) return state;
      return { ...state, borderColor: action.color };
    case "removeSticker":
      return { ...state, stickers: state.stickers.filter((st) => st.id !== action.id) };
    case "takeAnother":
      return {
        ...state,
        photos: resizePhotos([], state.photos.length),
        caption: "",
        stickers: [],
        retakeIndex: null,
        step: canReach(state, "camera") ? "camera" : "layout",
      };
  }
}
