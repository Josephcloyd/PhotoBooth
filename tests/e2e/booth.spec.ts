import { readFileSync } from "node:fs";
import { expect, test, type Download, type Page } from "@playwright/test";

/** Reads width/height from a PNG's IHDR chunk. */
function pngSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  expect(buf.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function savedPath(download: Download): Promise<string> {
  const path = await download.path();
  if (!path) throw new Error("download was not saved");
  return path;
}

async function chooseLayoutAndTemplate(page: Page, layoutName: RegExp, templateName: string) {
  await page.getByRole("radio", { name: layoutName }).click();
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pick a template" })).toBeVisible();
  await page.getByRole("radio", { name: new RegExp(templateName) }).click();
  await page.getByRole("button", { name: /Open camera/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Snap away!" })).toBeVisible();
}

test("home page links into the booth", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your Fiesta Photobooth");
  await page.getByRole("link", { name: "Open the Booth" }).first().click();
  await expect(page).toHaveURL(/\/booth$/);
  await expect(page.getByRole("heading", { level: 1, name: "Choose your layout" })).toBeVisible();
});

test("full flow: capture 4 shots, retake one, caption, and get every e-copy", async ({ page }) => {
  await page.goto("/booth");
  await chooseLayoutAndTemplate(page, /4 cuts, portrait/, "Harana");

  const start = page.getByRole("button", { name: "Start" });
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page.getByText(/Shot 2 of 4/)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole("img", { name: "Your Harana photo strip" })).toBeVisible();

  // Retake only photo 2
  await page.getByRole("button", { name: "Retake photo 2" }).click();
  await expect(page.getByText("Retaking shot 2 of 4")).toBeVisible();
  await page.getByRole("button", { name: "Retake photo 2" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 20_000 });

  // Personalise
  await page.getByLabel(/Caption/).fill("Maria & Jose");
  await page.getByRole("radio", { name: "Vintage" }).click();
  await expect(page.getByRole("radio", { name: "Vintage" })).toHaveAttribute("aria-checked", "true");

  // Full-quality PNG at 300 DPI (2x6 in = 600x1800)
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download PNG/ }).click()]);
  expect(png.suggestedFilename()).toMatch(/^barrio-fiesta-booth-.*\.png$/);
  expect(pngSize(await savedPath(png))).toEqual({ width: 600, height: 1800 });

  // Phone-friendly JPG
  const [jpg] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Phone JPG" }).click()]);
  expect(jpg.suggestedFilename()).toMatch(/ecopy\.jpg$/);
  const jpgBytes = readFileSync(await savedPath(jpg));
  expect(jpgBytes[0]).toBe(0xff);
  expect(jpgBytes[1]).toBe(0xd8);

  // Individual photos ZIP
  const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Photos (ZIP)" }).click()]);
  expect(zip.suggestedFilename()).toMatch(/photos\.zip$/);
  expect(readFileSync(await savedPath(zip)).subarray(0, 2).toString("ascii")).toBe("PK");

  await expect(page.getByRole("status").filter({ hasText: "ZIP" })).toBeVisible();
});

test("4x6 landscape exports at 1800x1200", async ({ page }) => {
  await page.goto("/booth");
  await chooseLayoutAndTemplate(page, /4 cuts, landscape/, "Jeepney Pop");
  await page.getByRole("radio", { name: "3s" }).click();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 40_000 });
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download PNG/ }).click()]);
  expect(pngSize(await savedPath(png))).toEqual({ width: 1800, height: 1200 });
});

test("template deep link preselects the template and its filter", async ({ page }) => {
  await page.goto("/booth?template=plaza-vintage");
  await page.getByRole("radio", { name: /2 cuts, portrait/ }).click();
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.getByRole("radio", { name: /Plaza Vintage/ })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: /Open camera/ }).click();
  await expect(page.getByRole("radio", { name: "Vintage" })).toHaveAttribute("aria-checked", "true");
});

test("invalid template slug is ignored", async ({ page }) => {
  await page.goto("/booth?template=%3Cscript%3E");
  await page.getByRole("radio", { name: /2 cuts, portrait/ }).click();
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.getByRole("button", { name: /Open camera/ })).toBeDisabled();
});

test("camera denied shows a friendly message and upload fallback works", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
  // a real image to upload: screenshot of a coloured page
  const scratch = await page.context().newPage();
  await scratch.setContent("<body style='margin:0;background:linear-gradient(#E8A0A8,#9DB59A);width:800px;height:600px'></body>");
  const image = await scratch.screenshot({ type: "png" });
  await scratch.close();

  await page.goto("/booth");
  await chooseLayoutAndTemplate(page, /2 cuts, portrait/, "Banderitas");
  await expect(page.getByRole("alert").filter({ hasText: "Camera access was blocked" })).toBeVisible();

  await page.locator('input[type="file"]').first().setInputFiles([
    { name: "a.png", mimeType: "image/png", buffer: image },
    { name: "b.png", mimeType: "image/png", buffer: image },
  ]);
  await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible({ timeout: 15_000 });
});

test("non-image uploads are rejected with a clear message", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("none", "NotFoundError"));
  });
  await page.goto("/booth");
  await chooseLayoutAndTemplate(page, /2 cuts, portrait/, "Banderitas");
  await page.locator('input[type="file"]').first().setInputFiles([{ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") }]);
  await expect(page.getByRole("alert").filter({ hasText: "isn't a supported image" })).toBeVisible();
});
