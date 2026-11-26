/**
 * Original watercolor-style motifs, authored as SVG strings.
 *
 * Each motif shares a "wash" filter (displaced edges + pigment granulation)
 * so flat vector shapes read as hand-painted. Strings are used in two places:
 *  - the canvas compositor (as data: URLs, no network, no canvas tainting)
 *  - the website (exported to /public/assets/motifs by scripts/export-motifs.ts)
 */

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

export type MotifId =
  | "bunting"
  | "sampaguita"
  | "budGarland"
  | "leafSprig"
  | "rose"
  | "roseCluster"
  | "iceCream"
  | "candyJar"
  | "guitar"
  | "heart"
  | "musicNote"
  | "sparkle"
  | "church"
  | "calesa"
  | "jeepney"
  | "sorbetesCart"
  | "abaniko"
  | "palayok"
  | "bahayKubo"
  | "sariSari"
  | "capizShell"
  | "parol"
  | "poinsettia"
  | "bell";

interface MotifDef {
  w: number;
  h: number;
  body: string;
  /** Displacement strength for the wash filter. */
  wobble?: number;
}

/* ---------- tiny drawing helpers ---------- */

const wash = (d: string, fill: string, edge: string, op = 0.85, sw = 1.3) =>
  `<path d="${d}" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".55" stroke-width="${sw}" stroke-linejoin="round"/>`;

const circ = (cx: number, cy: number, r: number, fill: string, edge = fill, op = 0.85) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".5" stroke-width="1.1"/>`;

const line = (d: string, color: string, w = 1.4, op = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const ell = (cx: number, cy: number, rx: number, ry: number, rot: number, fill: string, edge: string, op = 0.85) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${fill}" fill-opacity="${op}" stroke="${edge}" stroke-opacity=".5" stroke-width="1.1"/>`;

/** Soft pigment bloom behind a shape (the "wet edge" halo of watercolor). */
const halo = (cx: number, cy: number, rx: number, ry: number, color: string, op = 0.1) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${op}"/>`;

