import { PALETTE } from "./motifs";
import {
  agedPaper,
  awning,
  buntingRow,
  capizPanes,
  confetti,
  filmEdges,
  jasmineCorners,
  jeepneyBands,
  laceBorder,
  linearBackground,
  paperTexture,
  parolRow,
  starConfetti,
  roundRectPath,
  scatter,
  stripes,
  thinBorder,
  woodGrain,
} from "./painters";
import type { TemplateCategory, TemplateConfig } from "./types";
import { FIESTA_TEMPLATES } from "./fiestaTemplates";

export type { TemplateConfig, TemplateCategory, Decoration, Anchor, Paint } from "./types";
export { TEMPLATE_CATEGORIES } from "./types";

const FIESTA = [PALETTE.terracotta, PALETTE.rose, PALETTE.sage, PALETTE.gold, PALETTE.sky, PALETTE.lilac];

/**
 * To add a template: copy one of these objects, give it a unique slug, and
 * append it to TEMPLATES. Everything is sized from `p.unit` / `p.layout`
 * so it adapts to all six layouts automatically. See README.
 */

const banderitas: TemplateConfig = {
  slug: "banderitas",
  name: "Banderitas",
  category: "Cute",
  description: "Cream paper, a string of watercolor banderitas and soft confetti.",
  bestFor: "Birthdays, barkada hangouts",
  recommendedFilter: "normal",
  swatches: [PALETTE.cream, PALETTE.terracotta, PALETTE.sage, PALETTE.gold],
  background: {
    color: PALETTE.cream,
    paint: (p) => {
      paperTexture(p);
      confetti(p, FIESTA, Math.round((p.W * p.H) / 9000));
      buntingRow(p, { y: p.layout.header.h * 0.08, sag: p.layout.header.h * 0.3, flagW: p.unit * 0.075, colors: FIESTA });
    },
  },
  slot: { radius: 0.05, matte: { color: "#FFFFFF", width: 0.012 }, shadow: true },
  decorations: [
    { motif: "sparkle", anchor: "footer-left", size: 0.05, dx: 0.02 },
    { motif: "sparkle", anchor: "footer-right", size: 0.04, dx: -0.02, dy: -0.02 },
  ],
  caption: { font: "script", color: PALETTE.plum, dateColor: PALETTE.terracotta, defaultText: "Tara, fiesta!" },
};

const mariaClara: TemplateConfig = {
  slug: "maria-clara",
  name: "Maria Clara",
  category: "Elegant",
  description: "Ivory lace borders, blush roses and gold script.",
  bestFor: "Weddings, debuts",
  recommendedFilter: "rosy",
  swatches: ["#FFFCF5", PALETTE.rose, PALETTE.gold, "#F3E7D3"],
  background: {
    color: "#FFFCF5",
    paint: (p) => {
      paperTexture(p, "rgba(232,160,168,0.06)", 0.03);
      laceBorder(p, { inset: p.unit * 0.028, color: "#F2E6D2", accent: PALETTE.gold });
    },
  },
  slot: { radius: 0.025, matte: { color: "#FFFFFF", width: 0.01 }, frame: { color: PALETTE.gold, width: 0.003 }, shadow: true },
  decorations: [
    { motif: "roseCluster", anchor: "top-left", size: 0.34, dx: 0.14, dy: 0.08, rotate: -12 },
    { motif: "roseCluster", anchor: "bottom-right", size: 0.3, dx: -0.13, dy: -0.07, rotate: 168 },
    { motif: "sparkle", anchor: "header-right", size: 0.035, dx: -0.1 },
  ],
  foreground: (p) => thinBorder(p, p.unit * 0.075, "rgba(201,162,75,0.7)", Math.max(1.5, p.unit * 0.002)),
  caption: { font: "script", color: "#A8823A", dateColor: "#8E6F3A", defaultText: "Ikaw at Ako" },
};

