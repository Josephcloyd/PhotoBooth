/**
 * Dev QA: screenshots the event setup page, an event-mode review with a sticker,
 * and the home filter slider. Usage: node scripts/qa-enhancements.mjs <outDir> [baseUrl]
 */
import { chromium, devices } from "@playwright/test";

const out = process.argv[2] ?? "test-results/qa";
const base = process.argv[3] ?? "http://localhost:3123";
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });

const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["camera"] });
let page = await desk.newPage();
await page.goto(`${base}/event`);
await page.getByLabel(/Event name/).fill("Maria's 18th Birthday");
await page.getByLabel("Hashtag").fill("MariaAt18");
await page.getByLabel(/Top line/).fill("BY: GETLAUNCH.PH");
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/q-event-setup.png`, fullPage: true });

await page.goto(`${base}/booth?event=1&name=Bario%20Fiesta%203-2&tag=BarioFiesta&credit=BY%3A%20GETLAUNCH.PH&idle=120`);
await page.getByRole("radio", { name: /4 cuts, portrait/ }).click();
await page.getByRole("button", { name: /Next →/ }).click();
await page.getByRole("radio", { name: /Bario Fiesta/ }).click();
await page.getByRole("button", { name: /Open camera/ }).click();
await page.getByRole("button", { name: "Start" }).waitFor();
await page.waitForTimeout(1500);
await page.getByRole("button", { name: "Start" }).click();
await page.getByRole("heading", { name: "Your strip is ready" }).waitFor({ timeout: 60_000 });
await page.getByRole("radio", { name: "Forest" }).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: `${out}/q-event-review.png`, fullPage: true });
await desk.close();

const phone = await browser.newContext({ ...devices["Pixel 7"], permissions: ["camera"] });
page = await phone.newPage();
await page.goto(`${base}/`);
const slider = page.getByRole("slider");
await slider.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/q-home-slider-phone.png` });
await page.goto(`${base}/booth`);
await page.getByRole("button", { name: "Taglish" }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/q-booth-taglish-phone.png` });
await phone.close();
await browser.close();
process.stdout.write("done\n");