const leaf = (x: number, y: number, len: number, rot: number, fill: string = PALETTE.sage) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${wash(
    `M0 0 Q${len * 0.5} ${-len * 0.38} ${len} 0 Q${len * 0.5} ${len * 0.38} 0 0Z`,
    fill,
    "#6F8C6C",
    0.8,
    1,
  )}${line(`M2 0 L${len * 0.85} 0`, "#6F8C6C", 0.7, 0.5)}</g>`;

function roseAt(cx: number, cy: number, r: number): string {
  const outer = [0, 72, 144, 216, 288]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      return circ(cx + Math.cos(rad) * r * 0.45, cy + Math.sin(rad) * r * 0.45, r * 0.6, "#F2C1C6", "#D88E99", 0.75);
    })
    .join("");
  const spiral = `M${cx} ${cy} q${r * 0.25} ${-r * 0.2} ${r * 0.35} ${r * 0.05} q${r * 0.05} ${r * 0.35} ${-r * 0.35} ${r * 0.38} q${-r * 0.45} 0 ${-r * 0.48} ${-r * 0.38} q0 ${-r * 0.5} ${r * 0.5} ${-r * 0.55}`;
  return `${halo(cx, cy, r * 1.25, r * 1.15, PALETTE.rose)}${outer}${circ(cx, cy, r * 0.55, PALETTE.rose, "#C97C88", 0.9)}${line(spiral, "#B86675", 1.3, 0.75)}`;
}

/* ---------- motifs ---------- */

function buntingBody(): string {
  const colors = [PALETTE.terracotta, PALETTE.rose, PALETTE.sage, PALETTE.gold, PALETTE.sky, PALETTE.lilac];
  const y = (t: number) => 10 * (1 - t) ** 2 + 2 * (1 - t) * t * 46 + 10 * t ** 2;
  const flags = Array.from({ length: 8 }, (_, i) => {
    const t = (i + 0.5) / 8;
    const x = 400 * t;
    const top = y(t);
    const c = colors[i % colors.length];
    return wash(`M${x - 20} ${top} L${x + 20} ${top + 1} Q${x + 4} ${top + 22} ${x + 1} ${top + 44} Q${x - 5} ${top + 22} ${x - 20} ${top}Z`, c, c, 0.82);
  }).join("");
  return `${line("M0 10 Q200 82 400 10", "#8B6A48", 1.6, 0.7)}${flags}`;
}

function sampaguitaBody(): string {
  const petals = [0, 72, 144, 216, 288]
    .map((a) => ell(30 + Math.cos((a * Math.PI) / 180) * 11, 30 + Math.sin((a * Math.PI) / 180) * 11, 11, 7, a, "#FFFDF8", "#CFC6B0", 0.95))
    .join("");
  const inner = [36, 108, 180, 252, 324]
    .map((a) => ell(30 + Math.cos((a * Math.PI) / 180) * 6, 30 + Math.sin((a * Math.PI) / 180) * 6, 6, 4, a, "#FFFFFF", "#E0D8C4", 0.9))
    .join("");
  return `${halo(30, 30, 26, 26, PALETTE.sage, 0.09)}${petals}${inner}${circ(30, 30, 3.2, "#E6D27E", "#C9A24B", 1)}`;
}

function budGarlandBody(): string {
  const pts = Array.from({ length: 15 }, (_, i) => {
    const x = 12 + i * 21;
    const y = 30 + Math.sin(i * 0.9) * 8;
    return { x, y, i };
  });
  const string = line(`M0 30 ${pts.map((p) => `L${p.x} ${p.y}`).join(" ")} L320 30`, "#B9AE90", 1, 0.6);
  const leaves = pts
    .filter((p) => p.i % 3 === 1)
    .map((p) => leaf(p.x, p.y, 18, p.i % 2 ? -35 : 200))
    .join("");
  const buds = pts
    .map((p) =>
      p.i % 4 === 0
        ? `<g transform="translate(${p.x - 14} ${p.y - 14}) scale(.48)">${sampaguitaBody()}</g>`
        : ell(p.x, p.y, 6.5, 4.5, p.i * 23, "#FFFDF8", "#D2C9B2", 0.95),
    )
    .join("");
  return `${string}${leaves}${buds}`;
}

function leafSprigBody(): string {
  return `${line("M8 60 Q60 40 132 14", "#6F8C6C", 1.6, 0.75)}${leaf(30, 50, 30, -70)}${leaf(34, 50, 30, 20)}${leaf(62, 38, 32, -80)}${leaf(66, 38, 30, 10, "#B5C9A9")}${leaf(96, 26, 28, -75)}${leaf(100, 25, 26, 5)}${leaf(126, 16, 22, -30, "#B5C9A9")}`;
}

function roseClusterBody(): string {
  return `${leaf(30, 80, 46, 200)}${leaf(176, 70, 44, -20)}${leaf(110, 112, 40, 95)}${leaf(60, 30, 36, 230, "#B5C9A9")}${roseAt(70, 70, 30)}${roseAt(140, 60, 36)}${roseAt(108, 98, 22)}${[
    [32, 46], [190, 40], [20, 100], [200, 96], [160, 110], [90, 24],
  ]
    .map(([x, y]) => circ(x, y, 3.2, "#FFFDF8", "#D9D2C0", 0.95))
    .join("")}`;
}

function iceCreamBody(): string {
  const cone = wash("M12 44 L40 44 L27 98 Z", "#E2B27A", "#B9834C", 0.9);
  const hatch = [0, 1, 2, 3].map((i) => line(`M${14 + i * 7} 46 L${24 + i * 4} 80`, "#B9834C", 0.8, 0.5)).join("") +
    [0, 1, 2].map((i) => line(`M${36 - i * 6} 46 L${20 + i * 4} 76`, "#B9834C", 0.8, 0.5)).join("");
  const mint = wash("M8 46 Q4 30 18 26 Q26 12 38 24 Q50 30 44 46 Q38 50 30 46 Q22 52 16 47 Q12 50 8 46Z", PALETTE.mint, "#7FB79C", 0.92);
  const pink = wash("M12 28 Q10 10 26 8 Q42 8 41 26 Q36 32 26 30 Q18 33 12 28Z", "#F4B6C2", "#D88E99", 0.92);
  return `${halo(26, 40, 26, 34, PALETTE.rose, 0.09)}${cone}${hatch}${mint}${pink}${circ(27, 8, 4.2, PALETTE.terracotta, "#9E3E2C", 0.95)}${line("M27 4 q3 -4 7 -3", "#6F8C6C", 1, 0.8)}`;
}

function candyJarBody(): string {
  const candies = [
    [24, 62, PALETTE.rose], [38, 66, PALETTE.butter], [50, 60, PALETTE.sage], [30, 50, PALETTE.sky],
    [44, 48, PALETTE.terracotta], [20, 76, PALETTE.lilac], [36, 78, PALETTE.mint], [52, 76, PALETTE.rose],
  ] as const;
  return `${halo(35, 58, 34, 34, PALETTE.sky, 0.09)}${wash("M14 30 Q10 34 10 44 L10 82 Q10 90 20 90 L50 90 Q60 90 60 82 L60 44 Q60 34 56 30Z", "#E3F0F4", "#9CC3D5", 0.55)}${candies
    .map(([x, y, c]) => circ(x, y, 6, c, c, 0.9))
    .join("")}${wash("M12 20 L58 20 L58 30 L12 30Z", PALETTE.terracotta, "#9E3E2C", 0.9)}${wash("M30 12 L40 12 L42 20 L28 20Z", PALETTE.gold, "#9E7A2E", 0.9)}${line("M18 40 L18 76", "#FFFFFF", 2.5, 0.6)}`;
}

function guitarBody(): string {
  const body = wash(
    "M35 82 Q12 82 12 104 Q12 118 20 124 Q8 132 8 148 Q8 172 35 172 Q62 172 62 148 Q62 132 50 124 Q58 118 58 104 Q58 82 35 82Z",
    "#D69A5B",
    "#A86A35",
    0.9,
  );
  return `${halo(35, 130, 34, 44, PALETTE.gold, 0.09)}${body}${circ(35, 122, 9, "#5B3A24", "#3B2340", 0.9)}${wash("M31 10 L39 10 L39 112 L31 112Z", "#7A4B2A", "#5B3A24", 0.95)}${wash("M28 0 L42 0 L41 14 L29 14Z", "#5B3A24", "#3B2340", 0.95)}${[32, 34, 36, 38]
    .map((x) => line(`M${x} 4 L${x} 156`, "#F7E9C9", 0.6, 0.8))
    .join("")}${wash("M24 154 L46 154 L46 159 L24 159Z", "#5B3A24", "#3B2340", 0.9)}${line("M14 104 q6 -12 16 -16", "#FFFFFF", 2, 0.35)}`;
}

const heartBody = () =>
  `${halo(20, 18, 20, 18, PALETTE.rose, 0.18)}${wash("M20 34 C6 24 2 16 4 10 C6 3 15 1 20 9 C25 1 34 3 36 10 C38 16 34 24 20 34Z", "#E58C9A", "#C2616F", 0.9)}${line("M10 10 q2 -3 5 -3", "#FFFFFF", 1.6, 0.6)}`;

const musicNoteBody = () =>
  `${ell(11, 40, 9, 6.5, -20, PALETTE.gold, "#9E7A2E", 0.95)}${wash("M18 38 L18 4 L20 4 L20 38Z", PALETTE.gold, "#9E7A2E", 0.95)}${wash("M19 4 Q30 8 32 20 Q26 14 20 13Z", PALETTE.gold, "#9E7A2E", 0.95)}`;

const sparkleBody = () =>
  `${halo(15, 15, 13, 13, PALETTE.gold, 0.2)}${wash("M15 1 Q17 13 29 15 Q17 17 15 29 Q13 17 1 15 Q13 13 15 1Z", "#E5C77A", PALETTE.gold, 0.95, 1)}`;

function churchBody(): string {
  const stone = "#D9BC94";
  const shade = "#B8956B";
  const edge = "#8B6A48";
  return [
    halo(160, 140, 160, 90, PALETTE.sage, 0.09),
    // trees
    circ(28, 150, 26, PALETTE.sage, "#6F8C6C", 0.7), circ(46, 132, 22, "#B5C9A9", "#6F8C6C", 0.7),
    circ(292, 150, 26, PALETTE.sage, "#6F8C6C", 0.7), circ(276, 132, 20, "#B5C9A9", "#6F8C6C", 0.7),
    // bell tower
    wash("M70 60 L110 60 L110 200 L70 200Z", stone, edge),
    wash("M66 60 L90 28 L114 60Z", shade, edge),
    wash("M82 76 Q90 64 98 76 L98 96 L82 96Z", "#6B4E36", edge, 0.8),
    line("M90 12 L90 28 M84 18 L96 18", edge, 2, 0.8),
    // facade
    wash("M110 92 L250 92 L250 200 L110 200Z", stone, edge),
    wash("M104 94 L180 46 L256 94Z", shade, edge),
    line("M180 28 L180 46 M173 35 L187 35", edge, 2, 0.8),
    circ(180, 76, 10, PALETTE.sky, edge, 0.6),
    wash("M160 200 L160 150 Q180 126 200 150 L200 200Z", "#6B4E36", edge, 0.85),
    wash("M126 120 Q134 110 142 120 L142 146 L126 146Z", "#8B6A48", edge, 0.7),
    wash("M218 120 Q226 110 234 120 L234 146 L218 146Z", "#8B6A48", edge, 0.7),
    // steps & plaza
    wash("M100 200 L260 200 L268 212 L92 212Z", "#CDB290", edge, 0.8),
    wash("M20 212 L300 212 L320 226 L0 226Z", "#E6D3B3", edge, 0.6),
  ].join("");
}

function calesaBody(): string {
  const horse = "#8B5A3C";
  const edge = "#5B3A24";
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return line(`M170 108 L${170 + Math.cos(a) * 30} ${108 + Math.sin(a) * 30}`, "#5B3A24", 1.2, 0.7);
  }).join("");
  return [
    halo(120, 90, 120, 60, PALETTE.gold, 0.09),
    // horse
    wash("M30 70 Q30 52 54 52 L84 52 Q100 52 100 66 L100 76 Q98 84 86 84 L44 84 Q30 84 30 70Z", horse, edge),
    wash("M84 56 L96 26 Q100 18 110 20 L118 28 Q120 34 112 36 L104 36 L98 60Z", horse, edge),
    wash("M96 24 Q90 30 88 44 L94 44 Q96 32 100 26Z", "#3B2340", edge, 0.8),
    line("M40 82 L36 124 M50 84 L52 124 M80 84 L76 124 M92 82 L96 124", horse, 4, 0.9),
    line("M32 60 Q18 66 20 92", "#3B2340", 3, 0.8),
    // shafts & carriage
    line("M96 66 L150 76", "#5B3A24", 2.5, 0.85),
    wash("M140 40 L222 40 L222 96 L140 96Z", PALETTE.terracotta, "#9E3E2C", 0.85),
    wash("M132 40 Q180 4 230 40Z", "#F3E6CF", "#8B6A48", 0.9),
    wash("M150 52 L186 52 L186 78 L150 78Z", "#F7EAD0", "#9E3E2C", 0.7),
    line("M140 40 L140 96 M222 40 L222 96", "#7A4B2A", 2, 0.8),
    `<circle cx="170" cy="108" r="30" fill="none" stroke="#5B3A24" stroke-width="3" stroke-opacity=".85"/>`,
    spokes,
    circ(170, 108, 4, "#5B3A24"),
  ].join("");
}

function jeepneyBody(): string {
  const body = "#F2EDE4";
  const edge = "#7C7366";
  return [
    halo(140, 90, 140, 60, PALETTE.sky, 0.09),
    // roof rack and roof
    wash("M44 28 L232 28 L236 40 L40 40Z", "#D9D2C6", edge),
    wash("M44 22 L230 22 L230 28 L44 28Z", PALETTE.terracotta, "#9E3E2C", 0.9),
    // body
    wash("M36 40 L238 40 Q248 40 248 52 L248 106 L30 106 L30 52 Q30 40 36 40Z", body, edge, 0.92),
    // hood and front
    wash("M248 62 L268 66 Q276 68 276 78 L276 106 L248 106Z", body, edge, 0.92),
    wash("M262 74 L276 74 L276 100 L262 100Z", "#C9CED3", "#7C7366", 0.9),
    [0, 1, 2, 3, 4].map((i) => line(`M${264 + i * 2.6} 76 L${264 + i * 2.6} 98`, "#8A9096", 0.8, 0.8)).join(""),
    // windows
    [0, 1, 2, 3, 4].map((i) => wash(`M${48 + i * 38} 48 L${78 + i * 38} 48 L${78 + i * 38} 66 L${48 + i * 38} 66Z`, PALETTE.sky, "#6C97AA", 0.55)).join(""),
    // art stripes
    wash("M30 74 L248 74 L248 80 L30 80Z", PALETTE.terracotta, "#9E3E2C", 0.9),
    wash("M30 82 L248 82 L248 86 L30 86Z", PALETTE.gold, "#9E7A2E", 0.9),
    wash("M30 88 L248 88 L248 92 L30 92Z", PALETTE.sage, "#6F8C6C", 0.9),
    wash("M30 94 L248 94 L248 97 L30 97Z", PALETTE.rose, "#C97C88", 0.9),
    // hood horse ornament and mirrors
    wash("M254 58 L256 48 L262 46 L264 52 L260 54 L260 62Z", "#C9CED3", "#7C7366", 0.95),
    circ(271, 70, 4, "#FFF6D8", "#C9A24B", 0.95), circ(254, 70, 3, "#FFF6D8", "#C9A24B", 0.9),
    // chrome bumper
    wash("M24 104 L282 104 L282 112 L24 112Z", "#C9CED3", "#7C7366", 0.95),
    line("M28 106 L278 106", "#FFFFFF", 1.4, 0.7),
    // wheels
    circ(78, 116, 16, "#3B2340", "#24152A", 0.95), circ(78, 116, 6, "#C9CED3", "#7C7366", 1),
    circ(224, 116, 16, "#3B2340", "#24152A", 0.95), circ(224, 116, 6, "#C9CED3", "#7C7366", 1),
    // pennants on roof
    [0, 1, 2, 3, 4, 5].map((i) => wash(`M${60 + i * 30} 22 L${72 + i * 30} 22 L${66 + i * 30} 12Z`, [PALETTE.rose, PALETTE.gold, PALETTE.sage, PALETTE.sky, PALETTE.terracotta, PALETTE.lilac][i], "#7C7366", 0.85, 0.8)).join(""),
  ].join("");
}

function sorbetesCartBody(): string {
  const edge = "#7A4B2A";
  return [
    halo(110, 120, 110, 70, PALETTE.rose, 0.09),
    // umbrella
    line("M110 30 L110 102", "#7A4B2A", 2.5, 0.85),
    ...[PALETTE.rose, PALETTE.butter, PALETTE.mint, PALETTE.sky, PALETTE.lilac, PALETTE.rose].map((c, i) => {
      const x0 = 28 + (i * 164) / 6;
      const x1 = 28 + ((i + 1) * 164) / 6;
      const rimY = (x: number) => 58 + Math.abs(x - 110) * 0.06;
      return wash(`M110 20 Q${(x0 + 110) / 2 - 6} ${30} ${x0} ${rimY(x0)} Q${(x0 + x1) / 2} ${rimY((x0 + x1) / 2) + 9} ${x1} ${rimY(x1)} Q${(x1 + 110) / 2 + 6} 30 110 20Z`, c, "#B98A8F", 0.85);
    }),
    // lids
    wash("M58 104 Q70 88 82 104Z", "#D7DADF", "#8A9096", 0.95),
    wash("M96 104 Q110 86 124 104Z", "#D7DADF", "#8A9096", 0.95),
    wash("M138 104 Q150 88 162 104Z", "#D7DADF", "#8A9096", 0.95),
    // cart body
    wash("M46 104 L174 104 L170 156 L50 156Z", PALETTE.butter, "#B99A4E", 0.92),
    wash("M50 114 L170 114 L169 122 L51 122Z", PALETTE.rose, "#C97C88", 0.85),
    wash("M51 140 L169 140 L168 146 L52 146Z", PALETTE.sage, "#6F8C6C", 0.85),
    circ(110, 131, 7, PALETTE.terracotta, "#9E3E2C", 0.85),
    ...[0, 72, 144, 216, 288].map((a) => circ(110 + Math.cos((a * Math.PI) / 180) * 9, 131 + Math.sin((a * Math.PI) / 180) * 9, 4, "#FFFDF8", "#E0C9C9", 0.9)),
    // handle & wheels
    line("M174 110 L204 96", edge, 3, 0.85),
    `<circle cx="74" cy="168" r="18" fill="none" stroke="${PALETTE.terracotta}" stroke-width="4" stroke-opacity=".85"/>`,
    `<circle cx="146" cy="168" r="18" fill="none" stroke="${PALETTE.terracotta}" stroke-width="4" stroke-opacity=".85"/>`,
    circ(74, 168, 3.5, edge), circ(146, 168, 3.5, edge),
    ...[0, 1, 2, 3].map((i) => line(`M${74 + Math.cos(i * 0.8) * 16} ${168 + Math.sin(i * 0.8) * 16} L${74 - Math.cos(i * 0.8) * 16} ${168 - Math.sin(i * 0.8) * 16}`, edge, 1, 0.6)),
    ...[0, 1, 2, 3].map((i) => line(`M${146 + Math.cos(i * 0.8) * 16} ${168 + Math.sin(i * 0.8) * 16} L${146 - Math.cos(i * 0.8) * 16} ${168 - Math.sin(i * 0.8) * 16}`, edge, 1, 0.6)),
  ].join("");
}

function abanikoBody(): string {
  const ribs = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / 10;
    return line(`M65 72 L${65 + Math.cos(a) * 58} ${72 + Math.sin(a) * 58}`, "#A8854E", 0.9, 0.55);
  }).join("");
  const weave = [22, 34, 46].map((r) => `<path d="M${65 - r} 72 A${r} ${r} 0 0 1 ${65 + r} 72" fill="none" stroke="#B99A62" stroke-width="1" stroke-opacity=".5" stroke-dasharray="3 3"/>`).join("");
  return `${halo(65, 50, 64, 40, PALETTE.gold, 0.09)}${wash("M7 72 A58 58 0 0 1 123 72 Z", "#E8D3A6", "#A8854E", 0.9)}${ribs}${weave}${wash("M7 72 A58 58 0 0 1 123 72 L115 72 A50 50 0 0 0 15 72Z", PALETTE.terracotta, "#9E3E2C", 0.6)}${wash("M60 70 L70 70 L68 80 L62 80Z", "#7A4B2A", "#5B3A24", 0.95)}`;
}

function palayokBody(): string {
  return `${halo(50, 52, 48, 38, PALETTE.terracotta, 0.09)}${wash("M22 30 Q6 44 14 64 Q24 84 50 84 Q76 84 86 64 Q94 44 78 30Z", "#C8673F", "#8E3F26", 0.92)}${wash("M18 22 L82 22 Q86 26 82 30 L18 30 Q14 26 18 22Z", "#B0532F", "#8E3F26", 0.95)}${line("M16 50 Q50 58 84 50", "#F3D9B5", 2, 0.7)}${[0, 1, 2, 3, 4, 5].map((i) => line(`M${24 + i * 11} 56 l4 -6 l4 6`, "#F3D9B5", 1.2, 0.7)).join("")}${line("M26 40 Q30 34 38 33", "#FFFFFF", 2, 0.35)}`;
}

function bahayKuboBody(): string {
  const bamboo = "#D9BE85";
  const edge = "#8B6A48";
  return [
    halo(110, 110, 110, 80, PALETTE.sage, 0.09),
    // stilts
    ...[50, 90, 130, 170].map((x) => wash(`M${x} 130 L${x + 6} 130 L${x + 6} 176 L${x} 176Z`, "#A8854E", edge, 0.9)),
    // walls
    wash("M40 84 L180 84 L180 132 L40 132Z", bamboo, edge, 0.9),
    ...Array.from({ length: 8 }, (_, i) => line(`M${48 + i * 17} 86 L${48 + i * 17} 130`, "#B99A62", 1, 0.6)),
    wash("M80 96 L120 96 L120 120 L80 120Z", "#7A4B2A", edge, 0.75),
    line("M100 96 L100 120 M80 108 L120 108", bamboo, 1.6, 0.8),
    // roof
    wash("M24 88 L110 22 L196 88Z", "#CFA25A", "#8B6A48", 0.9),
    ...Array.from({ length: 9 }, (_, i) => line(`M${40 + i * 17} 86 L${70 + i * 8} 40`, "#A8854E", 0.8, 0.45)),
    // ladder
    line("M150 132 L162 182 M168 132 L180 182", "#A8854E", 2, 0.85),
    ...[144, 156, 168].map((y) => line(`M${150 + (y - 132) * 0.24} ${y} L${168 + (y - 132) * 0.24} ${y}`, "#A8854E", 1.6, 0.8)),
    // plants
    leaf(20, 176, 30, -70), leaf(26, 176, 26, -110, "#B5C9A9"), leaf(200, 176, 30, -100), leaf(196, 176, 26, -60, "#B5C9A9"),
    circ(28, 160, 5, PALETTE.rose), circ(204, 158, 5, PALETTE.terracotta),
    line("M0 182 L220 182", "#9DB59A", 2, 0.6),
  ].join("");
}

function sariSariBody(): string {
  const edge = "#7A4B2A";
  const stripes = [PALETTE.rose, "#FFFDF8", PALETTE.mint, "#FFFDF8", PALETTE.butter, "#FFFDF8", PALETTE.rose, "#FFFDF8"];
  return [
    halo(120, 120, 120, 90, PALETTE.butter, 0.09),
    // roof
    wash("M10 40 L120 6 L230 40Z", "#B5876A", edge, 0.9),
    // sign
    wash("M50 42 L190 42 L190 64 L50 64Z", PALETTE.sky, "#6C97AA", 0.85),
    ...[0, 1, 2, 3, 4].map((i) => circ(70 + i * 25, 53, 5, [PALETTE.terracotta, PALETTE.gold, PALETTE.rose, PALETTE.sage, PALETTE.lilac][i], "#6C97AA", 0.9)),
    // awning
    ...stripes.map((c, i) => wash(`M${16 + i * 26} 66 L${42 + i * 26} 66 L${42 + i * 26} 84 Q${29 + i * 26} 96 ${16 + i * 26} 84Z`, c, "#C9A9A0", 0.9)),
    // store body
    wash("M22 86 L218 86 L218 196 L22 196Z", "#E9D3B0", edge, 0.9),
    // window grid with goods
    wash("M36 96 L204 96 L204 150 L36 150Z", "#F7EEDD", edge, 0.85),
    ...Array.from({ length: 6 }, (_, i) => line(`M${36 + i * 28} 96 L${36 + i * 28} 150`, edge, 1.2, 0.5)),
    line("M36 123 L204 123", edge, 1.2, 0.5),
    ...Array.from({ length: 12 }, (_, i) =>
      wash(
        `M${41 + (i % 6) * 28} ${(i < 6 ? 104 : 131)} l18 0 l0 14 l-18 0Z`,
        [PALETTE.rose, PALETTE.butter, PALETTE.sage, PALETTE.sky, PALETTE.terracotta, PALETTE.lilac][i % 6],
        "#9F8F7A",
        0.75,
        0.8,
      ),
    ),
    // counter with jars
    wash("M28 156 L212 156 L212 196 L28 196Z", "#C8956A", edge, 0.9),
    ...[0, 1, 2].map((i) => `<g transform="translate(${44 + i * 56} 128) scale(.42)">${candyJarBody()}</g>`),
  ].join("");
}

function capizShellBody(): string {
  return `${halo(30, 30, 28, 28, PALETTE.lilac, 0.09)}<defs><radialGradient id="cz" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F5ECE4"/><stop offset=".8" stop-color="#E6DDF0"/><stop offset="1" stop-color="#E9D8C8"/></radialGradient></defs>${wash("M30 6 Q54 10 54 32 Q54 54 30 54 Q6 54 6 32 Q6 10 30 6Z", "url(#cz)", "#CDBFAF", 0.95)}${[0, 1, 2, 3, 4].map((i) => line(`M30 52 Q${14 + i * 8} 30 ${12 + i * 9} 12`, "#D8CBBE", 0.8, 0.6)).join("")}`;
}


