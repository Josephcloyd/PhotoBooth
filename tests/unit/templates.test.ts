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
