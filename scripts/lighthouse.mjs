/**
 * Lighthouse audit of the main pages against a running production server.
 * Usage: npm run build && npx next start -p 3123, then: node scripts/lighthouse.mjs [baseUrl]
 * Uses Playwright's Chromium so no separate Chrome install is needed.
 */
import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

const base = process.argv[2] ?? "http://localhost:3123";
/** Lab scores are noisy on a busy machine; report the median of several runs. */
const RUNS = Number(process.env.LH_RUNS ?? 3);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const pages = (process.env.LH_PAGES ?? "/,/booth,/templates,/how-it-works,/faq,/event").split(",");
const presets = [
  ["mobile", { extends: "lighthouse:default" }],
  ["desktop", { extends: "lighthouse:default", settings: { formFactor: "desktop", screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttlingMethod: "simulate", throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } }],
];

const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
const rows = [];
try {
  for (const [label, config] of presets.filter(([l]) => !process.env.LH_PRESETS || process.env.LH_PRESETS.split(",").includes(l))) {
    for (const path of pages) {
      const runs = [];
      for (let i = 0; i < RUNS; i++) {
        const result = await lighthouse(`${base}${path}`, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices", "seo"] }, config);
        runs.push(result.lhr);
      }
      const score = (k) => median(runs.map((r) => Math.round((r.categories[k]?.score ?? 0) * 100)));
      const metric = (id) => median(runs.map((r) => r.audits[id]?.numericValue ?? 0));
      rows.push({ preset: label, page: path, perf: score("performance"), a11y: score("accessibility"), bp: score("best-practices"), seo: score("seo"), lcp: `${(metric("largest-contentful-paint") / 1000).toFixed(1)} s`, cls: metric("cumulative-layout-shift").toFixed(3), tbt: `${Math.round(metric("total-blocking-time"))} ms` });
    }
  }
} finally {
  await chrome.kill();
}
console.table(rows);
const low = rows.filter((r) => Math.min(r.perf, r.a11y, r.bp, r.seo) < 90);
process.stdout.write(low.length ? `\nBelow 90: ${low.map((r) => `${r.preset} ${r.page}`).join(", ")}\n` : "\nAll scores ≥ 90\n");
