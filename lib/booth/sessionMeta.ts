import { z } from "zod";
import { findLayout } from "@/lib/layouts";
import { isFilterId, type FilterId } from "@/lib/filters";
import { parseTemplateSlug } from "@/lib/templates";
import { MAX_CAPTION_LENGTH, MAX_STICKERS, STEPS, STICKER_MOTIFS, type BoothState } from "./reducer";

/** Saved sessions older than this are discarded (privacy on shared devices). */
export const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const photoMetaSchema = z.object({
  id: z.string().min(1).max(80),
  width: z.number().int().positive().max(10_000),
  height: z.number().int().positive().max(10_000),
  seed: z.number().int(),
});

const stickerSchema = z.object({
  id: z.string().min(1).max(80),
  motif: z.enum(STICKER_MOTIFS),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  size: z.number().min(0.01).max(1),
  rotate: z.number().min(-180).max(180),
});

const sessionSchema = z.object({
  version: z.literal(1),
  savedAt: z.number(),
  step: z.enum(STEPS),
  layoutId: z.string(),
  templateSlug: z.string().nullable(),
  filterId: z.string(),
  filterChosen: z.boolean(),
  photos: z.array(photoMetaSchema.nullable()),
  caption: z.string().max(MAX_CAPTION_LENGTH),
  showDate: z.boolean(),
  hearts: z.boolean(),
  stickers: z.array(stickerSchema).max(MAX_STICKERS).default([]),
});

export type PhotoMeta = z.infer<typeof photoMetaSchema>;
export type SessionMeta = z.infer<typeof sessionSchema> & { filterId: FilterId };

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
  };
}

/** Validates untrusted stored data. Returns null if anything is off. */
export function parseSessionMeta(raw: unknown, now = Date.now()): SessionMeta | null {
  const parsed = sessionSchema.safeParse(raw);
  if (!parsed.success) return null;
  const meta = parsed.data;
  if (now - meta.savedAt > SESSION_MAX_AGE_MS || meta.savedAt > now + 60_000) return null;
  const layout = findLayout(meta.layoutId);
  if (!layout || meta.photos.length !== layout.cuts) return null;
  if (meta.templateSlug !== null && parseTemplateSlug(meta.templateSlug) === null) return null;
  if (!isFilterId(meta.filterId)) return null;
  return meta as SessionMeta;
}
