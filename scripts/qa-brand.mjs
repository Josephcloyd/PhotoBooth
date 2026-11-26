/** Dev QA: screenshots the loading screen, the phone header and the footer. Usage: node scripts/qa-brand.mjs <outDir> [baseUrl] */
import { chromium, devices } from "@playwright/test";

const out = process.argv[2] ?? "test-results/qa";
const base = process.argv[3] ?? "http://localhost:3123";
const browser = await chromium.launch();

for (const [ctxOpts, tag] of [[{ viewport: { width: 1440, height: 900 } }, "d"], [devices["Pixel 7"], "m"]]) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  // Hold the page's own scripts briefly so the loading screen can be captured
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  await page.goto(base, { waitUntil: "commit" });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${out}/b-${tag}-splash.png` });
  await page.unroute("**/_next/static/chunks/*.js");
  await page.locator(".splash").waitFor({ state: "hidden", timeout: 10_000 });
  await page.screenshot({ path: `${out}/b-${tag}-header.png` });
  await page.locator("footer").last().scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator("footer").last().screenshot({ path: `${out}/b-${tag}-footer.png` });
  await ctx.close();
}
await browser.close();
process.stdout.write("done\n");
