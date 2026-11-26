/**
 * Original art for the "Bario Fiesta" template family: paper-fan rosettes,
 * fiesta dancers, a festival mask, fireworks, the Philippine sun, a
 * sun-headdress dancer and a black sparkle. Flatter "paper collage" look
 * (lower wash wobble) to match the client's reference strips.
 */
import { circ, line, wash } from "./motifKit.ts";

export type FiestaMotifId =
  | "fanRed"
  | "fanYellow"
  | "fanBlue"
  | "fanTeal"
  | "fanMagenta"
  | "fanPurple"
  | "fanOrange"
  | "dancerRed"
  | "dancerPurple"
  | "festivalMask"
  | "fireworks"
  | "philSun"
  | "sunDancer"
  | "sparkleDark";

interface FanColors {
  pleat: string;
  pleatDark: string;
  ring: string;
  center: string;
}

const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
};

/** Pleated paper-fan rosette (pamaypay-style party decoration). */
function paperFanBody(c: FanColors): string {
  const cx = 50;
  const cy = 50;
  const n = 32;
  const pleats = Array.from({ length: n }, (_, i) => {
    const a0 = (360 / n) * i;
    const a1 = (360 / n) * (i + 1);
    return `<path d="M${cx} ${cy} L${pt(cx, cy, 44, a0)} L${pt(cx, cy, 44, a1)}Z" fill="${i % 2 ? c.pleatDark : c.pleat}"/>`;
  }).join("");
  const scallops = Array.from({ length: n }, (_, i) => {
    const [x, y] = pt(cx, cy, 44, (360 / n) * (i + 0.5)).split(" ").map(Number);
    return `<circle cx="${x}" cy="${y}" r="4.6" fill="${i % 2 ? c.pleatDark : c.pleat}"/>`;
  }).join("");
  const folds = Array.from({ length: n }, (_, i) => line(`M${cx} ${cy} L${pt(cx, cy, 47, (360 / n) * i)}`, "#000000", 0.5, 0.12)).join("");
  return [
    `<g>${scallops}${pleats}${folds}</g>`,
    circ(cx, cy, 19, c.ring, c.ring, 1),
    Array.from({ length: 16 }, (_, i) => line(`M${pt(cx, cy, 10, i * 22.5)} L${pt(cx, cy, 18, i * 22.5)}`, "#FFFFFF", 0.8, 0.45)).join(""),
    circ(cx, cy, 9, c.center, c.center, 1),
    circ(cx - 2.5, cy - 2.5, 2.4, "#FFFFFF", "#FFFFFF", 0.5),
  ].join("");
}

const FANS: Record<string, FanColors> = {
  fanRed: { pleat: "#E0563B", pleatDark: "#C2402A", ring: "#F6C34A", center: "#7A4FB0" },
  fanYellow: { pleat: "#F4C542", pleatDark: "#E3AE22", ring: "#7D9BD1", center: "#E0563B" },
  fanBlue: { pleat: "#EEE8DA", pleatDark: "#C9D4E8", ring: "#7D9BD1", center: "#3F5FA8" },
  fanTeal: { pleat: "#5EB5C4", pleatDark: "#3F9AAA", ring: "#F3D98B", center: "#B5398A" },
  fanMagenta: { pleat: "#C8407E", pleatDark: "#A92E67", ring: "#F3D98B", center: "#6B2A7A" },
  fanPurple: { pleat: "#8E3FA1", pleatDark: "#712D84", ring: "#F7C9E0", center: "#3B2340" },
  fanOrange: { pleat: "#F08A3A", pleatDark: "#D96F22", ring: "#E0563B", center: "#F6D24A" },
};

/** Dancer in a ruffled red-and-black fiesta gown, arm raised with a fan. */
function dancerRedBody(): string {
  const skin = "#C98E6B";
  const red = "#C8202A";
  const black = "#1E1416";
  return [
    // skirt layers (back to front), flaring to the right as she spins
    wash("M44 82 Q8 120 14 160 Q40 150 60 162 Q88 150 118 158 Q112 118 72 80Z", black, black, 0.95, 0.8),
    wash("M46 82 Q16 118 22 150 Q44 140 62 152 Q86 140 110 148 Q104 112 70 80Z", red, "#8E1218", 0.95, 1),
    wash("M48 84 Q26 112 32 138 Q50 130 64 140 Q82 130 100 136 Q94 106 68 82Z", "#E0353C", "#8E1218", 0.9, 1),
    ...[0, 1, 2, 3, 4].map((i) => line(`M${30 + i * 16} ${146 + (i % 2) * 4} q6 -6 12 0`, black, 2.2, 0.85)),
    // bodice and arms
    wash("M50 52 L68 52 L72 84 L46 84Z", red, "#8E1218", 0.95, 1),
    line("M52 56 Q34 44 30 24", skin, 4.5, 1),
    line("M66 56 Q80 66 92 64", skin, 4.5, 1),
    // fan in raised hand
    wash("M30 24 L18 8 Q30 2 42 8Z", "#F4C542", "#B98A1F", 0.95, 1),
    ...[0, 1, 2].map((i) => line(`M30 24 L${22 + i * 8} 7`, "#B98A1F", 0.7, 0.7)),
    // head, hair bun and flower
    circ(59, 40, 10, skin, "#A8714F", 1),
    wash("M49 38 Q50 26 60 26 Q70 26 70 38 Q66 32 59 32 Q52 32 49 38Z", black, black, 1, 0.6),
    circ(70, 30, 6, black, black, 1),
    circ(66, 26, 4, "#E0353C", "#8E1218", 1),
    line("M55 42 q4 3 8 0", "#7A3B2E", 1, 0.8),
    // legs / shoes
    line("M58 160 L56 168 M68 160 L70 168", black, 2.5, 0.9),
  ].join("");
}

