/** Dev QA: screenshot the camera step as a phone on plain http sees it. Usage: node scripts/qa-phone-error.mjs <out.png> [url] */
import { chromium, devices } from "@playwright/test";

const out = process.argv[2] ?? "test-results/phone-error.png";
const url = process.argv[3] ?? "http://192.168.254.100:3123";
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();
await page.goto(`${url}/booth`);
await page.getByRole("radio", { name: /4 cuts, portrait/ }).click();
await page.getByRole("button", { name: /Next →/ }).click();
await page.getByRole("radio", { name: /Banderitas/ }).click();
await page.getByRole("button", { name: /Open camera/ }).click();
await page.getByRole("alert").first().waitFor();
await page.waitForTimeout(800);
await page.screenshot({ path: out });
await browser.close();
