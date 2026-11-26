import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Phone-sized tests. Run under the "mobile-chrome" (Pixel 7 + fake webcam) and
 * "mobile-safari" (iPhone 14, WebKit) projects. WebKit on desktop has no fake
 * camera, so camera-dependent tests are Chromium-only.
 *
 * Optional env:
 *  PHONE_URL   https URL the phone uses (e.g. https://192.168.1.23:3444), via `npm run phone`
 *  LAN_HTTP_URL plain-http LAN URL (e.g. http://192.168.1.23:3123) to verify the insecure-origin UX
 */

const PHONE_URL = process.env.PHONE_URL;
const LAN_HTTP_URL = process.env.LAN_HTTP_URL;

async function pickLayoutAndTemplate(page: Page, layout: RegExp, template: string) {
  await page.getByRole("radio", { name: layout }).click();
  await page.getByRole("button", { name: /Next →/ }).click();
  await page.getByRole("radio", { name: new RegExp(template) }).click();
  await page.getByRole("button", { name: /Open camera/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Snap away!" })).toBeVisible();
}

/** Asserts a real tap at the element's centre would hit it (not a sticky bar or overlay). */
async function expectTappable(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  expect(box, "element has a box").not.toBeNull();
  if (!box) return;
  const hit = await page.evaluate(
    ([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return el ? (el.closest("button,a,input,label")?.textContent ?? el.textContent ?? "").trim() : "";
    },
    [box.x + box.width / 2, box.y + box.height / 2] as const,
  );
  expect(hit).toContain((await target.innerText()).trim().split("\n")[0]);
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "page should not scroll sideways").toBeLessThanOrEqual(1);
}

test.describe("on a phone", () => {
  test("pages fit the screen without sideways scrolling", async ({ page }) => {
    for (const path of ["/", "/templates", "/how-it-works", "/faq", "/booth"]) {
      await page.goto(path);
      await noHorizontalScroll(page);
    }
  });

  test("camera flow works end-to-end with a phone-sized screen", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "fake webcam is Chromium-only");
    await page.goto("/booth");
    await pickLayoutAndTemplate(page, /4 cuts, portrait/, "Banderitas");

    const start = page.getByRole("button", { name: "Start" });
    await expect(start).toBeEnabled({ timeout: 15_000 });
    await expectTappable(page, start);
    await noHorizontalScroll(page);
    await start.tap();

    await expect(page.getByText(/Shot 2 of 4/)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 40_000 });

    const download = page.getByRole("button", { name: /Download PNG/ });
    await expectTappable(page, download);
    const [png] = await Promise.all([page.waitForEvent("download"), download.tap()]);
    const buf = readFileSync((await png.path()) ?? "");
    expect(buf.readUInt32BE(16)).toBe(600);
    expect(buf.readUInt32BE(20)).toBe(1800);
  });

  test("switching filters and retaking work by tapping", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "fake webcam is Chromium-only");
    await page.goto("/booth");
    await pickLayoutAndTemplate(page, /2 cuts, portrait/, "Sampaguita");
    await page.getByRole("radio", { name: "Rosy" }).tap();
    await expect(page.getByRole("radio", { name: "Rosy" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: "3s" }).tap();
    await page.getByRole("button", { name: "Start" }).tap();
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Retake photo 1" }).tap();
    await expect(page.getByText("Retaking shot 1 of 2")).toBeVisible();
    await page.getByRole("button", { name: "Retake photo 1" }).tap();
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 20_000 });
  });

  test("when the camera is unavailable there is no dead Start button, and upload works", async ({ page }) => {
    await page.addInitScript(() => {
      // Simulates an http:// page on a phone: browsers hide mediaDevices on insecure origins.
      Object.defineProperty(window, "isSecureContext", { value: false });
    });
    await page.goto("/booth");
    await pickLayoutAndTemplate(page, /2 cuts, portrait/, "Banderitas");

    const alert = page.getByRole("alert").filter({ hasText: "Camera needs a secure connection" });
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("https://");
    await expect(page.getByRole("button", { name: "Start" })).toHaveCount(0);

    const upload = alert.getByRole("button", { name: /Upload photos instead/ });
    await expectTappable(page, upload);

    const shot = await page.screenshot({ type: "png" });
    await page.locator('input[type="file"]').first().setInputFiles([
      { name: "1.png", mimeType: "image/png", buffer: shot },
      { name: "2.png", mimeType: "image/png", buffer: shot },
    ]);
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 20_000 });
    // The composed strip (canvas → blob image) renders in this engine, including a pixel filter
    await page.getByRole("radio", { name: "Vintage" }).tap();
    await expect(page.locator('img[alt="Your Banderitas photo strip"]')).toBeVisible({ timeout: 15_000 });
    const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download PNG/ }).tap()]);
    const buf = readFileSync((await png.path()) ?? "");
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 1800]);
  });

  test("the error message is fully visible (not clipped) on a phone", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, "isSecureContext", { value: false }));
    await page.goto("/booth");
    await pickLayoutAndTemplate(page, /4 cuts, portrait/, "Banderitas");
    const alert = page.getByRole("alert").filter({ hasText: "Camera needs a secure connection" });
    const clipped = await alert.evaluate((el) => el.scrollHeight > el.clientHeight + 1 || el.getBoundingClientRect().height > (el.parentElement?.getBoundingClientRect().height ?? 0) + 1);
    expect(clipped).toBe(false);
  });

  test("mobile menu links navigate", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).tap();
    await page.locator("#mobile-menu").getByRole("link", { name: "FAQ" }).tap();
    await expect(page).toHaveURL(/\/faq$/);
    await expect(page.locator("#mobile-menu")).toHaveCount(0);
  });
});

test.describe("over the real network (like your phone)", () => {
  test("https link gives a secure context and the camera starts", async ({ browser, browserName }) => {
    test.skip(!PHONE_URL, "set PHONE_URL to the https link from `npm run phone`");
    test.skip(browserName !== "chromium", "fake webcam is Chromium-only");
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true, permissions: ["camera"], viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${PHONE_URL}/booth`);
    expect(await page.evaluate(() => window.isSecureContext)).toBe(true);
    await pickLayoutAndTemplate(page, /2 cuts, portrait/, "Banderitas");
    await expect(page.getByRole("button", { name: "Start" })).toBeEnabled({ timeout: 15_000 });
    await page.getByRole("button", { name: "Start" }).tap();
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 30_000 });
    await ctx.close();
  });

  test("plain http LAN link explains the problem instead of failing silently", async ({ browser }) => {
    test.skip(!LAN_HTTP_URL, "set LAN_HTTP_URL to http://<your-ip>:<port>");
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${LAN_HTTP_URL}/booth`);
    expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
    await pickLayoutAndTemplate(page, /2 cuts, portrait/, "Banderitas");
    await expect(page.getByRole("alert").filter({ hasText: "Camera needs a secure connection" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Start" })).toHaveCount(0);
    await ctx.close();
  });
});
