import { buntingRow, paperTexture } from "./painters";
import { dashedFrame, sideGap, speckledBand, verticalText, washiTape } from "./fiestaPainters";
import type { Decoration, TemplateConfig } from "./types";

/**
 * The four main "Bario Fiesta" templates, based on the client's reference
 * strips: paper-fan rosettes, fiesta dancers, festival mask, Philippine sun,
 * typewriter lettering and a white caption label. All are original artwork
 * and adapt to every layout. Their borders can be recoloured by guests.
 */

const INK = "#2B2326";
const FLAG_COLORS = ["#E0563B", "#F4C542", "#4BA55B", "#5EB5C4", "#C8407E", "#8E3FA1"];

/** A cluster of paper fans around a photo corner. Offsets are fractions of the layout's short side. */
function fanCluster(
  anchor: Decoration["anchor"],
  slot: Decoration["slot"],
  fans: ReadonlyArray<[Decoration["motif"], number, number, number]>,
): Decoration[] {
  return fans.map(([motif, dx, dy, size], i) => ({ motif, anchor, slot, dx, dy, size, rotate: i * 23 }));
}

/* 1. Bario Fiesta: speckled pink/orange side bands, tape and bunting, fans, red dancer, vertical year */
const barioFiesta: TemplateConfig = {
  slug: "bario-fiesta",
  name: "Bario Fiesta",
  category: "Fun",
  featured: true,
  badge: "Main",
  description: "Sponge-printed pink and orange borders, washi tape and banderitas, paper fans and a twirling dancer.",
  bestFor: "Town fiestas, barangay events, parties",
  recommendedFilter: "normal",
  swatches: ["#D98B82", "#F3A94B", "#E0563B", "#F4C542"],
  customBorder: true,
  background: {
    color: "#FFF8EE",
    paint: (p) => {
      paperTexture(p, "rgba(224,86,59,0.05)", 0.03);
      const band = Math.max(p.unit * 0.025, Math.min(p.unit * 0.07, sideGap(p) * 0.7));
      const left = p.borderColor ?? "#D98B82";
      const right = p.borderColor ?? "#F3A94B";
      speckledBand(p, { x: 0, y: 0, w: band, h: p.H }, left);
      speckledBand(p, { x: p.W - band, y: 0, w: band, h: p.H }, right);
      speckledBand(p, { x: band, y: 0, w: p.W - band * 2, h: band * 0.45 }, left);
      speckledBand(p, { x: band, y: p.H - band * 0.45, w: p.W - band * 2, h: band * 0.45 }, right);
      const h = p.layout.header;
      washiTape(p, p.W / 2, h.y + h.h * 0.2, Math.min(p.W * 0.42, p.unit * 0.36), h.h * 0.22);
      buntingRow(p, { y: h.y + h.h * 0.36, sag: h.h * 0.18, flagW: p.unit * 0.04, colors: FLAG_COLORS, string: "rgba(43,35,38,0.6)" });
    },
  },
  slot: { radius: 0, matte: { color: "#FFFFFF", width: 0.006 }, frame: { color: "#B5473A", width: 0.005 } },
  decorations: [
    ...fanCluster("slot-tl", "first", [
      ["fanYellow", 0.16, -0.032, 0.16],
      ["fanRed", 0.032, 0.112, 0.192],
      ["fanBlue", 0, 0.32, 0.144],
      ["fanBlue", 0.192, 0.192, 0.112],
    ]),
    ...fanCluster("rail-right-mid", undefined, [
      ["fanYellow", -0.032, -0.096, 0.144],
      ["fanRed", -0.128, 0.032, 0.176],
      ["fanBlue", 0, 0.128, 0.128],
    ]),
    { motif: "dancerRed", anchor: "rail-left-bottom", size: 0.32, dx: 0.04, dy: 0.04 },
  ],
  foreground: (p) => {
    const band = Math.max(p.unit * 0.025, Math.min(p.unit * 0.07, sideGap(p) * 0.7));
    const last = p.layout.slots[p.layout.slots.length - 1];
    verticalText(p, p.year, p.W - band * 0.5 - p.unit * 0.012 - band * 0.5, last.y + last.h * 0.55, Math.min(p.unit * 0.032, band * 0.9), INK, p.fonts.typewriter);
  },
  caption: { font: "typewriter", color: INK, dateColor: "#7A4A3E", defaultText: "Bario Fiesta", uppercase: true, box: { fill: "#FFFFFF", stroke: "#B5473A" } },
};

