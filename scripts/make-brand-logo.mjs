/**
 * Makes a transparent, trimmed WebP of the GetLaunch PH logo for the site.
 * The source PNG has a solid white background, which would show as a box on
 * the cream pages, so near-white pixels are keyed out with a soft edge.
 * Usage: node scripts/make-brand-logo.mjs "<path to getlaunchph-logo-light.png>"
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Pass the path to getlaunchph-logo-light.png");
const outDir = join(process.cwd(), "public", "assets", "brand");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
const b64 = readFileSync(src).toString("base64");
const result = await page.evaluate(async (data) => {
  const img = new Image();
  img.src = `data:image/png;base64,${data}`;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
  for (let i = 0; i < d.length; i += 4) {
    const white = Math.min(d[i], d[i + 1], d[i + 2]);
    // soft key: fully transparent above 246, fully opaque below 216
    const a = Math.max(0, Math.min(1, (246 - white) / 30));
    d[i + 3] = Math.round(a * 255);
    if (a > 0.05) {
      const p = i / 4;
      const x = p % c.width;
      const y = (p / c.width) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  ctx.putImageData(id, 0, 0);
  const pad = 4;
  const w = maxX - minX + 1 + pad * 2;
  const h = maxY - minY + 1 + pad * 2;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d").drawImage(c, minX - pad, minY - pad, w, h, 0, 0, w, h);
  return { url: out.toDataURL("image/webp", 0.92), w, h };
}, b64);
writeFileSync(join(outDir, "getlaunchph-logo.webp"), Buffer.from(result.url.split(",")[1], "base64"));
await browser.close();
process.stdout.write(`Wrote public/assets/brand/getlaunchph-logo.webp (${result.w}x${result.h})\n`);
