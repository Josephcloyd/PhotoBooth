import { z } from "zod";
import raw from "./layouts.json";

const rectSchema = z.object({
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
  w: z.number().positive(),
  h: z.number().positive(),
});

const layoutSchema = z.object({
  id: z.string(),
  label: z.string(),
  cuts: z.union([z.literal(2), z.literal(4), z.literal(6)]),
  orientation: z.enum(["portrait", "landscape"]),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  inches: z.string(),
  header: rectSchema,
  footer: rectSchema,
  slots: z.array(rectSchema).min(1),
  printTwoUp: z.boolean(),
});

export type Rect = z.infer<typeof rectSchema>;
export type Layout = z.infer<typeof layoutSchema>;
export type Orientation = Layout["orientation"];
export type CutCount = Layout["cuts"];

/** Validated at import time so a bad JSON edit fails loudly in dev/build. */
export const LAYOUTS: readonly Layout[] = Object.freeze(
  z.object({ layouts: z.array(layoutSchema) }).parse(raw).layouts,
);

export const CUT_OPTIONS: readonly CutCount[] = [2, 4, 6];

export function getLayout(id: string): Layout {
  const found = LAYOUTS.find((l) => l.id === id);
  if (!found) throw new Error(`Unknown layout "${id}"`);
  return found;
}

export function findLayout(id: string | null | undefined): Layout | null {
  return LAYOUTS.find((l) => l.id === id) ?? null;
}

export function layoutsByCuts(cuts: CutCount): Layout[] {
  return LAYOUTS.filter((l) => l.cuts === cuts).sort((a) => (a.orientation === "portrait" ? -1 : 1));
}

/** Short description used in pickers, e.g. "4 stacked · 2x6 in". */
export function describeLayout(layout: Layout): string {
  const arrangement: Record<string, string> = {
    "2-portrait": "2 stacked",
    "2-landscape": "2 side by side",
    "4-portrait": "Classic strip",
    "4-landscape": "2 × 2 grid",
    "6-portrait": "2 cols × 3 rows",
    "6-landscape": "3 cols × 2 rows",
  };
  return `${arrangement[layout.id] ?? layout.label} · ${layout.inches} in`;
}
