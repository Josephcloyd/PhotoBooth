import type { Rect } from "@/lib/layouts";
import type { MotifId } from "./motifs";
import type { Paint } from "./types";

/**
 * Procedural painters shared by templates. They read the layout from `Paint`
 * so a single template adapts to strips, 4x6 sheets, portrait and landscape.
 */

export function roundRectPath(ctx: CanvasRenderingContext2D, r: Rect, radius: number): void {
  const rad = Math.max(0, Math.min(radius, r.w / 2, r.h / 2));
  ctx.beginPath();
  ctx.moveTo(r.x + rad, r.y);
  ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, rad);
  ctx.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, rad);
  ctx.arcTo(r.x, r.y + r.h, r.x, r.y, rad);
  ctx.arcTo(r.x, r.y, r.x + r.w, r.y, rad);
  ctx.closePath();
}

const inflate = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 });

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Warm watercolor paper: soft pigment blooms plus fine speckle. */
export function paperTexture(p: Paint, tint = "rgba(201,162,75,0.07)", speckle = 0.05): void {
  const { ctx, W, H, rand, unit } = p;
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = unit * (0.15 + rand() * 0.35);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, tint);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Grain is sub-pixel at thumbnail sizes, so draw fewer specks there.
  const dots = Math.round(((W * H) / 700) * Math.min(1, p.scale * 1.5));
  for (let i = 0; i < dots; i++) {
    ctx.fillStyle = rand() > 0.5 ? `rgba(90,60,40,${speckle * rand()})` : `rgba(255,255,255,${speckle * 2 * rand()})`;
    ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 1.5, 1 + rand() * 1.5);
  }
  ctx.restore();
}

/** Watercolor-ish fill: a few offset translucent passes give soft uneven edges. */
function washPolygon(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<[number, number]>, color: string, rand: () => number) {
  ctx.save();
  ctx.fillStyle = color;
  for (let pass = 0; pass < 3; pass++) {
    ctx.globalAlpha = pass === 0 ? 0.55 : 0.22;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = x + (rand() - 0.5) * 3;
      const jy = y + (rand() - 0.5) * 3;
      if (i === 0) ctx.moveTo(jx, jy);
      else ctx.lineTo(jx, jy);
    });
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A sagging string of banderitas flags across the full width. */
export function buntingRow(
  p: Paint,
  opts: { y: number; sag: number; flagW: number; colors: readonly string[]; flagH?: number; string?: string },
): void {
  const { ctx, W, rand } = p;
  const flagH = opts.flagH ?? opts.flagW * 1.15;
  const yAt = (x: number) => opts.y + opts.sag * 4 * (x / W) * (1 - x / W);
  ctx.save();
  ctx.strokeStyle = opts.string ?? "rgba(139,106,72,0.7)";
  ctx.lineWidth = Math.max(1.5, p.unit * 0.003);
  ctx.beginPath();
  ctx.moveTo(-10, yAt(0) - 4);
  ctx.quadraticCurveTo(W / 2, opts.y + opts.sag * 2, W + 10, yAt(W) - 4);
  ctx.stroke();
  ctx.restore();

  const count = Math.max(4, Math.round(W / (opts.flagW * 1.35)));
  const step = W / count;
  for (let i = 0; i < count; i++) {
    const cx = step * (i + 0.5);
    const top = yAt(cx);
    const half = opts.flagW / 2;
    washPolygon(
      ctx,
      [
        [cx - half, yAt(cx - half)],
        [cx + half, yAt(cx + half)],
        [cx + 2, top + flagH],
      ],
      opts.colors[i % opts.colors.length],
      rand,
    );
    // tiny highlight stitch
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = Math.max(1, p.unit * 0.0016);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx - half * 0.7, top + flagH * 0.12);
    ctx.lineTo(cx + half * 0.7, top + flagH * 0.12);
    ctx.stroke();
    ctx.restore();
  }
}

/** Soft confetti in the margins (drawn under photos). */
export function confetti(p: Paint, colors: readonly string[], count: number, maxSize = 0.014): void {
  const { ctx, W, H, rand, unit } = p;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const s = unit * (maxSize * 0.4 + rand() * maxSize * 0.6);
    ctx.globalAlpha = 0.35 + rand() * 0.35;
    ctx.fillStyle = colors[i % colors.length];
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-s / 2, -s / 4, s, s / 2);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

