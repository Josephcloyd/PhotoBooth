import type { Rect } from "@/lib/layouts";
import type { Paint } from "./types";

/** Painters for the Bario Fiesta template family (paper-collage look). */

/** Narrowest gap between the canvas edge and a photo, so bands never cover faces. */
export function sideGap(p: Paint): number {
  return Math.min(...p.layout.slots.map((s) => Math.min(s.x, p.W - (s.x + s.w))));
}

/** A vertical band with sponge-print speckles (like stamped craft paper). */
export function speckledBand(p: Paint, r: Rect, color: string): void {
  const { ctx, rand, unit } = p;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  const dots = Math.round(((r.w * r.h) / 140) * Math.min(1, p.scale * 1.5));
  for (let i = 0; i < dots; i++) {
    const light = rand() > 0.55;
    ctx.fillStyle = light ? `rgba(255,255,255,${0.15 + rand() * 0.3})` : `rgba(90,30,20,${0.08 + rand() * 0.18})`;
    const s = unit * (0.002 + rand() * 0.005);
    ctx.beginPath();
    ctx.arc(r.x + rand() * r.w, r.y + rand() * r.h, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Strip of translucent washi tape, slightly rotated. */
export function washiTape(p: Paint, cx: number, cy: number, w: number, h: number, color = "rgba(150,172,190,0.72)", rotate = -2): void {
  const { ctx } = p;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.fillStyle = color;
  ctx.beginPath();
  // torn ends: small zig-zags
  const teeth = 6;
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  for (let i = 1; i <= teeth; i++) ctx.lineTo(w / 2 + (i % 2 ? h * 0.06 : 0), -h / 2 + (h * i) / teeth);
  ctx.lineTo(-w / 2, h / 2);
  for (let i = teeth - 1; i >= 0; i--) ctx.lineTo(-w / 2 - (i % 2 ? h * 0.06 : 0), -h / 2 + (h * i) / teeth);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.25);
  ctx.restore();
}

export function dashedFrame(p: Paint, inset: number, color: string): void {
  const { ctx, W, H, unit } = p;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, unit * 0.0035);
  ctx.setLineDash([unit * 0.016, unit * 0.011]);
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.restore();
}

/** Text reading top-to-bottom, e.g. the year along the right border. */
export function verticalText(p: Paint, text: string, cx: number, cy: number, size: number, color: string, family: string): void {
  const { ctx } = p;
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...text];
  const step = size * 1.05;
  chars.forEach((ch, i) => ctx.fillText(ch, cx, cy + (i - (chars.length - 1) / 2) * step));
  ctx.restore();
}
