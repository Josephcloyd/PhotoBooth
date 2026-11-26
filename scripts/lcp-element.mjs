/** Prints the Largest Contentful Paint element(s) for a page on an emulated phone. Usage: node scripts/lcp-element.mjs / */
import { chromium, devices } from "@playwright/test";

const path = process.argv[2] ?? "/";
const base = process.env.LH_BASE ?? "http://localhost:3123";
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();
await page.addInitScript(() => {
  const w = window;
  w.__lcp = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      const el = e.element;
      w.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: el?.tagName, cls: String(el?.className ?? "").slice(0, 80), text: (el?.textContent ?? "").trim().slice(0, 60), url: e.url?.slice(-70) });
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
});
await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
console.log(await page.evaluate(() => window.__lcp));
await browser.close();