/** Dancer in a purple-and-maroon striped skirt, mid-twirl. */
function dancerPurpleBody(): string {
  const skin = "#B97E5C";
  const plum = "#5B2A6E";
  return [
    wash("M40 72 Q4 104 10 132 Q34 124 54 136 Q78 124 104 132 Q100 98 66 70Z", plum, "#3B1648", 0.95, 1),
    ...[0, 1, 2, 3].map((i) => wash(`M${16 + i * 3} ${110 + i * 6} Q55 ${104 + i * 6} ${98 - i * 2} ${108 + i * 6} L${99 - i * 2} ${112 + i * 6} Q55 ${108 + i * 6} ${15 + i * 3} ${114 + i * 6}Z`, ["#C8402A", "#F4C542", "#C8402A", "#E8A0A8"][i], "#3B1648", 0.9, 0.5)),
    wash("M44 44 L62 44 L66 74 L40 74Z", "#F7EFE2", "#B9AE90", 0.95, 1),
    wash("M44 44 L62 44 L58 54 L48 54Z", "#C8402A", "#8E1218", 0.9, 0.8),
    line("M46 48 Q30 40 22 46", skin, 4, 1),
    line("M60 48 Q74 36 80 22", skin, 4, 1),
    circ(53, 32, 9, skin, "#8E5A3E", 1),
    wash("M44 30 Q46 20 54 20 Q63 20 62 30 Q58 24 53 24 Q48 25 44 30Z", "#1F1513", "#1F1513", 1, 0.6),
    wash("M44 28 Q38 40 42 50 L46 36Z", "#1F1513", "#1F1513", 1, 0.6),
    circ(61, 22, 3.5, "#F4C542", "#B98A1F", 1),
    line("M50 34 q3 2.5 6 0", "#6B2E22", 1, 0.8),
    line("M50 132 L48 142 M60 132 L63 142", "#3B1648", 2.5, 0.9),
  ].join("");
}

/** Festival mask with a feather crown (inspired by Philippine festival masks). */
function festivalMaskBody(): string {
  const feathers = ["#C8407E", "#5EB5C4", "#F4C542", "#4BA55B", "#8E3FA1", "#E0563B", "#5EB5C4", "#F4C542", "#C8407E"];
  return [
    ...feathers.map((c, i) => {
      const deg = 180 + 12 + i * (156 / (feathers.length - 1));
      return wash(`M70 66 Q${pt(70, 66, 40, deg - 8)} ${pt(70, 66, 62, deg)} Q${pt(70, 66, 40, deg + 8)} 70 66Z`, c, "#3B2340", 0.95, 0.6);
    }),
    wash("M40 58 Q40 92 70 104 Q100 92 100 58 Q100 40 70 40 Q40 40 40 58Z", "#F6C34A", "#B98A1F", 1, 1.2),
    wash("M44 58 Q44 46 58 44 L58 54 Q50 56 44 58Z", "#4BA55B", "#2E7A3B", 0.9, 0.6),
    wash("M96 58 Q96 46 82 44 L82 54 Q90 56 96 58Z", "#4BA55B", "#2E7A3B", 0.9, 0.6),
    wash("M50 64 Q58 56 66 64 Q58 70 50 64Z", "#FFFFFF", "#3B2340", 1, 1),
    wash("M74 64 Q82 56 90 64 Q82 70 74 64Z", "#FFFFFF", "#3B2340", 1, 1),
    circ(58, 64, 2.6, "#3B2340", "#3B2340", 1),
    circ(82, 64, 2.6, "#3B2340", "#3B2340", 1),
    wash("M54 80 Q70 98 86 80 Q70 88 54 80Z", "#C8202A", "#8E1218", 1, 1),
    wash("M58 81 Q70 86 82 81 L80 84 Q70 88 60 84Z", "#FFFFFF", "#FFFFFF", 1, 0.5),
    circ(70, 48, 4, "#C8407E", "#8E1E58", 1),
    circ(46, 74, 3, "#5EB5C4", "#3F9AAA", 1),
    circ(94, 74, 3, "#5EB5C4", "#3F9AAA", 1),
  ].join("");
}

