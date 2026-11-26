import raw from "./layouts.json";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Orientation = "portrait" | "landscape";
export type CutCount = 2 | 4 | 6;

export interface Layout {
  id: string;
  label: string;
  cuts: CutCount;
  orientation: Orientation;
  width: number;
  height: number;
  inches: string;
  header: Rect;
  footer: Rect;
  slots: Rect[];
  printTwoUp: boolean;
}

/**
 * Layout geometry lives in layouts.json (our own file). Its shape and
 * geometry are verified by tests/unit/layouts.test.ts, so no runtime
 * validation library ships to the browser.
 */
export const LAYOUTS: readonly Layout[] = Object.freeze((raw as { layouts: Layout[] }).layouts);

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
