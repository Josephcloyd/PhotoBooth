import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** Tests for the enhancement round tracked in TASKS.md. */

async function blockCamera(page: Page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
}

async function samplePng(page: Page): Promise<Buffer> {
  const scratch = await page.context().newPage();
  await scratch.setContent("<body style='margin:0;background:linear-gradient(135deg,#E8A0A8,#9DB59A);width:800px;height:600px'></body>");
  const png = await scratch.screenshot({ type: "png" });
  await scratch.close();
  return png;
}

async function uploadPhotos(page: Page, count: number) {
  const png = await samplePng(page);
  await page.locator('input[type="file"]').first().setInputFiles(
    Array.from({ length: count }, (_, i) => ({ name: `p${i}.png`, mimeType: "image/png", buffer: png })),
  );
}

async function toCamera(page: Page, layout: RegExp, template: string) {
  await page.getByRole("radio", { name: layout }).click();
  await page.getByRole("button", { name: /Next →/ }).click();
  await page.getByRole("radio", { name: new RegExp(template) }).click();
  await page.getByRole("button", { name: /Open camera/ }).click();
}

test.describe("1.1 session is kept on reload", () => {
  test("photos come back after a refresh when the guest chooses Continue", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth");
    await toCamera(page, /2 cuts, portrait/, "Banderitas");
    await uploadPhotos(page, 2);
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible();
    await page.getByLabel(/Caption/).fill("Saved strip");
    await page.waitForTimeout(1200); // debounce save

    await page.reload();
    const banner = page.getByRole("region", { name: "Continue your strip?" });
    await expect(banner).toBeVisible();
    await expect(banner).toContainText("2 photo");
    await banner.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible();
    await expect(page.getByLabel(/Caption/)).toHaveValue("Saved strip");
  });

  test("Start fresh discards the saved session", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth");
    await toCamera(page, /2 cuts, portrait/, "Banderitas");
    await uploadPhotos(page, 2);
    await page.waitForTimeout(1200);
    await page.reload();
    await page.getByRole("button", { name: "Start fresh" }).click();
    // Wait until the saved session is really gone from IndexedDB before reloading.
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise<boolean>((resolve) => {
              const req = indexedDB.open("fiesta-booth", 1);
              req.onsuccess = () => {
                const get = req.result.transaction("session").objectStore("session").get("current");
                get.onsuccess = () => resolve(get.result === undefined);
                get.onerror = () => resolve(false);
              };
              req.onerror = () => resolve(false);
            }),
        ),
      )
      .toBe(true);
    await page.reload();
    await expect(page.getByRole("region", { name: "Continue your strip?" })).toHaveCount(0);
  });
});

test.describe("2.1 / 2.2 event mode", () => {
  test("host sets up an event; each guest picks layout and template; branding is on the strip", async ({ page }) => {
    await page.goto("/event");
    // The host no longer chooses template or layout
    await expect(page.getByLabel("Template")).toHaveCount(0);
    await expect(page.getByLabel("Layout")).toHaveCount(0);
    await page.getByLabel(/Event name/).fill("Maria's 18th");
    await page.getByLabel("Hashtag").fill("Maria At 18!");
    await expect(page.getByText("#MariaAt18")).toBeVisible();
    await page.getByLabel(/Top line/).fill("BY: GETLAUNCH.PH");
    await page.getByRole("link", { name: "Start event mode" }).click();

    await expect(page).toHaveURL(/\/booth\?event=1.*credit=/);
    await expect(page.getByText("Maria's 18th").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Fiesta Booth home/ })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);

    // Guest chooses layout and template
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
    await toCamera(page, /2 cuts, portrait/, "Bario Fiesta");

    // Space bar (or a clicker) starts the countdown
    await expect(page.getByRole("button", { name: "Start" })).toBeEnabled({ timeout: 15_000 });
    await page.keyboard.press("Space");
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 40_000 });

    const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download PNG/ }).click()]);
    const buf = readFileSync((await png.path()) ?? "");
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 1800]);

    // Next guest starts over at the layout step
    await page.getByRole("button", { name: /next guest/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
  });

  test("booth resets itself after the idle timeout, with a warning first", async ({ page }) => {
    await page.clock.install();
    await blockCamera(page);
    await page.goto("/booth?event=1&name=Party&idle=30");
    await toCamera(page, /2 cuts, portrait/, "Bario Fiesta");
    await uploadPhotos(page, 2);
    await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible();

    await page.clock.fastForward(22_000);
    const warning = page.getByRole("alertdialog", { name: "Still there?" });
    await expect(warning).toBeVisible();
    await page.clock.fastForward(10_000);
    await expect(warning).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
  });

  test("event mode never offers to resume someone else's photos", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth?event=1");
    await toCamera(page, /2 cuts, portrait/, "Bario Fiesta");
    await uploadPhotos(page, 2);
    await page.waitForTimeout(1200);
    await page.reload();
    await expect(page.getByRole("region", { name: "Continue your strip?" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
  });
});