const sampaguita: TemplateConfig = {
  slug: "sampaguita",
  name: "Sampaguita",
  category: "Elegant",
  description: "Jasmine garlands around each photo, sage leaves, minimalist.",
  bestFor: "Weddings, christenings, intimate dinners",
  recommendedFilter: "normal",
  swatches: ["#F7F5EE", "#FFFFFF", PALETTE.sage, "#E6D27E"],
  background: { color: "#F7F5EE", paint: (p) => paperTexture(p, "rgba(157,181,154,0.08)", 0.03) },
  slot: {
    radius: 0.02,
    matte: { color: "#FFFFFF", width: 0.008 },
    shadow: true,
    paintOverlay: (p, rect, i) => jasmineCorners(p, rect, i),
  },
  decorations: [
    { motif: "budGarland", anchor: "header-center", size: 0.78 },
    { motif: "leafSprig", anchor: "footer-left", size: 0.16, dx: 0.03, rotate: -10 },
    { motif: "leafSprig", anchor: "footer-right", size: 0.16, dx: -0.03, rotate: 10, flip: true },
  ],
  caption: { font: "serif", color: PALETTE.plum, dateColor: "#6F8C6C", defaultText: "Salamat!" },
};

const capizWindow: TemplateConfig = {
  slug: "capiz-window",
  name: "Capiz Window",
  category: "Elegant",
  description: "Photos framed as pearly capiz panes in warm narra wood.",
  bestFor: "Heritage homes, reunions, anniversaries",
  recommendedFilter: "rosy",
  swatches: ["#8A5A3B", "#F5ECE4", "#E6DDF0", PALETTE.gold],
  background: { color: "#8A5A3B", paint: (p) => woodGrain(p, "#8A5A3B", "#5E3A23", "#B07A52") },
  slot: {
    radius: 0.012,
    paintFrame: (p, r) => {
      const { ctx, unit } = p;
      const fw = unit * 0.02;
      ctx.save();
      ctx.shadowColor = "rgba(30,15,5,0.45)";
      ctx.shadowBlur = unit * 0.02;
      ctx.shadowOffsetY = unit * 0.006;
      ctx.fillStyle = "#5E3A23";
      roundRectPath(ctx, { x: r.x - fw, y: r.y - fw, w: r.w + fw * 2, h: r.h + fw * 2 }, fw * 0.6);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "rgba(201,162,75,0.65)";
      ctx.lineWidth = Math.max(1.5, unit * 0.0025);
      ctx.strokeRect(r.x - fw * 0.5, r.y - fw * 0.5, r.w + fw, r.h + fw);
      ctx.restore();
    },
    paintOverlay: (p, r) => capizPanes(p, r, "rgba(94,58,35,0.85)"),
  },
  decorations: [
    { motif: "capizShell", anchor: "header-center", size: 0.09 },
    { motif: "capizShell", anchor: "header-left", size: 0.06, dx: 0.04, opacity: 0.85 },
    { motif: "capizShell", anchor: "header-right", size: 0.06, dx: -0.04, opacity: 0.85 },
  ],
  caption: { font: "serif", color: "#F6EAD7", dateColor: "#E7C98A", defaultText: "Bahay Namin" },
};

const sorbetesSweet: TemplateConfig = {
  slug: "sorbetes-sweet",
  name: "Sorbetes Sweet",
  category: "Cute",
  description: "Pastel pink, yellow and mint stripes with tiny ice cream cones.",
  bestFor: "Kids' parties, summer fiestas",
  recommendedFilter: "rosy",
  swatches: ["#F9D5DC", "#FBF0C9", "#D3EEDF", PALETTE.cream],
  background: {
    color: PALETTE.cream,
    paint: (p) => {
      stripes(p, ["#F9D5DC", "#FBF6EE", "#FBF0C9", "#FBF6EE", "#D3EEDF", "#FBF6EE"], p.unit * 0.05, -30, 0.9);
      paperTexture(p, "rgba(255,255,255,0.12)", 0.03);
    },
  },
  slot: { radius: 0.08, matte: { color: "#FFFFFF", width: 0.016 }, shadow: true },
  decorations: [
    { motif: "iceCream", anchor: "header-center", size: 0.06 },
    { motif: "iceCream", anchor: "footer-left", size: 0.05, dx: 0.03, rotate: -14 },
    { motif: "iceCream", anchor: "footer-right", size: 0.05, dx: -0.03, rotate: 14 },
  ],
  foreground: (p) => scatter(p, ["heart", "sparkle", "iceCream"], { count: p.layout.cuts + 2, size: 0.04, opacity: 0.85 }),
  caption: { font: "sans", color: PALETTE.plum, dateColor: "#C2616F", defaultText: "Sweet ka talaga" },
};

