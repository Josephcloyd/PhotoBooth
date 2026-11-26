"use client";

import { useState } from "react";
import { TEMPLATE_CATEGORIES, templatesByCategory, type TemplateCategory } from "@/lib/templates";
import { getFilter } from "@/lib/filters";
import { StaticStrip } from "@/components/strip/StaticStrip";
import { ButtonLink } from "@/components/ui/Button";
import { CategoryTabs } from "./CategoryTabs";

export function TemplateGallery() {
  const [category, setCategory] = useState<TemplateCategory | "All">("All");
  const list = templatesByCategory(category);
  return (
    <div>
      <div className="flex justify-center">
        <CategoryTabs value={category} onChange={setCategory} options={TEMPLATE_CATEGORIES} />
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {list.length} {category === "All" ? "" : category} templates
      </p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t, i) => (
          <li key={t.slug} className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-plum/10 bg-paper shadow-card">
            {t.badge && <span className="absolute right-4 top-4 z-10 rounded-full bg-[#B23A3A] px-3 py-1 text-xs font-bold text-cream shadow">{t.badge}</span>}
            <div className="flex items-center justify-center gap-4 bg-gradient-to-b from-cream to-rose-soft/30 px-4 py-8">
              <span className="rotate-[-3deg] rounded bg-paper p-0.5 shadow-card transition-transform duration-300 group-hover:rotate-[-1deg]">
                <StaticStrip slug={t.slug} layout="4-portrait" width={96} eager={i === 0} alt={`${t.name} as a 2×6 strip`} />
              </span>
              <span className="rotate-[3deg] rounded bg-paper p-0.5 shadow-card transition-transform duration-300 group-hover:rotate-[1deg]">
                <StaticStrip slug={t.slug} layout="6-portrait" width={150} eager={i === 0} alt={`${t.name} as a 6-cut 4×6`} />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-plum">{t.name}</h2>
                <span className="mt-1 shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-bold uppercase tracking-wider text-plum-soft">
                  {t.category}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-plum-soft">{t.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="font-bold uppercase tracking-wider text-plum-soft">Best for</dt>
                  <dd className="mt-0.5 text-plum">{t.bestFor}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-wider text-plum-soft">Filter</dt>
                  <dd className="mt-0.5 text-plum">{getFilter(t.recommendedFilter).name}</dd>
                </div>
              </dl>
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {t.swatches.map((c) => (
                  <span key={c} className="h-5 w-5 rounded-full border border-plum/10" style={{ background: c }} />
                ))}
              </div>
              <ButtonLink href={`/booth?template=${t.slug}`} className="mt-6 w-full" aria-label={`Use this template: ${t.name}`}>
                Use this template
              </ButtonLink>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
