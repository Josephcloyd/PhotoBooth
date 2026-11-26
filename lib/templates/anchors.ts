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
    case "slot-tl":
    case "slot-tr":
    case "slot-bl":
    case "slot-br": {
      const every = Math.max(1, deco.every ?? 1);
      return layout.slots
        .filter((_, i) => i % every === 0)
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
