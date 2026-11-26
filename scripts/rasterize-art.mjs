/**
 * Rasterizes the watercolor SVG motifs (which use expensive SVG filters) to
 * transparent WebP for the website, plus the paper-grain tile. Browsers then
 * just decode an image instead of running turbulence filters on every paint.
 * The canvas compositor still uses the SVGs, so exports stay crisp.
 *
 * Run after changing motifs: npm run motifs && npm run art
 */
import { chromium } from "@playwright/test";
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "public", "assets");
const svgDir = join(root, "motifs");
const outDir = join(root, "motifs-raster");
mkdirSync(outDir, { recursive: true });

/** Raster width = SVG width × this (SVGs are authored at 2× their viewBox). */
const SCALE = 1;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<body></body>");

let count = 0;
for (const file of readdirSync(svgDir).filter((f) => f.endsWith(".svg"))) {
  const svg = readFileSync(join(svgDir, file), "utf8");
  const dataUrl = await page.evaluate(
    async ({ svg, scale }) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/webp", 0.9);
    },
    { svg, scale: SCALE },
  );
  writeFileSync(join(outDir, file.replace(/\.svg$/, ".webp")), Buffer.from(dataUrl.split(",")[1], "base64"));
  count++;
}

// Paper grain tile: soft warm speckle noise (replaces an inline SVG turbulence filter in CSS)
const grain = await page.evaluate(() => {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = 90;
    img.data[i + 1] = 61;
    img.data[i + 2] = 41;
    img.data[i + 3] = Math.round(rand() ** 3 * 22);
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/webp", 0.6);
});
writeFileSync(join(root, "paper-grain.webp"), Buffer.from(grain.split(",")[1], "base64"));

await browser.close();
process.stdout.write(`Rasterized ${count} motifs and the paper grain to ${root}\n`);