const sariSari: TemplateConfig = {
  slug: "sari-sari",
  name: "Sari-Sari Store",
  category: "Cute",
  description: "A pastel store awning on top and candy jar doodles.",
  bestFor: "Barkada hangouts, office parties",
  recommendedFilter: "normal",
  swatches: [PALETTE.rose, PALETTE.mint, PALETTE.butter, PALETTE.cream],
  background: {
    color: PALETTE.cream,
    paint: (p) => {
      paperTexture(p);
      awning(p, p.layout.header.h * 0.4, [PALETTE.rose, "#FFFDF8", PALETTE.mint, "#FFFDF8", PALETTE.butter, "#FFFDF8"]);
    },
  },
  slot: { radius: 0.04, matte: { color: "#FFFDF8", width: 0.012 }, frame: { color: PALETTE.terracotta, width: 0.003 }, shadow: true },
  decorations: [
    { motif: "candyJar", anchor: "footer-left", size: 0.1, dx: 0.03 },
    { motif: "candyJar", anchor: "footer-right", size: 0.1, dx: -0.03 },
    { motif: "sparkle", anchor: "header-left", size: 0.03, dx: 0.05, dy: 0.04 },
  ],
  caption: { font: "script", color: PALETTE.terracotta, dateColor: PALETTE.plum, defaultText: "Pabili po!" },
};

const harana: TemplateConfig = {
  slug: "harana",
  name: "Harana",
  category: "Elegant",
  description: "Rose and gold with a small guitar, hearts and music notes.",
  bestFor: "Anniversaries, proposals, Valentine's",
  recommendedFilter: "inlove",
  swatches: ["#F8DDE0", "#EFC3C9", PALETTE.gold, "#FFFFFF"],
  background: {
    color: "#F8DDE0",
    paint: (p) => {
      linearBackground(p, [[0, "#FBE6E8"], [1, "#EFC3C9"]]);
      paperTexture(p, "rgba(255,255,255,0.1)", 0.03);
    },
  },
  slot: { radius: 0.05, matte: { color: "#FFF7F4", width: 0.01 }, frame: { color: PALETTE.gold, width: 0.003 }, shadow: true },
  decorations: [
    { motif: "guitar", anchor: "footer-left", size: 0.06, dx: 0.04, rotate: -18 },
    { motif: "rose", anchor: "footer-right", size: 0.08, dx: -0.04 },
    { motif: "musicNote", anchor: "header-left", size: 0.035, dx: 0.06, rotate: -10 },
    { motif: "heart", anchor: "header-right", size: 0.045, dx: -0.06, rotate: 12 },
  ],
  foreground: (p) => {
    scatter(p, ["heart", "musicNote", "sparkle"], { count: p.layout.cuts + 3, size: 0.032, opacity: 0.8 });
    thinBorder(p, p.unit * 0.025, "rgba(201,162,75,0.8)", Math.max(1.5, p.unit * 0.0025), true);
  },
  caption: { font: "script", color: "#9C6B2E", dateColor: "#A0505E", defaultText: "Ikaw ang Harana" },
};

const plazaVintage: TemplateConfig = {
  slug: "plaza-vintage",
  name: "Plaza Vintage",
  category: "Vintage",
  description: "Sepia church plaza and calesa, aged paper and film edges.",
  bestFor: "Throwback parties, town fiestas",
  recommendedFilter: "vintage",
  swatches: ["#EADBC0", "#8B6A48", "#5B3A24", "#D9BC94"],
  background: {
    color: "#EADBC0",
    paint: (p) => {
      paperTexture(p, "rgba(139,106,72,0.1)", 0.06);
      agedPaper(p);
    },
  },
  slot: { radius: 0.01, matte: { color: "#F6EEDC", width: 0.012 }, shadow: true },
  decorations: [
    { motif: "church", anchor: "header-center", size: 0.3, opacity: 0.85 },
    { motif: "calesa", anchor: "footer-right", size: 0.18, dx: -0.06, opacity: 0.85 },
    { motif: "abaniko", anchor: "footer-left", size: 0.1, dx: 0.07, rotate: -12, opacity: 0.8 },
  ],
  foreground: (p) => filmEdges(p),
  caption: { font: "serif", color: "#5B3A24", dateColor: "#7A5A3A", defaultText: "Alaala ng Pista" },
};

