import { describe, expect, test } from "vitest";
import { LAYOUTS, getLayout } from "@/lib/layouts";
import { TEMPLATES, parseTemplateSlug, templatesByCategory, findTemplate } from "@/lib/templates";
import { resolvePlacements, hasFooterSideDecor } from "@/lib/templates/anchors";
import { MOTIFS, MOTIF_IDS, motifSvg, motifAspect } from "@/lib/templates/motifs";
import { isFilterId } from "@/lib/filters";

describe("templates", () => {
  test("ships at least 8 templates with unique slugs", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(TEMPLATES.map((t) => t.slug)).size).toBe(TEMPLATES.length);
  });

  test("every template has a valid recommended filter, category and existing motifs", () => {
    for (const t of TEMPLATES) {
      expect(isFilterId(t.recommendedFilter)).toBe(true);
      expect(["Elegant", "Cute", "Vintage", "Fun"]).toContain(t.category);
      for (const d of t.decorations) expect(MOTIF_IDS).toContain(d.motif);
    }
  });

  test("every category has at least one template", () => {
    for (const c of ["Elegant", "Cute", "Vintage", "Fun"] as const) {
      expect(templatesByCategory(c).length).toBeGreaterThan(0);
    }
    expect(templatesByCategory("All")).toHaveLength(TEMPLATES.length);
  });

  test("parseTemplateSlug only accepts known, well-formed slugs", () => {
    expect(parseTemplateSlug("harana")).toBe("harana");
    expect(parseTemplateSlug("HARANA")).toBeNull();
    expect(parseTemplateSlug("<script>")).toBeNull();
    expect(parseTemplateSlug(["harana"])).toBeNull();
    expect(parseTemplateSlug("unknown-template")).toBeNull();
    expect(findTemplate(null)).toBeNull();
  });
});

describe("decoration anchors", () => {
  test("header/footer motifs always fit inside their zone for every template x layout", () => {
    for (const t of TEMPLATES) {
      for (const layout of LAYOUTS) {
        for (const d of t.decorations) {
          if (!/^(header|footer)-/.test(d.anchor)) continue;
          const aspect = motifAspect(d.motif);
          for (const p of resolvePlacements(layout, d, aspect)) {
            const zone = d.anchor.startsWith("header") ? layout.header : layout.footer;
            expect(p.width / aspect).toBeLessThanOrEqual(zone.h);
          }
        }
      }
    }
  });

  test("slot anchors produce one placement per selected slot", () => {
    const layout = getLayout("6-portrait");
    const all = resolvePlacements(layout, { motif: "heart", anchor: "slot-tr", size: 0.05 }, 1);
    const half = resolvePlacements(layout, { motif: "heart", anchor: "slot-tr", size: 0.05, every: 2 }, 1);
    expect(all).toHaveLength(6);
    expect(half).toHaveLength(3);
    expect(all[0].cx).toBe(layout.slots[0].x + layout.slots[0].w);
  });

  test("detects footer side decorations", () => {
    expect(hasFooterSideDecor([{ motif: "heart", anchor: "footer-left", size: 0.1 }])).toBe(true);
    expect(hasFooterSideDecor([{ motif: "heart", anchor: "header-left", size: 0.1 }])).toBe(false);
  });
});

describe("motifs", () => {
  test("each motif renders a standalone SVG with explicit size (needed for canvas drawing)", () => {
    for (const id of MOTIF_IDS) {
      const svg = motifSvg(id);
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).toMatch(/width="\d+(\.\d+)?" height="\d+(\.\d+)?"/);
      expect(svg).not.toMatch(/NaN|undefined/);
      expect(MOTIFS[id].w).toBeGreaterThan(0);
    }
  });
});

import { existsSync } from "node:fs";
import { join } from "node:path";
import { SHOWCASE_LAYOUTS, showcaseSrc } from "@/lib/showcase";

describe("pre-rendered showcase images", () => {
  test("every template has its marketing images (run `npm run showcase` after adding one)", () => {
    for (const t of TEMPLATES) {
      for (const l of SHOWCASE_LAYOUTS) {
        expect(existsSync(join(process.cwd(), "public", showcaseSrc(t.slug, l))), `${t.slug} ${l}`).toBe(true);
      }
    }
  });
});

describe("pre-rasterized website art", () => {
  test("every motif has a WebP raster (run `npm run motifs && npm run art` after changing one)", () => {
    for (const id of MOTIF_IDS) {
      expect(existsSync(join(process.cwd(), "public", "assets", "motifs-raster", `${id}.webp`)), id).toBe(true);
    }
    expect(existsSync(join(process.cwd(), "public", "assets", "paper-grain.webp"))).toBe(true);
  });
});

describe("rail anchors", () => {
  test("hug the left/right edge of the photo area at top, middle and bottom", () => {
    const layout = getLayout("6-portrait");
    const left = Math.min(...layout.slots.map((s) => s.x));
    const right = Math.max(...layout.slots.map((s) => s.x + s.w));
    const bottom = Math.max(...layout.slots.map((s) => s.y + s.h));
    const [lb] = resolvePlacements(layout, { motif: "heart", anchor: "rail-left-bottom", size: 0.1 }, 1);
    const [rm] = resolvePlacements(layout, { motif: "heart", anchor: "rail-right-mid", size: 0.1 }, 1);
    expect(lb).toMatchObject({ cx: left, cy: bottom });
    expect(rm.cx).toBe(right);
    // never in the middle column of a grid
    expect(rm.cx).toBeGreaterThan(layout.width * 0.8);
  });
});
