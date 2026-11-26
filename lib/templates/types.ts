import type { FilterId } from "@/lib/filters";
import type { Layout, Rect } from "@/lib/layouts";
import type { MotifId } from "./motifs";

export type TemplateCategory = "Elegant" | "Cute" | "Vintage" | "Fun";
export const TEMPLATE_CATEGORIES: readonly TemplateCategory[] = ["Elegant", "Cute", "Vintage", "Fun"];

/** Drawing context handed to template painters. All units are export pixels. */
export interface Paint {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** min(W, H): templates size things relative to this so they adapt to every layout. */
  unit: number;
  layout: Layout;
  rand: () => number;
  /** Draws a motif centered at (cx, cy), `width` wide, keeping its aspect ratio. */
  motif: (id: MotifId, cx: number, cy: number, width: number, opts?: MotifDrawOptions) => void;
}

export interface MotifDrawOptions {
  rotate?: number;
  opacity?: number;
  flip?: boolean;
}

export type Anchor =
  | "header-center"
  | "header-left"
  | "header-right"
  | "footer-center"
  | "footer-left"
  | "footer-right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "slot-tl"
  | "slot-tr"
  | "slot-bl"
  | "slot-br";

/** An SVG motif pinned to a layout-relative anchor. */
export interface Decoration {
  motif: MotifId;
  anchor: Anchor;
  /** Width as a fraction of `unit`. */
  size: number;
  /** Offsets as fractions of `unit`. */
  dx?: number;
  dy?: number;
  rotate?: number;
  opacity?: number;
  flip?: boolean;
  /** For slot anchors: only every Nth slot (1 = all). */
  every?: number;
  /** "under" draws before the photos; default "over". */
  layer?: "under" | "over";
}

export type CaptionFont = "script" | "serif" | "sans";

export interface TemplateConfig {
  slug: string;
  name: string;
  category: TemplateCategory;
  description: string;
  bestFor: string;
  recommendedFilter: FilterId;
  /** Optional ribbon on cards, e.g. "New · Pasko". */
  badge?: string;
  /** Swatches for cards and pickers. */
  swatches: readonly string[];
  background: {
    color: string;
    paint?: (p: Paint) => void;
  };
  slot: {
    /** Corner radius as a fraction of the slot's short side. */
    radius: number;
    matte?: { color: string; width: number };
    frame?: { color: string; width: number };
    shadow?: boolean;
    paintFrame?: (p: Paint, rect: Rect, index: number) => void;
    paintOverlay?: (p: Paint, rect: Rect, index: number) => void;
  };
  decorations: readonly Decoration[];
  foreground?: (p: Paint) => void;
  caption: {
    font: CaptionFont;
    color: string;
    dateColor?: string;
    defaultText: string;
  };
}
