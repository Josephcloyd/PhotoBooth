/**
 * Dev QA helper: screenshots every template row of /dev/matrix.
 * Usage: start `npx next dev -p 3124`, then `node scripts/qa-matrix.mjs <outDir>`.
 */
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? "test-results/matrix";
const base = process.env.QA_URL ?? "http://localhost:3124";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });

for (let attempt = 0; attempt < 40; attempt++) {
  try {
    await page.goto(`${base}/dev/matrix`, { waitUntil: "networkidle", timeout: 120_000 });
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 2000));
  }
}
await page.waitForFunction(() => document.querySelectorAll("section img").length >= 6 * document.querySelectorAll("section").length, null, { timeout: 120_000 });
await page.waitForTimeout(1000);
const sections = await page.$$("section");
for (let i = 0; i < sections.length; i++) await sections[i].screenshot({ path: `${out}/mx${i}.png` });
await browser.close();
process.stdout.write(`Saved ${sections.length} rows to ${out}\n`);
