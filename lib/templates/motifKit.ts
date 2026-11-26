/** Shared palette and drawing helpers for the SVG motif modules. */

export const PALETTE = {
  cream: "#FBF6EE",
  plum: "#3B2340",
  terracotta: "#C8553D",
  rose: "#E8A0A8",
  sage: "#9DB59A",
  gold: "#C9A24B",
  sky: "#9CC3D5",
  lilac: "#B9A3D0",
  butter: "#F3D98B",
  mint: "#BFE3CF",
} as const;

/* ---------- tiny drawing helpers ---------- */

export const wash = (d: string, fill: string, edge: string, op = 0.85, sw = 1.3) =>
  `<path d="${d}" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".55" stroke-width="${sw}" stroke-linejoin="round"/>`;

export const circ = (cx: number, cy: number, r: number, fill: string, edge = fill, op = 0.85) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".5" stroke-width="1.1"/>`;

export const line = (d: string, color: string, w = 1.4, op = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const ell = (cx: number, cy: number, rx: number, ry: number, rot: number, fill: string, edge: string, op = 0.85) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".5" stroke-width="1.1"/>`;

/** Soft pigment bloom behind a shape (the "wet edge" halo of watercolor). */
export const halo = (cx: number, cy: number, rx: number, ry: number, color: string, op = 0.1) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${op}"/>`;

export const leaf = (x: number, y: number, len: number, rot: number, fill: string = PALETTE.sage) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${wash(
    `M0 0 Q${len * 0.5} ${-len * 0.38} ${len} 0 Q${len * 0.5} ${len * 0.38} 0 0Z`,
    fill,
    "#6F8C6C",
    0.8,
    1,
  )}${line(`M2 0 L${len * 0.85} 0`, "#6F8C6C", 0.7, 0.5)}</g>`;