/* 2. Maskara: cream border, fireworks, festival mask, fan cluster */
const maskara: TemplateConfig = {
  slug: "maskara-fiesta",
  name: "Maskara Fiesta",
  category: "Fun",
  featured: true,
  badge: "Main",
  description: "Clean cream border with fireworks, a festival mask and a burst of paper fans.",
  bestFor: "Festivals, school programs, birthdays",
  recommendedFilter: "normal",
  swatches: ["#F1ECE0", "#C8407E", "#5EB5C4", "#F4C542"],
  border: { color: "#ECE5D6", width: 0.045 },
  background: { color: "#F7F3EA", paint: (p) => paperTexture(p, "rgba(201,162,75,0.05)", 0.02) },
  slot: { radius: 0, matte: { color: "#FFFFFF", width: 0.004 } },
  decorations: [
    { motif: "fireworks", anchor: "slot-tl", slot: "first", size: 0.24, dx: 0.08, dy: 0.06 },
    { motif: "festivalMask", anchor: "rail-right-mid", size: 0.27, dx: -0.03, dy: 0.0, rotate: -8 },
    ...fanCluster("rail-left-bottom", undefined, [
      ["fanMagenta", 0.048, 0, 0.16],
      ["fanOrange", 0.192, -0.016, 0.144],
      ["fanYellow", 0.32, 0.032, 0.128],
      ["fanBlue", 0.448, 0, 0.112],
    ]),
  ],
  caption: { font: "typewriter", color: INK, dateColor: "#6B5070", defaultText: "Bario Fiesta", uppercase: true, box: { fill: "#FFFFFF" } },
};

/* 3. Simpleng Pista: white card, thin border and dashed frame, fans, sun dancer, black sparkle */
const simplengPista: TemplateConfig = {
  slug: "simpleng-pista",
  name: "Simpleng Pista",
  category: "Cute",
  featured: true,
  badge: "Main",
  description: "Minimal white card with a dashed frame, three paper fans, a sun dancer and a sparkle.",
  bestFor: "Any occasion, clean prints, events with a logo",
  recommendedFilter: "normal",
  swatches: ["#FFFFFF", "#2B2326", "#5EB5C4", "#C8407E"],
  border: { color: "#2B2326", width: 0.008 },
  background: { color: "#FFFFFF" },
  slot: { radius: 0 },
  decorations: [
    ...fanCluster("rail-right-top", undefined, [
      ["fanTeal", -0.192, 0.08, 0.144],
      ["fanMagenta", -0.064, 0.096, 0.144],
      ["fanPurple", -0.128, 0.224, 0.128],
    ]),
    { motif: "sunDancer", anchor: "rail-left-bottom", size: 0.19, dx: 0.05, dy: -0.04 },
    { motif: "sparkleDark", anchor: "rail-right-bottom", size: 0.08, dx: -0.01, dy: 0.0 },
  ],
  foreground: (p) => dashedFrame(p, p.unit * 0.04, "rgba(43,35,38,0.75)"),
  caption: { font: "typewriter", color: INK, dateColor: "#6B5070", defaultText: "Bario Fiesta", uppercase: true },
};

/* 4. Sayawan: cream border, purple dancer, Philippine sun over the caption label */
const sayawan: TemplateConfig = {
  slug: "sayawan",
  name: "Sayawan",
  category: "Fun",
  featured: true,
  badge: "Main",
  description: "Cream border with a dancer mid-twirl and the Philippine sun shining over the caption.",
  bestFor: "Cultural nights, Independence Day, family reunions",
  recommendedFilter: "normal",
  swatches: ["#EFE9DC", "#5B2A6E", "#F39C12", "#F9D71C"],
  border: { color: "#ECE5D6", width: 0.04 },
  background: { color: "#F5F1E8", paint: (p) => paperTexture(p, "rgba(243,156,18,0.04)", 0.02) },
  slot: { radius: 0, matte: { color: "#FFFFFF", width: 0.004 } },
  decorations: [
    { motif: "dancerPurple", anchor: "rail-right-mid", size: 0.28, dx: -0.04, dy: -0.06 },
    { motif: "philSun", anchor: "rail-left-bottom", size: 0.24, dx: 0.06, dy: 0.08 },
  ],
  caption: { font: "typewriter", color: INK, dateColor: "#6B5070", defaultText: "Bario Fiesta", uppercase: true, box: { fill: "#FFFFFF" } },
};

export const FIESTA_TEMPLATES: readonly TemplateConfig[] = [barioFiesta, maskara, simplengPista, sayawan];
