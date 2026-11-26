import type { Rect } from "@/lib/layouts";

const BACKDROPS: ReadonlyArray<[string, string]> = [
  ["#F6D6D9", "#FBEBDD"],
  ["#D8E6D4", "#F4EEDC"],
  ["#D9E7EF", "#F6E9DC"],
  ["#EFE1C2", "#F8EDE6"],
  ["#E5DAEE", "#F7ECE6"],
  ["#F3D9C7", "#FBF1E2"],
];

const FIGURES = ["#B98591", "#8EA68B", "#8AA9BA", "#C2A267", "#A592BC", "#C88A6E"];

/** Friendly illustrated stand-in used for template previews before photos exist. */
export function drawPlaceholder(ctx: CanvasRenderingContext2D, r: Rect, index: number): void {
  const [a, b] = BACKDROPS[index % BACKDROPS.length];
  ctx.save();
  const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);

  const s = Math.min(r.w, r.h);
  const people = r.w / r.h > 1.15 ? 2 : 1;
  for (let i = 0; i < people; i++) {
    const cx = r.x + (r.w * (i + 1)) / (people + 1) + (people > 1 ? (i === 0 ? s * 0.06 : -s * 0.06) : 0);
    const base = r.y + r.h;
    const headR = s * 0.13;
    const headY = base - s * 0.5 + (i % 2) * s * 0.04;
    ctx.fillStyle = FIGURES[(index + i) % FIGURES.length];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(cx, base + s * 0.02, s * 0.3, s * 0.32, 0, Math.PI, 0);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(cx, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    // little smile
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(1, s * 0.012);
    ctx.beginPath();
    ctx.arc(cx, headY + headR * 0.1, headR * 0.45, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}
