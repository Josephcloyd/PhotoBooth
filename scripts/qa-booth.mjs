/**
 * Dev QA helper: walks the booth with Chromium's fake webcam and screenshots
 * the camera and review steps at desktop and phone sizes.
 * Usage: node scripts/qa-booth.mjs <outDir>   (QA_URL defaults to http://localhost:3001)
 */
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? "test-results/qa";
const base = process.env.QA_URL ?? "http://localhost:3001";
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });

for (const [w, h, tag] of [[1440, 900, "d"], [390, 844, "m"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, permissions: ["camera"] });
  const page = await ctx.newPage();
  await page.goto(`${base}/booth`);
  await page.getByRole("radio", { name: /4 cuts, portrait/ }).click();
  await page.getByRole("button", { name: /Next →/ }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${tag}-template.png`, fullPage: true });
  await page.getByRole("radio", { name: /Harana/ }).click();
  await page.getByRole("button", { name: /Open camera/ }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${tag}-camera.png`, fullPage: true });
  await page.getByRole("button", { name: "Start" }).click();
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/${tag}-countdown.png` });
  await page.getByRole("heading", { name: "Your strip is ready" }).waitFor({ timeout: 40_000 });
  await page.getByLabel(/Caption/).fill("Maria & Jose");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${tag}-review.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
process.stdout.write("done\n");