const jeepneyPop: TemplateConfig = {
  slug: "jeepney-pop",
  name: "Jeepney Pop",
  category: "Fun",
  description: "Playful jeepney-art stripes and shiny chrome accents.",
  bestFor: "Barkada road trips, company parties",
  recommendedFilter: "normal",
  swatches: [PALETTE.terracotta, PALETTE.gold, PALETTE.sky, "#C9CED3"],
  background: {
    color: "#FFF8EC",
    paint: (p) => {
      paperTexture(p);
      const band = p.unit * 0.011;
      jeepneyBands(p, p.unit * 0.02, [PALETTE.terracotta, PALETTE.gold, PALETTE.sage, PALETTE.sky], band);
      jeepneyBands(p, p.H - p.unit * 0.02 - band * 6.4, [PALETTE.sky, PALETTE.sage, PALETTE.gold, PALETTE.terracotta], band);
    },
  },
  slot: { radius: 0.03, matte: { color: "#FFFFFF", width: 0.01 }, frame: { color: PALETTE.plum, width: 0.004 }, shadow: true },
  decorations: [
    { motif: "jeepney", anchor: "footer-right", size: 0.2, dx: -0.03, dy: -0.02 },
    { motif: "sparkle", anchor: "footer-left", size: 0.04, dx: 0.05 },
    { motif: "sparkle", anchor: "header-right", size: 0.03, dx: -0.05, dy: 0.03 },
  ],
  caption: { font: "sans", color: PALETTE.plum, dateColor: PALETTE.terracotta, defaultText: "Para po!" },
};

const paskongPinoy: TemplateConfig = {
  slug: "paskong-pinoy",
  name: "Paskong Pinoy",
  category: "Cute",
  badge: "New · Pasko",
  description: "Glowing parol lanterns, poinsettias and gold stars for the Christmas season.",
  bestFor: "Christmas parties, simbang gabi, Noche Buena",
  recommendedFilter: "rosy",
  swatches: ["#FBF3E6", "#C8453A", "#3F6B4A", PALETTE.gold],
  background: {
    color: "#FBF3E6",
    paint: (p) => {
      paperTexture(p, "rgba(200,69,58,0.06)", 0.03);
      starConfetti(p, [PALETTE.gold, "#C8453A", "#3F6B4A"], Math.round((p.W * p.H) / 14000));
      parolRow(p);
    },
  },
  slot: { radius: 0.04, matte: { color: "#FFFFFF", width: 0.012 }, frame: { color: "#B23A3A", width: 0.003 }, shadow: true },
  decorations: [
    { motif: "poinsettia", anchor: "footer-left", size: 0.11, dx: 0.03, rotate: -10 },
    { motif: "bell", anchor: "footer-right", size: 0.08, dx: -0.04, rotate: 12 },
  ],
  foreground: (p) => {
    thinBorder(p, p.unit * 0.02, "rgba(63,107,74,0.75)", Math.max(1.5, p.unit * 0.003));
    thinBorder(p, p.unit * 0.03, "rgba(201,162,75,0.85)", Math.max(1, p.unit * 0.0018));
  },
  caption: { font: "script", color: "#9E2B2B", dateColor: "#3F6B4A", defaultText: "Maligayang Pasko!" },
};

/** Main (featured) templates first, then the rest of the collection. */
export const TEMPLATES: readonly TemplateConfig[] = [
  ...FIESTA_TEMPLATES,
  paskongPinoy,
  banderitas,
  mariaClara,
  sampaguita,
  capizWindow,
  sorbetesSweet,
  sariSari,
  harana,
  plazaVintage,
  jeepneyPop,
];

export function findTemplate(slug: string | null | undefined): TemplateConfig | null {
  return TEMPLATES.find((t) => t.slug === slug) ?? null;
}

export function getTemplate(slug: string): TemplateConfig {
  const t = findTemplate(slug);
  if (!t) throw new Error(`Unknown template "${slug}"`);
  return t;
}

export function templatesByCategory(category: TemplateCategory | "All"): TemplateConfig[] {
  return category === "All" ? [...TEMPLATES] : TEMPLATES.filter((t) => t.category === category);
}

/** Validates an untrusted slug (e.g. from ?template=) and returns it or null. */
export function parseTemplateSlug(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 40 || !/^[a-z0-9-]+$/.test(value)) return null;
  return findTemplate(value)?.slug ?? null;
}
