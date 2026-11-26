import { expect, test } from "@playwright/test";

const PAGES = ["/", "/templates", "/how-it-works", "/faq", "/booth"];

test("every page has a title, one h1, and no console errors", async ({ page }) => {
  for (const path of PAGES) {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page).toHaveTitle(/Fiesta Booth/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(errors, `errors on ${path}`).toEqual([]);
    page.removeAllListeners("pageerror");
  }
});

test("templates page filters by style and links to the booth", async ({ page }) => {
  await page.goto("/templates");
  await page.getByRole("button", { name: "Vintage", exact: true }).click();
  await expect(page.getByRole("link", { name: /Use the .* template/ })).toHaveCount(1);
  await page.getByRole("link", { name: "Use the Plaza Vintage template" }).click();
  await expect(page).toHaveURL(/\/booth\?template=plaza-vintage/);
});

test("FAQ accordion is keyboard operable", async ({ page }) => {
  await page.goto("/faq");
  const q = page.getByRole("button", { name: "Are my photos saved anywhere?" });
  await q.focus();
  await page.keyboard.press("Enter");
  await expect(q).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/never uploaded to a server/)).toBeVisible();
});

test("mobile menu opens and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});

test("unknown routes render the themed 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Naligaw ka yata!")).toBeVisible();
});

test("SEO files are served", async ({ request }) => {
  expect((await request.get("/sitemap.xml")).ok()).toBe(true);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  const og = await request.get("/opengraph-image");
  expect(og.headers()["content-type"]).toContain("image/png");
});
