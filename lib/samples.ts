/**
 * Original illustrated "sample photos" (friends at a fiesta) used for the
 * template showcase and filter demo. Exported to /public/assets/samples.
 */

interface Person {
  x: number;
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  tilt: number;
  extra: "flower" | "hat" | "glasses" | "none";
  long: boolean;
}

interface Scene {
  sky: [string, string];
  people: Person[];
  bunting: string[];
}

const SCENES: Scene[] = [
  {
    sky: ["#F7C9A9", "#FBEBD8"],
    bunting: ["#C8553D", "#E8A0A8", "#9DB59A", "#C9A24B", "#9CC3D5"],
    people: [
      { x: 215, skin: "#D9A07E", hair: "#2B1D1A", shirt: "#F3EBDD", accent: "#C9A24B", tilt: -6, extra: "none", long: false },
      { x: 390, skin: "#C98E6B", hair: "#3A2620", shirt: "#E8A0A8", accent: "#FFFDF8", tilt: 7, extra: "flower", long: true },
    ],
  },
  {
    sky: ["#BFD9E2", "#F6ECDD"],
    bunting: ["#E8A0A8", "#C9A24B", "#9CC3D5", "#B9A3D0", "#9DB59A"],
    people: [
      { x: 300, skin: "#D6A383", hair: "#231816", shirt: "#C8553D", accent: "#F3D98B", tilt: 4, extra: "hat", long: true },
    ],
  },
  {
    sky: ["#D7E4C8", "#FBF0DE"],
    bunting: ["#9DB59A", "#C8553D", "#F3D98B", "#E8A0A8", "#9CC3D5"],
    people: [
      { x: 180, skin: "#C48A66", hair: "#2B1D1A", shirt: "#9CC3D5", accent: "#FFFDF8", tilt: -8, extra: "glasses", long: false },
      { x: 300, skin: "#E0AE8C", hair: "#47302A", shirt: "#F3D98B", accent: "#C8553D", tilt: 2, extra: "flower", long: true },
      { x: 420, skin: "#B97E5C", hair: "#1F1513", shirt: "#B9A3D0", accent: "#FFFDF8", tilt: 8, extra: "none", long: false },
    ],
  },
  {
    sky: ["#F2C6CC", "#FBEDE4"],
    bunting: ["#C9A24B", "#E8A0A8", "#FFFDF8", "#C8553D", "#B9A3D0"],
    people: [
      { x: 230, skin: "#D9A07E", hair: "#2B1D1A", shirt: "#FFFDF8", accent: "#C9A24B", tilt: 8, extra: "none", long: false },
      { x: 370, skin: "#CF9473", hair: "#2E1F1B", shirt: "#F6DADD", accent: "#E8A0A8", tilt: -8, extra: "flower", long: true },
    ],
  },
];

