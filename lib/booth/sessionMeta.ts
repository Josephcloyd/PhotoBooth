import { findLayout } from "@/lib/layouts";
import { isFilterId, type FilterId } from "@/lib/filters";
import { parseTemplateSlug } from "@/lib/templates";
import { isBorderColor } from "@/lib/templates/borders";
import { MAX_CAPTION_LENGTH, MAX_STICKERS, STEPS, STICKER_MOTIFS, type BoothState, type Step, type Sticker } from "./reducer";

/** Saved sessions older than this are discarded (privacy on shared devices). */
export const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_ID = 80;
const MAX_PX = 10_000;

export interface PhotoMeta {
  id: string;
  width: number;
  height: number;
  seed: number;
}

export interface SessionMeta {
  version: 1;
  savedAt: number;
  step: Step;
  layoutId: string;
  templateSlug: string | null;
  filterId: FilterId;
  filterChosen: boolean;
  photos: Array<PhotoMeta | null>;
  caption: string;
  showDate: boolean;
  hearts: boolean;
  stickers: Sticker[];
  borderColor: string | null;
}

/** The JSON-safe part of a session; photo pixels are stored separately as blobs. */
export function toSessionMeta(state: BoothState, now = Date.now()): SessionMeta {
  return {
    version: 1,
    savedAt: now,
    step: state.step,
    layoutId: state.layoutId ?? "",
    templateSlug: state.templateSlug,
    filterId: state.filterId,
    filterChosen: state.filterChosen,
    photos: state.photos.map((p) => (p ? { id: p.id, width: p.width, height: p.height, seed: p.seed } : null)),
    caption: state.caption,
    showDate: state.showDate,
    hearts: state.hearts,
    stickers: state.stickers.map((st) => ({ ...st })),
    borderColor: state.borderColor,
  };
}

/* ---------- tiny validators (stored data is untrusted) ---------- */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown, max = Infinity): v is string => typeof v === "string" && v.length <= max;
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isNum = (v: unknown, min = -Infinity, max = Infinity): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const isInt = (v: unknown, min = -Infinity, max = Infinity): v is number => isNum(v, min, max) && Number.isInteger(v);

function isPhotoMeta(v: unknown): v is PhotoMeta {
  return isObj(v) && isStr(v.id, MAX_ID) && v.id.length > 0 && isInt(v.width, 1, MAX_PX) && isInt(v.height, 1, MAX_PX) && isInt(v.seed);
}

function isSticker(v: unknown): v is Sticker {
  return (
    isObj(v) &&
    isStr(v.id, MAX_ID) &&
    v.id.length > 0 &&
    (STICKER_MOTIFS as readonly unknown[]).includes(v.motif) &&
    isNum(v.x, 0, 1) &&
    isNum(v.y, 0, 1) &&
    isNum(v.size, 0.01, 1) &&
    isNum(v.rotate, -180, 180)
  );
}

/** Validates untrusted stored data. Returns null if anything is off. */
export function parseSessionMeta(raw: unknown, now = Date.now()): SessionMeta | null {
  if (!isObj(raw) || raw.version !== 1) return null;
  const { savedAt, step, layoutId, templateSlug, filterId, filterChosen, photos, caption, showDate, hearts } = raw;
  const stickers = raw.stickers ?? [];
  const borderColor = raw.borderColor ?? null;
  if (borderColor !== null && !isBorderColor(borderColor)) return null;
  if (!isNum(savedAt) || now - savedAt > SESSION_MAX_AGE_MS || savedAt > now + 60_000) return null;
  if (!(STEPS as readonly unknown[]).includes(step)) return null;
  if (!isStr(layoutId) || !(templateSlug === null || isStr(templateSlug, 40)) || !isFilterId(filterId)) return null;
  if (!isBool(filterChosen) || !isBool(showDate) || !isBool(hearts) || !isStr(caption, MAX_CAPTION_LENGTH)) return null;
  if (!Array.isArray(photos) || !photos.every((p) => p === null || isPhotoMeta(p))) return null;
  if (!Array.isArray(stickers) || stickers.length > MAX_STICKERS || !stickers.every(isSticker)) return null;

  const layout = findLayout(layoutId);
  if (!layout || photos.length !== layout.cuts) return null;
  if (templateSlug !== null && parseTemplateSlug(templateSlug) === null) return null;

  return {
    version: 1,
    savedAt,
    step: step as Step,
    layoutId,
    templateSlug,
    filterId,
    filterChosen,
    photos: photos as Array<PhotoMeta | null>,
    caption,
    showDate,
    hearts,
    stickers: stickers as Sticker[],
    borderColor,
  };
}
