/**
 * Saves the pre-rendered marketing strips to public/assets/showcase/*.webp.
 * Needs a running dev server: `npm run dev`, then `npm run showcase`.
 * Env: SHOWCASE_URL (default http://localhost:3000)
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const base = process.env.SHOWCASE_URL ?? "http://localhost:3000";
const outDir = join(process.cwd(), "public", "assets", "showcase");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/dev/showcase`, { waitUntil: "networkidle", timeout: 180_000 });
await page.waitForFunction(() => Array.isArray(window.__showcase), null, { timeout: 180_000 });
const items = await page.evaluate(() => window.__showcase ?? []);
for (const { name, dataUrl } of items) {
  writeFileSync(join(outDir, `${name}.webp`), Buffer.from(dataUrl.split(",")[1], "base64"));
}
await browser.close();
process.stdout.write(`Saved ${items.length} showcase strips to ${outDir}\n`);