function person(p: Person, scale: number): string {
  const s = scale;
  const hairBack = p.long
    ? `<path d="M${-58 * s} ${-20 * s} Q${-70 * s} ${70 * s} ${-40 * s} ${110 * s} L${40 * s} ${110 * s} Q${70 * s} ${70 * s} ${58 * s} ${-20 * s}Z" fill="${p.hair}"/>`
    : "";
  const extra =
    p.extra === "flower"
      ? `<g transform="translate(${36 * s} ${-52 * s})">${[0, 72, 144, 216, 288]
          .map((a) => `<ellipse cx="${Math.cos((a * Math.PI) / 180) * 9 * s}" cy="${Math.sin((a * Math.PI) / 180) * 9 * s}" rx="${9 * s}" ry="${6 * s}" transform="rotate(${a})" fill="#FFFDF8"/>`)
          .join("")}<circle r="${4 * s}" fill="#E6D27E"/></g>`
      : p.extra === "hat"
        ? `<path d="M${-30 * s} ${-60 * s} L0 ${-125 * s} L${30 * s} ${-60 * s}Z" fill="${p.accent}"/><path d="M${-30 * s} ${-60 * s} L${30 * s} ${-60 * s}" stroke="#C8553D" stroke-width="${6 * s}"/><circle cy="${-127 * s}" r="${8 * s}" fill="#C8553D"/><path d="M${-14 * s} ${-90 * s} L${14 * s} ${-96 * s} M${-20 * s} ${-74 * s} L${22 * s} ${-80 * s}" stroke="#C8553D" stroke-width="${4 * s}" opacity=".7"/>`
        : p.extra === "glasses"
          ? `<g fill="#3B2340" opacity=".9"><rect x="${-34 * s}" y="${-14 * s}" width="${28 * s}" height="${18 * s}" rx="${7 * s}"/><rect x="${6 * s}" y="${-14 * s}" width="${28 * s}" height="${18 * s}" rx="${7 * s}"/><rect x="${-6 * s}" y="${-10 * s}" width="${12 * s}" height="${3 * s}"/></g>`
          : "";
  const eyes =
    p.extra === "glasses"
      ? ""
      : `<path d="M${-22 * s} ${-4 * s} q${6 * s} ${-6 * s} ${12 * s} 0 M${10 * s} ${-4 * s} q${6 * s} ${-6 * s} ${12 * s} 0" stroke="#3B2340" stroke-width="${3.4 * s}" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${p.x} ${400 - 150 * s}) rotate(${p.tilt})">
    ${hairBack}
    <path d="M${-95 * s} ${200 * s} Q${-90 * s} ${80 * s} 0 ${70 * s} Q${90 * s} ${80 * s} ${95 * s} ${200 * s}Z" fill="${p.shirt}"/>
    <path d="M${-20 * s} ${74 * s} L0 ${110 * s} L${20 * s} ${74 * s}" stroke="${p.accent}" stroke-width="${5 * s}" fill="none"/>
    <rect x="${-14 * s}" y="${36 * s}" width="${28 * s}" height="${40 * s}" fill="${p.skin}"/>
    <ellipse cx="0" cy="0" rx="${48 * s}" ry="${56 * s}" fill="${p.skin}"/>
    <path d="M${-50 * s} ${-6 * s} Q${-54 * s} ${-64 * s} 0 ${-64 * s} Q${54 * s} ${-64 * s} ${50 * s} ${-6 * s} Q${30 * s} ${-36 * s} ${-6 * s} ${-34 * s} Q${-34 * s} ${-30 * s} ${-50 * s} ${-6 * s}Z" fill="${p.hair}"/>
    ${eyes}
    <path d="M${-18 * s} ${20 * s} Q0 ${40 * s} ${18 * s} ${20 * s}" fill="#9E3E3E" />
    <ellipse cx="${-28 * s}" cy="${14 * s}" rx="${9 * s}" ry="${5 * s}" fill="#E8A0A8" opacity=".55"/>
    <ellipse cx="${28 * s}" cy="${14 * s}" rx="${9 * s}" ry="${5 * s}" fill="#E8A0A8" opacity=".55"/>
    ${extra}
  </g>`;
}

export function sampleSceneSvg(index: number): string {
  const sc = SCENES[index % SCENES.length];
  const scale = sc.people.length === 1 ? 1.25 : sc.people.length === 3 ? 0.85 : 1;
  const flags = Array.from({ length: 11 }, (_, i) => {
    const x = i * 60 + 10;
    const y = 30 + Math.sin((i / 10) * Math.PI) * 22;
    return `<path d="M${x - 20} ${y - 6} L${x + 20} ${y - 4} L${x + 1} ${y + 34}Z" fill="${sc.bunting[i % sc.bunting.length]}" opacity=".85"/>`;
  }).join("");
  const bokeh = Array.from({ length: 14 }, (_, i) => {
    const x = (i * 97) % 600;
    const y = 70 + ((i * 53) % 170);
    const r = 8 + ((i * 7) % 18);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" opacity="${0.12 + (i % 4) * 0.06}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 600 400">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky[0]}"/><stop offset="1" stop-color="${sc.sky[1]}"/></linearGradient>
  <radialGradient id="sun" cx=".8" cy=".1" r=".7"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient></defs>
  <rect width="600" height="400" fill="url(#bg)"/><rect width="600" height="400" fill="url(#sun)"/>
  <path d="M0 300 Q150 270 300 290 T600 280 L600 400 L0 400Z" fill="#E9D3B0" opacity=".6"/>
  ${bokeh}
  <path d="M-10 26 Q300 70 610 26" stroke="#8B6A48" stroke-width="2" fill="none" opacity=".6"/>
  ${flags}
  ${sc.people.map((p) => person(p, scale)).join("")}
</svg>`;
}

export const SAMPLE_COUNT = SCENES.length;