/* ---------- Pasko (Christmas) ---------- */

function starPoints(cx: number, cy: number, outer: number, inner: number, rot = -90): string {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rot + i * 36) * Math.PI) / 180;
    return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(" L");
}

/** Parol: the Filipino Christmas star lantern, with streamer tails. */
function parolBody(): string {
  const cx = 45;
  const cy = 46;
  const tails = [PALETTE.terracotta, PALETTE.gold, "#3F6B4A", PALETTE.gold, PALETTE.terracotta]
    .map((c, i) => {
      const x = cx - 14 + i * 7;
      return wash(`M${x} 72 Q${x - 4 + (i % 2) * 8} 96 ${x + (i - 2) * 3} 120 L${x + 3 + (i - 2) * 3} 120 Q${x + (i % 2) * 8} 96 ${x + 4} 72Z`, c, c, 0.8, 0.8);
    })
    .join("");
  return [
    halo(cx, cy, 44, 44, PALETTE.gold, 0.18),
    line(`M${cx} 0 L${cx} 8`, "#8B6A48", 1.4, 0.8),
    tails,
    wash(`M${starPoints(cx, cy, 42, 18)}Z`, "#C8453A", "#8E2B24", 0.92),
    wash(`M${starPoints(cx, cy, 30, 13)}Z`, PALETTE.butter, "#C9A24B", 0.9),
    wash(`M${starPoints(cx, cy, 16, 7)}Z`, "#3F6B4A", "#2D4F36", 0.9),
    circ(cx, cy, 5, "#FFF6D8", PALETTE.gold, 1),
    [0, 72, 144, 216, 288]
      .map((a) => {
        const r = ((a - 90) * Math.PI) / 180;
        return circ(cx + Math.cos(r) * 36, cy + Math.sin(r) * 36, 2.4, "#FFF6D8", PALETTE.gold, 1);
      })
      .join(""),
  ].join("");
}