/** Diagonal candy stripes. */
export function stripes(p: Paint, colors: readonly string[], width: number, angleDeg = -30, alpha = 1): void {
  const { ctx, W, H } = p;
  const diag = Math.hypot(W, H);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(W / 2, H / 2);
  ctx.rotate((angleDeg * Math.PI) / 180);
  const n = Math.ceil(diag / width) + 2;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-diag / 2 + i * width, -diag / 2, width + 1, diag);
  }
  ctx.restore();
}

export function linearBackground(p: Paint, stops: ReadonlyArray<[number, string]>, vertical = true): void {
  const { ctx, W, H } = p;
  const g = vertical ? ctx.createLinearGradient(0, 0, 0, H) : ctx.createLinearGradient(0, 0, W, H);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Scalloped lace edging along all four sides (Maria Clara / Filipiniana). */
export function laceBorder(p: Paint, opts: { inset: number; color: string; accent: string }): void {
  const { ctx, W, H, unit } = p;
  const r = unit * 0.022;
  const i0 = opts.inset;
  ctx.save();
  ctx.fillStyle = opts.color;
  ctx.strokeStyle = opts.accent;
  const edge = (x0: number, y0: number, x1: number, y1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(2, Math.round(len / (r * 2)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = Math.max(1, unit * 0.0015);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
  edge(i0, i0, W - i0, i0);
  edge(i0, H - i0, W - i0, H - i0);
  edge(i0, i0, i0, H - i0);
  edge(W - i0, i0, W - i0, H - i0);
  // inner dotted thread
  ctx.globalAlpha = 0.7;
  ctx.setLineDash([unit * 0.004, unit * 0.008]);
  ctx.lineWidth = Math.max(1, unit * 0.002);
  ctx.strokeRect(i0 + r * 1.9, i0 + r * 1.9, W - 2 * (i0 + r * 1.9), H - 2 * (i0 + r * 1.9));
  ctx.restore();
}

export function thinBorder(p: Paint, inset: number, color: string, width: number, double = false): void {
  const { ctx, W, H } = p;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  if (double) {
    const i2 = inset + width * 3;
    ctx.lineWidth = width / 2;
    ctx.strokeRect(i2, i2, W - i2 * 2, H - i2 * 2);
  }
  ctx.restore();
}

/** Warm narra wood with flowing grain. */
export function woodGrain(p: Paint, base: string, dark: string, light: string): void {
  const { ctx, W, H, rand, unit } = p;
  ctx.save();
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  const lines = Math.round(H / (unit * 0.012));
  for (let i = 0; i < lines; i++) {
    const y0 = (i / lines) * H;
    ctx.strokeStyle = rand() > 0.5 ? dark : light;
    ctx.globalAlpha = 0.12 + rand() * 0.18;
    ctx.lineWidth = 1 + rand() * unit * 0.004;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    const amp = unit * (0.004 + rand() * 0.012);
    const freq = 2 + rand() * 4;
    for (let x = 0; x <= W; x += W / 40) {
      ctx.lineTo(x, y0 + Math.sin((x / W) * Math.PI * freq + i) * amp);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Capiz window lattice + pearly sheen, painted over a photo. */
export function capizPanes(p: Paint, rect: Rect, wood: string): void {
  const { ctx, unit } = p;
  const cols = Math.max(2, Math.round(rect.w / (unit * 0.2)));
  const rows = Math.max(2, Math.round(rect.h / (unit * 0.2)));
  ctx.save();
  // pearly sheen
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  g.addColorStop(0, "rgba(255,255,255,0.22)");
  g.addColorStop(0.45, "rgba(232,222,245,0.08)");
  g.addColorStop(1, "rgba(255,236,220,0.2)");
  ctx.fillStyle = g;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // subtle per-pane shimmer
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const px = rect.x + (c * rect.w) / cols;
      const py = rect.y + (r * rect.h) / rows;
      const rg = ctx.createRadialGradient(px + rect.w / cols / 3, py + rect.h / rows / 3, 0, px, py, rect.w / cols);
      rg.addColorStop(0, "rgba(255,255,255,0.16)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(px, py, rect.w / cols, rect.h / rows);
    }
  }
  // lattice
  ctx.strokeStyle = wood;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = Math.max(2, unit * 0.005);
  ctx.beginPath();
  for (let c = 1; c < cols; c++) {
    const x = rect.x + (c * rect.w) / cols;
    ctx.moveTo(x, rect.y);
    ctx.lineTo(x, rect.y + rect.h);
  }
  for (let r = 1; r < rows; r++) {
    const y = rect.y + (r * rect.h) / rows;
    ctx.moveTo(rect.x, y);
    ctx.lineTo(rect.x + rect.w, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** Film-strip edges with sprocket holes along the long sides. */
export function filmEdges(p: Paint, color = "#2E2420", hole = "#EFE3CC"): void {
  const { ctx, W, H, unit, layout } = p;
  const vertical = layout.orientation === "portrait";
  const band = unit * 0.05;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.92;
  if (vertical) {
    ctx.fillRect(0, 0, band, H);
    ctx.fillRect(W - band, 0, band, H);
  } else {
    ctx.fillRect(0, 0, W, band);
    ctx.fillRect(0, H - band, W, band);
  }
  ctx.fillStyle = hole;
  ctx.globalAlpha = 0.85;
  const hw = band * 0.42;
  const hh = band * 0.3;
  const gap = band * 0.9;
  const len = vertical ? H : W;
  for (let t = gap / 2; t < len; t += gap) {
    if (vertical) {
      roundRectPath(ctx, { x: (band - hw) / 2, y: t, w: hw, h: hh }, hh * 0.3);
      ctx.fill();
      roundRectPath(ctx, { x: W - band + (band - hw) / 2, y: t, w: hw, h: hh }, hh * 0.3);
      ctx.fill();
    } else {
      roundRectPath(ctx, { x: t, y: (band - hw) / 2, w: hh, h: hw }, hh * 0.3);
      ctx.fill();
      roundRectPath(ctx, { x: t, y: H - band + (band - hw) / 2, w: hh, h: hw }, hh * 0.3);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Aged sepia stains and burnt edges. */
export function agedPaper(p: Paint): void {
  const { ctx, W, H, rand, unit } = p;
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = unit * (0.08 + rand() * 0.2);
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
    g.addColorStop(0, "rgba(160,110,60,0.05)");
    g.addColorStop(0.9, "rgba(140,90,45,0.12)");
    g.addColorStop(1, "rgba(140,90,45,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(110,70,35,0.35)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Scalloped, striped store awning across the top of the header. */
export function awning(p: Paint, height: number, colors: readonly string[]): void {
  const { ctx, W, unit } = p;
  const n = Math.max(5, Math.round(W / (unit * 0.11)));
  const sw = W / n;
  ctx.save();
  ctx.shadowColor = "rgba(59,35,64,0.18)";
  ctx.shadowBlur = unit * 0.015;
  ctx.shadowOffsetY = unit * 0.006;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(i * sw, 0);
    ctx.lineTo((i + 1) * sw, 0);
    ctx.lineTo((i + 1) * sw, height);
    ctx.quadraticCurveTo((i + 0.5) * sw, height + sw * 0.6, i * sw, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = "rgba(122,75,42,0.85)";
  ctx.fillRect(0, 0, W, Math.max(4, unit * 0.012));
  ctx.restore();
}

/** Jeepney-art racing stripes with a chrome bar. */
export function jeepneyBands(p: Paint, y: number, colors: readonly string[], bandH: number): void {
  const { ctx, W, unit } = p;
  ctx.save();
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.92;
    ctx.fillRect(0, y + i * bandH * 1.25, W, bandH);
  });
  const chromeY = y + colors.length * bandH * 1.25;
  const g = ctx.createLinearGradient(0, chromeY, 0, chromeY + bandH * 1.4);
  g.addColorStop(0, "#F7F8FA");
  g.addColorStop(0.45, "#AEB4BB");
  g.addColorStop(0.55, "#E5E8EC");
  g.addColorStop(1, "#8C939B");
  ctx.globalAlpha = 1;
  ctx.fillStyle = g;
  ctx.fillRect(0, chromeY, W, bandH * 1.4);
  // rivets
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let x = unit * 0.03; x < W; x += unit * 0.06) {
    ctx.beginPath();
    ctx.arc(x, chromeY + bandH * 0.7, Math.max(1.5, unit * 0.003), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Scatters a motif in the margins, avoiding photo slots so decorations never
 * cover faces. Falls back gracefully when a layout has little free space.
 */
export function scatter(
  p: Paint,
  motifs: readonly MotifId[],
  opts: { count: number; size: number; opacity?: number; avoidPad?: number },
): void {
  const { W, H, unit, rand, layout } = p;
  const pad = unit * (opts.avoidPad ?? 0.01);
  const blocked = layout.slots.map((s) => inflate(s, pad));
  const placed: Rect[] = [];
  let attempts = 0;
  while (placed.length < opts.count && attempts < opts.count * 40) {
    attempts++;
    const w = unit * opts.size * (0.7 + rand() * 0.6);
    const x = rand() * W;
    const y = rand() * H;
    const box: Rect = { x: x - w / 2, y: y - w / 2, w, h: w };
    if (box.x < 0 || box.y < 0 || box.x + w > W || box.y + w > H) continue;
    if (blocked.some((b) => overlaps(b, box)) || placed.some((b) => overlaps(b, box))) continue;
    placed.push(box);
    p.motif(motifs[placed.length % motifs.length], x, y, w, {
      rotate: (rand() - 0.5) * 40,
      opacity: opts.opacity ?? 0.9,
    });
  }
}

/** Sampaguita buds framing a slot's corners (drawn over the photo edge). */
export function jasmineCorners(p: Paint, rect: Rect, index: number): void {
  const s = p.unit * 0.075;
  const corners: Array<[number, number, number]> = [
    [rect.x + s * 0.15, rect.y + s * 0.15, -20],
    [rect.x + rect.w - s * 0.15, rect.y + rect.h - s * 0.15, 160],
  ];
  const [a, b] = index % 2 === 0 ? corners : [
    [rect.x + rect.w - s * 0.15, rect.y + s * 0.15, 20] as [number, number, number],
    [rect.x + s * 0.15, rect.y + rect.h - s * 0.15, 200] as [number, number, number],
  ];
  for (const [x, y, rot] of [a, b]) {
    p.motif("leafSprig", x, y, s * 1.6, { rotate: rot, opacity: 0.9 });
    p.motif("sampaguita", x, y, s * 0.75, { opacity: 1 });
    p.motif("sampaguita", x + s * 0.45 * Math.cos((rot * Math.PI) / 180), y + s * 0.45 * Math.sin((rot * Math.PI) / 180), s * 0.5);
  }
}

/** A string of small parol lanterns across the header, like a street at Christmas. */
export function parolRow(p: Paint): void {
  const { ctx, W, unit, layout } = p;
  const zoneH = layout.header.h;
  const y0 = zoneH * 0.1;
  const sag = zoneH * 0.18;
  const yAt = (x: number) => y0 + sag * 4 * (x / W) * (1 - x / W);
  ctx.save();
  ctx.strokeStyle = "rgba(91,58,36,0.7)";
  ctx.lineWidth = Math.max(1.5, unit * 0.003);
  ctx.beginPath();
  ctx.moveTo(0, yAt(0));
  ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W, yAt(W));
  ctx.stroke();
  ctx.restore();
  const count = Math.max(3, Math.round(W / (unit * 0.2)));
  const lanternW = Math.min(unit * 0.09, zoneH * 0.42);
  for (let i = 0; i < count; i++) {
    const x = (W / count) * (i + 0.5);
    const drop = zoneH * (i % 2 === 0 ? 0.08 : 0.16);
    const top = yAt(x);
    ctx.save();
    ctx.strokeStyle = "rgba(91,58,36,0.6)";
    ctx.lineWidth = Math.max(1, unit * 0.002);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, top + drop);
    ctx.stroke();
    ctx.restore();
    const h = lanternW * (122 / 90);
    p.motif("parol", x, top + drop + h / 2, lanternW);
  }
}

/** Tiny five-point stars scattered in the margins. */
export function starConfetti(p: Paint, colors: readonly string[], count: number): void {
  const { ctx, W, H, rand, unit } = p;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const r = unit * (0.006 + rand() * 0.008);
    ctx.globalAlpha = 0.35 + rand() * 0.4;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
