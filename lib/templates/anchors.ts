import type { Layout } from "@/lib/layouts";
import type { Decoration } from "./types";

export interface Placement {
  cx: number;
  cy: number;
  width: number;
}

/** How much of a header/footer zone's height a motif may use. */
const ZONE_FILL = 0.82;

/**
 * Resolves a decoration's anchor to concrete positions for a layout.
 * Header/footer motifs are clamped to fit their zone, which is what lets
 * one template work on a 2x6 strip and a 6x4 grid alike.
 */
export function resolvePlacements(layout: Layout, deco: Decoration, aspect: number): Placement[] {
  const unit = Math.min(layout.width, layout.height);
  const W = layout.width;
  const H = layout.height;
  const dx = (deco.dx ?? 0) * unit;
  const dy = (deco.dy ?? 0) * unit;
  let width = deco.size * unit;
  const fitZone = (zoneH: number) => {
    width = Math.min(width, zoneH * ZONE_FILL * aspect);
  };
  const side = unit * 0.13;
  const { header, footer } = layout;

  const single = (cx: number, cy: number): Placement[] => [{ cx: cx + dx, cy: cy + dy, width }];

  switch (deco.anchor) {
    case "header-center":
      fitZone(header.h);
      return single(W / 2, header.y + header.h / 2);
    case "header-left":
      fitZone(header.h);
      return single(side, header.y + header.h / 2);
    case "header-right":
      fitZone(header.h);
      return single(W - side, header.y + header.h / 2);
    case "footer-center":
      fitZone(footer.h);
      return single(W / 2, footer.y + footer.h / 2);
    case "footer-left":
      fitZone(footer.h);
      return single(side, footer.y + footer.h / 2);
    case "footer-right":
      fitZone(footer.h);
      return single(W - side, footer.y + footer.h / 2);
    case "top-left":
      return single(0, 0);
    case "top-right":
      return single(W, 0);
    case "bottom-left":
      return single(0, H);
    case "bottom-right":
      return single(W, H);
    case "rail-left-top":
    case "rail-left-mid":
    case "rail-left-bottom":
    case "rail-right-top":
    case "rail-right-mid":
    case "rail-right-bottom": {
      const left = Math.min(...layout.slots.map((s) => s.x));
      const right = Math.max(...layout.slots.map((s) => s.x + s.w));
      const top = Math.min(...layout.slots.map((s) => s.y));
      const bottom = Math.max(...layout.slots.map((s) => s.y + s.h));
      const x = deco.anchor.startsWith("rail-left") ? left : right;
      const y = deco.anchor.endsWith("top") ? top : deco.anchor.endsWith("bottom") ? bottom : (top + bottom) / 2;
      return single(x, y);
    }
    case "slot-tl":
    case "slot-tr":
    case "slot-bl":
    case "slot-br": {
      const every = Math.max(1, deco.every ?? 1);
      const n = layout.slots.length;
      const only = deco.slot === "first" ? 0 : deco.slot === "last" ? n - 1 : deco.slot === "middle" ? Math.floor((n - 1) / 2) : null;
      return layout.slots
        .filter((_, i) => (only === null ? i % every === 0 : i === only))
        .map((s) => {
          const right = deco.anchor === "slot-tr" || deco.anchor === "slot-br";
          const bottom = deco.anchor === "slot-bl" || deco.anchor === "slot-br";
          return { cx: (right ? s.x + s.w : s.x) + dx, cy: (bottom ? s.y + s.h : s.y) + dy, width };
        });
    }
  }
}

/** True when a template places motifs beside the caption, which narrows the text area. */
export function hasFooterSideDecor(decorations: readonly Decoration[]): boolean {
  return decorations.some((d) => d.anchor === "footer-left" || d.anchor === "footer-right");
}
