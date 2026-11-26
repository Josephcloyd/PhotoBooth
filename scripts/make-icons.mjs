/**
 * Renders app/icon.svg to the PNG sizes needed for "Add to Home Screen" / PWA install.
 * Run once after changing the icon: node scripts/make-icons.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const svg = readFileSync(join(process.cwd(), "app", "icon.svg"), "utf8");
const outDir = join(process.cwd(), "public", "icons");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const size of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  // "maskable" safe zone: icon drawn at 80% on the cream background
  await page.setContent(
    `<body style="margin:0;background:#FBF6EE;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px">${svg.replace("<svg ", `<svg width="${Math.round(size * 0.8)}" height="${Math.round(size * 0.8)}" `)}</body>`,
  );
  await page.screenshot({ path: join(outDir, `icon-${size}.png`), omitBackground: false });
  await page.close();
}
await browser.close();
process.stdout.write(`Wrote icons to ${outDir}\n`);
