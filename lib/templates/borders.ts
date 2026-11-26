/** Border colour choices offered to guests (the client's "shades of green" swatches). */
export interface BorderColor {
  id: string;
  name: string;
  hex: string;
}

export const BORDER_COLORS: readonly BorderColor[] = [
  { id: "lime", name: "Lime", hex: "#93D500" },
  { id: "leaf", name: "Leaf", hex: "#78C000" },
  { id: "spring", name: "Spring", hex: "#6BE300" },
  { id: "grass", name: "Grass", hex: "#4DC000" },
  { id: "kelly", name: "Kelly", hex: "#2DCC00" },
  { id: "clover", name: "Clover", hex: "#18B300" },
  { id: "emerald", name: "Emerald", hex: "#0EA52A" },
  { id: "forest", name: "Forest", hex: "#078A2B" },
  { id: "olive", name: "Olive Green", hex: "#8E9665" },
  { id: "sage", name: "Sage Green", hex: "#A8AE9C" },
];

export function isBorderColor(hex: unknown): hex is string {
  return typeof hex === "string" && BORDER_COLORS.some((c) => c.hex === hex);
}