function poinsettiaBody(): string {
  const bract = (a: number, len: number, fill: string, edge: string) =>
    `<g transform="translate(40 40) rotate(${a})">${wash(`M0 0 Q${len * 0.35} ${-len * 0.22} ${len} 0 Q${len * 0.35} ${len * 0.22} 0 0Z`, fill, edge, 0.9, 1)}${line(`M2 0 L${len * 0.8} 0`, edge, 0.7, 0.5)}</g>`;
  return [
    halo(40, 40, 38, 38, PALETTE.terracotta, 0.1),
    [20, 140, 260].map((a) => bract(a, 38, "#5E8C61", "#3F6B4A")).join(""),
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => bract(a, 34, "#C8453A", "#8E2B24")).join(""),
    [22, 67, 112, 157, 202, 247, 292, 337].map((a) => bract(a, 22, "#D9584B", "#8E2B24")).join(""),
    [0, 1, 2, 3, 4].map((i) => circ(40 + Math.cos(i * 1.26) * 4, 40 + Math.sin(i * 1.26) * 4, 2.4, PALETTE.butter, PALETTE.gold, 1)).join(""),
  ].join("");
}

function bellBody(): string {
  return [
    halo(32, 40, 30, 32, PALETTE.gold, 0.12),
    wash("M32 14 Q14 16 14 40 L10 56 L54 56 L50 40 Q50 16 32 14Z", "#D9B25A", "#9E7A2E", 0.92),
    line("M18 30 Q22 22 28 20", "#FFF6D8", 2, 0.6),
    circ(32, 60, 5, "#9E7A2E", "#7A5C20", 0.95),
    wash("M32 12 Q20 2 16 8 Q18 14 32 12Z", "#C8453A", "#8E2B24", 0.92),
    wash("M32 12 Q44 2 48 8 Q46 14 32 12Z", "#C8453A", "#8E2B24", 0.92),
    wash("M30 12 L26 24 L30 22 L32 13Z", "#C8453A", "#8E2B24", 0.9),
    wash("M34 12 L38 24 L34 22 L32 13Z", "#C8453A", "#8E2B24", 0.9),
    leaf(42, 14, 14, -20, "#5E8C61"),
  ].join("");
}

