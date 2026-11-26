import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Automated WCAG 2.2 AA scan (axe) of every page and the main booth states. */

async function scan(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const summary = serious.map((v) => `${v.id} (${v.impact}): ${v.help}\n   ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join("\n   ")}`);
  expect(summary, `${label} has serious accessibility issues`).toEqual([]);
}

for (const path of ["/", "/templates", "/how-it-works", "/faq", "/event", "/booth", "/no-such-page"]) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path);
    // Let scroll-reveal content appear before scanning
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(700);
    await scan(page, path);
  });
}

test("axe: booth camera error + review steps", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
  await page.goto("/booth");
  await page.getByRole("radio", { name: /2 cuts, portrait/ }).click();
  await page.getByRole("button", { name: /Next →/ }).click();
  await scan(page, "template step");
  await page.getByRole("radio", { name: /Banderitas/ }).click();
  await page.getByRole("button", { name: /Open camera/ }).click();
  await scan(page, "camera step (camera blocked)");

  const scratch = await page.context().newPage();
  await scratch.setContent("<body style='margin:0;background:#E8A0A8;width:600px;height:400px'></body>");
  const png = await scratch.screenshot();
  await scratch.close();
  await page.locator('input[type="file"]').first().setInputFiles([
    { name: "a.png", mimeType: "image/png", buffer: png },
    { name: "b.png", mimeType: "image/png", buffer: png },
  ]);
  await expect(page.getByRole("heading", { level: 1, name: "Your strip is ready" })).toBeVisible();
  await page.getByRole("button", { name: "Add heart sticker" }).click();
  await scan(page, "review step");
});

test("axe: event mode booth", async ({ page }) => {
  await page.goto("/booth?event=1&name=Party&tag=Party2026&template=banderitas&layout=2-portrait");
  await scan(page, "event booth");
});