function fireworksBody(): string {
  const burst = (cx: number, cy: number, r: number, color: string, rays: number) =>
    Array.from({ length: rays }, (_, i) => {
      const deg = (360 / rays) * i;
      return `${line(`M${pt(cx, cy, r * 0.35, deg)} L${pt(cx, cy, r, deg)}`, color, 1.6, 0.9)}${circ(Number(pt(cx, cy, r + 3, deg).split(" ")[0]), Number(pt(cx, cy, r + 3, deg).split(" ")[1]), 1.6, color, color, 1)}`;
    }).join("");
  return [burst(34, 38, 26, "#F08A3A", 14), burst(70, 30, 18, "#5EB5C4", 12), burst(66, 64, 14, "#C8407E", 10)].join("");
}

/** The eight-rayed sun of the Philippine flag. */
function philSunBody(): string {
  const cx = 60;
  const cy = 60;
  const rays = Array.from({ length: 8 }, (_, i) => {
    const deg = i * 45 - 90;
    const main = `M${pt(cx, cy, 24, deg - 9)} L${pt(cx, cy, 58, deg)} L${pt(cx, cy, 24, deg + 9)}Z`;
    const side = [-14, 14].map((o) => line(`M${pt(cx, cy, 26, deg + o)} L${pt(cx, cy, 46, deg + o)}`, "#E8820C", 2.4, 0.95)).join("");
    return `${wash(main, "#F39C12", "#C9700A", 1, 0.8)}${side}`;
  }).join("");
  return `${rays}${circ(cx, cy, 24, "#F9D71C", "#E3A70C", 1)}${circ(cx - 6, cy - 6, 7, "#FFF3B0", "#FFF3B0", 0.6)}`;
}

/** Festival dancer with a radiant sun headdress and golden gown. */
function sunDancerBody(): string {
  const skin = "#C48A66";
  const rays = Array.from({ length: 11 }, (_, i) => {
    const deg = 180 + i * 18;
    return wash(`M${pt(45, 34, 12, deg - 5)} L${pt(45, 34, 34, deg)} L${pt(45, 34, 12, deg + 5)}Z`, i % 2 ? "#F08A3A" : "#F4C542", "#C9700A", 1, 0.7);
  }).join("");
  return [
    rays,
    line("M36 56 L14 40 M54 56 L76 40", skin, 4, 1),
    wash("M14 40 L6 30 L18 34Z M76 40 L84 30 L72 34Z", "#F4C542", "#C9700A", 1, 0.8),
    wash("M36 52 L54 52 L72 124 L18 124Z", "#F9D040", "#C99A12", 1, 1),
    wash("M36 52 L54 52 L56 64 L34 64Z", "#E0563B", "#A33A24", 1, 0.8),
    line("M30 96 L60 96", "#E0563B", 3, 0.9),
    circ(45, 40, 9, skin, "#8E5A3E", 1),
    wash("M36 38 Q38 28 45 28 Q53 28 54 38 Q50 32 45 32 Q40 32 36 38Z", "#1F1513", "#1F1513", 1, 0.6),
    line("M42 43 q3 2 6 0", "#6B2E22", 1, 0.8),
  ].join("");
}

const sparkleDarkBody = () => wash("M15 1 Q17 13 29 15 Q17 17 15 29 Q13 17 1 15 Q13 13 15 1Z", "#141014", "#141014", 1, 0.6);

interface FiestaMotifDef {
  w: number;
  h: number;
  body: string;
  wobble?: number;
}

export const FIESTA_MOTIFS: Record<FiestaMotifId, FiestaMotifDef> = {
  fanRed: { w: 100, h: 100, body: paperFanBody(FANS.fanRed), wobble: 0.8 },
  fanYellow: { w: 100, h: 100, body: paperFanBody(FANS.fanYellow), wobble: 0.8 },
  fanBlue: { w: 100, h: 100, body: paperFanBody(FANS.fanBlue), wobble: 0.8 },
  fanTeal: { w: 100, h: 100, body: paperFanBody(FANS.fanTeal), wobble: 0.8 },
  fanMagenta: { w: 100, h: 100, body: paperFanBody(FANS.fanMagenta), wobble: 0.8 },
  fanPurple: { w: 100, h: 100, body: paperFanBody(FANS.fanPurple), wobble: 0.8 },
  fanOrange: { w: 100, h: 100, body: paperFanBody(FANS.fanOrange), wobble: 0.8 },
  dancerRed: { w: 124, h: 172, body: dancerRedBody(), wobble: 1.2 },
  dancerPurple: { w: 112, h: 146, body: dancerPurpleBody(), wobble: 1.2 },
  festivalMask: { w: 140, h: 110, body: festivalMaskBody(), wobble: 1 },
  fireworks: { w: 100, h: 94, body: fireworksBody(), wobble: 0.6 },
  philSun: { w: 120, h: 120, body: philSunBody(), wobble: 0.6 },
  sunDancer: { w: 90, h: 128, body: sunDancerBody(), wobble: 1 },
  sparkleDark: { w: 30, h: 30, body: sparkleDarkBody(), wobble: 0.4 },
};