test.describe("Bario Fiesta templates and border colours", () => {
  test("main templates are listed first and a green border is baked into the export", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth");
    await page.getByRole("radio", { name: /2 cuts, portrait/ }).click();
    await page.getByRole("button", { name: /Next →/ }).click();
    const names = await page.getByRole("radiogroup", { name: "Templates" }).getByRole("radio").evaluateAll((els) => els.slice(0, 4).map((e) => e.textContent ?? ""));
    expect(names.map((n) => n.split(/Main|Fun|Cute/)[0].trim())).toEqual(["Bario Fiesta", "Maskara Fiesta", "Simpleng Pista", "Sayawan"]);
    await page.getByRole("radio", { name: /Maskara Fiesta/ }).click();
    await page.getByRole("button", { name: /Open camera/ }).click();
    await uploadPhotos(page, 2);

    await page.getByRole("radio", { name: "Olive Green" }).click();
    await expect(page.getByRole("radio", { name: "Olive Green" })).toHaveAttribute("aria-checked", "true");
    const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download PNG/ }).click()]);
    const b64 = readFileSync((await png.path()) ?? "").toString("base64");
    const corner = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return Array.from(ctx.getImageData(10, img.height / 2, 1, 1).data.slice(0, 3));
    }, b64);
    // #8E9665 (Olive Green) on the left border, allowing for paper texture
    expect(Math.abs(corner[0] - 0x8e)).toBeLessThan(18);
    expect(Math.abs(corner[1] - 0x96)).toBeLessThan(18);
    expect(Math.abs(corner[2] - 0x65)).toBeLessThan(18);
  });
});

test.describe("3.x enhancements", () => {
  test("stickers can be added, moved with the keyboard and removed", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth");
    await toCamera(page, /2 cuts, portrait/, "Banderitas");
    await uploadPhotos(page, 2);
    await page.getByRole("button", { name: "Add heart sticker" }).click();
    const sticker = page.getByRole("button", { name: /Sticker 1: heart/ });
    await expect(sticker).toBeVisible();
    const before = await sticker.boundingBox();
    await sticker.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    const after = await sticker.boundingBox();
    expect(after!.x).toBeGreaterThan(before!.x);
    await page.getByRole("button", { name: "Bigger" }).click();
    await page.getByRole("button", { name: "Remove sticker", exact: true }).click();
    await expect(sticker).toHaveCount(0);
  });

  test("animated GIF downloads", async ({ page }) => {
    await blockCamera(page);
    await page.goto("/booth");
    await toCamera(page, /2 cuts, portrait/, "Banderitas");
    await uploadPhotos(page, 2);
    await page.getByRole("radio", { name: "Vintage" }).click();
    const [gif] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Animated GIF" }).click()]);
    expect(gif.suggestedFilename()).toMatch(/animated\.gif$/);
    expect(readFileSync((await gif.path()) ?? "").subarray(0, 6).toString("ascii")).toBe("GIF89a");
  });

  test("Taglish toggle translates the booth and is remembered", async ({ page }) => {
    await page.goto("/booth");
    await page.getByRole("button", { name: "Taglish" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Pili ng layout" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Pili ng layout" })).toBeVisible();
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
  });

  test("selfie light flashes the screen white during a front-camera shot", async ({ page }) => {
    await page.goto("/booth");
    await toCamera(page, /2 cuts, portrait/, "Banderitas");
    await page.getByRole("switch", { name: /Selfie light/ }).click();
    await expect(page.getByRole("button", { name: "Start" })).toBeEnabled({ timeout: 15_000 });
    // The light is on for ~¼ s, so record it the moment it appears rather than polling.
    await page.evaluate(() => {
      const w = window as unknown as { __selfieLight?: boolean };
      new MutationObserver(() => {
        if (document.querySelector("[data-selfie-light]")) w.__selfieLight = true;
      }).observe(document.body, { childList: true, subtree: true });
    });
    await page.getByRole("button", { name: "Start" }).click();
    await page.waitForFunction(() => (window as unknown as { __selfieLight?: boolean }).__selfieLight === true, null, { timeout: 10_000 });
  });

  test("works offline after the first visit (service worker)", async ({ page, context }) => {
    await page.goto("/booth");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload(); // now controlled by the service worker; assets get cached
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.goto("/booth");
    await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
    await page.getByRole("radio", { name: /2 cuts, portrait/ }).click();
    await context.setOffline(false);
  });
});

test.describe("2.3 / 4.x design", () => {
  test("Paskong Pinoy template is listed with its badge", async ({ page }) => {
    await page.goto("/templates");
    await expect(page.getByRole("heading", { name: "Paskong Pinoy" })).toBeVisible();
    await expect(page.getByText("New · Pasko").first()).toBeVisible();
  });

  test("filter demo has a keyboard-operable before/after slider", async ({ page }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: /Compare .* with the original photo/ });
    await slider.scrollIntoViewIfNeeded();
    await slider.focus();
    const v0 = Number(await slider.inputValue());
    await page.keyboard.press("ArrowRight");
    expect(Number(await slider.inputValue())).toBeGreaterThan(v0);
  });
});
