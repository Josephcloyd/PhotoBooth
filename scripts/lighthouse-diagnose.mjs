/** Prints the main mobile performance bottlenecks for one page. Usage: node scripts/lighthouse-diagnose.mjs /booth */
import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

const path = process.argv[2] ?? "/";
const base = process.env.LH_BASE ?? "http://localhost:3123";
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
try {
  const { lhr } = await lighthouse(`${base}${path}`, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance"] });
  const a = lhr.audits;
  const show = (id, n = 6) => {
    const items = a[id]?.details?.items ?? [];
    console.log(`\n## ${a[id]?.title} ${a[id]?.displayValue ?? ""}`);
    for (const it of items.slice(0, n)) {
      const label = it.url ?? it.groupLabel ?? it.node?.snippet ?? it.label ?? JSON.stringify(it).slice(0, 120);
      const val = it.total ?? it.duration ?? it.wastedBytes ?? it.transferSize ?? it.scripting ?? "";
      console.log(`- ${String(label).slice(0, 110)}  ${typeof val === "number" ? Math.round(val) : val}`);
    }
  };
  console.log(`Perf ${Math.round(lhr.categories.performance.score * 100)} | LCP ${a["largest-contentful-paint"].displayValue} | TBT ${a["total-blocking-time"].displayValue} | FCP ${a["first-contentful-paint"].displayValue}`);
  for (const id of Object.keys(a).filter((k) => /lcp|largest-contentful/.test(k))) {
    const d = a[id]?.details;
    const nodes = JSON.stringify(d ?? {}).match(/"(snippet|selector|nodeLabel)":"[^"]{0,140}"/g) ?? [];
    const phases = JSON.stringify(d ?? {}).match(/"(subpart|label)":"[^"]+","duration":[0-9.]+/g) ?? [];
    if (nodes.length || phases.length) {
      console.log(`\n## ${id}`);
      for (const line of [...new Set(nodes)].slice(0, 4)) console.log(line);
      for (const line of phases) console.log(line);
    }
  }
  show("mainthread-work-breakdown");
  show("bootup-time");
  show("network-requests", 12);
  show("unused-javascript");
} finally {
  await chrome.kill();
}
