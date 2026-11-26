import type { FilterId } from "@/lib/filters";
import type { Layout, Rect } from "@/lib/layouts";
import type { MotifId } from "./motifs";
import type { CanvasFonts } from "@/lib/canvas/assets";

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
  /** Output scale (1 = full 300 DPI). Painters use it to skip detail invisible at small sizes. */
  scale: number;
  /** Guest-chosen border colour, or null for the template default. */
  borderColor: string | null;
  /** Current year, e.g. for a vertical "2026" on the border. */
  year: string;
  /** Loaded font stacks, for painters that draw text. */
  fonts: CanvasFonts;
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
  | "slot-br"
  /** Edges of the whole photo area (left/right side × top/middle/bottom), so art hugs the sides in any layout. */
  | "rail-left-top"
  | "rail-left-mid"
  | "rail-left-bottom"
  | "rail-right-top"
  | "rail-right-mid"
  | "rail-right-bottom";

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
  /** For slot anchors: pin to just the first, middle or last photo. */
  slot?: "first" | "middle" | "last";
  /** "under" draws before the photos; default "over". */
  layer?: "under" | "over";
}

export type CaptionFont = "script" | "serif" | "sans" | "typewriter";

export interface TemplateConfig {
  slug: string;
  name: string;
  category: TemplateCategory;
  description: string;
  bestFor: string;
  recommendedFilter: FilterId;
  /** Optional ribbon on cards, e.g. "New · Pasko". */
  badge?: string;
  /** Main templates are listed first and highlighted. */
  featured?: boolean;
  /**
   * Outer border band. Guests can recolour it (the green swatches); templates
   * that paint their own border read `p.borderColor` instead and set `customBorder`.
   */
  border?: { color: string; width: number };
  customBorder?: boolean;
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
    uppercase?: boolean;
    /** White label box behind the caption (as in the Bario Fiesta strips). */
    box?: { fill: string; stroke?: string };
  };
}