export const MOTIFS: Record<MotifId, MotifDef> = {
  bunting: { w: 400, h: 92, body: buntingBody() },
  sampaguita: { w: 60, h: 60, body: sampaguitaBody(), wobble: 2 },
  budGarland: { w: 320, h: 60, body: budGarlandBody(), wobble: 2 },
  leafSprig: { w: 140, h: 70, body: leafSprigBody() },
  rose: { w: 80, h: 80, body: `${leaf(14, 60, 26, -20)}${leaf(66, 62, 22, -160)}${roseAt(40, 40, 22)}` },
  roseCluster: { w: 220, h: 130, body: roseClusterBody() },
  iceCream: { w: 52, h: 100, body: iceCreamBody(), wobble: 2.5 },
  candyJar: { w: 70, h: 94, body: candyJarBody(), wobble: 2.5 },
  guitar: { w: 70, h: 176, body: guitarBody() },
  heart: { w: 40, h: 36, body: heartBody(), wobble: 1.5 },
  musicNote: { w: 36, h: 50, body: musicNoteBody(), wobble: 1.5 },
  sparkle: { w: 30, h: 30, body: sparkleBody(), wobble: 1 },
  church: { w: 320, h: 230, body: churchBody() },
  calesa: { w: 240, h: 150, body: calesaBody() },
  jeepney: { w: 290, h: 136, body: jeepneyBody() },
  sorbetesCart: { w: 220, h: 192, body: sorbetesCartBody() },
  abaniko: { w: 130, h: 84, body: abanikoBody() },
  palayok: { w: 100, h: 90, body: palayokBody() },
  bahayKubo: { w: 220, h: 190, body: bahayKuboBody() },
  sariSari: { w: 240, h: 200, body: sariSariBody() },
  capizShell: { w: 60, h: 60, body: capizShellBody(), wobble: 1.5 },
  parol: { w: 90, h: 122, body: parolBody(), wobble: 2 },
  poinsettia: { w: 80, h: 80, body: poinsettiaBody(), wobble: 2 },
  bell: { w: 64, h: 68, body: bellBody(), wobble: 1.5 },
};

export const MOTIF_IDS = Object.keys(MOTIFS) as MotifId[];

/** Full standalone SVG document for a motif (explicit width/height for canvas use). */
export function motifSvg(id: MotifId): string {
  const m = MOTIFS[id];
  const wobble = m.wobble ?? 3.5;
  const fid = `wc-${id}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${m.w * 2}" height="${m.h * 2}" viewBox="-4 -4 ${m.w + 8} ${m.h + 8}"><defs><filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="4" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -0.55 1.08" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter></defs><g filter="url(#${fid})">${m.body}</g></svg>`;
}

export function motifDataUrl(id: MotifId): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(motifSvg(id))}`;
}

export function motifAspect(id: MotifId): number {
  return MOTIFS[id].w / MOTIFS[id].h;
}
