"use client";

import { useState } from "react";
import { TEMPLATE_CATEGORIES, templatesByCategory, type TemplateCategory, type TemplateConfig } from "@/lib/templates";
import { getFilter } from "@/lib/filters";
import { getLayout } from "@/lib/layouts";
import { StripPreview } from "@/components/strip/StripPreview";
import { CategoryTabs } from "@/components/templates/CategoryTabs";

interface TemplateStepProps {
  layoutId: string;
  selected: string | null;
  onSelect: (t: TemplateConfig) => void;
}

export function TemplateStep({ layoutId, selected, onSelect }: TemplateStepProps) {
  const [category, setCategory] = useState<TemplateCategory | "All">("All");
  const layout = getLayout(layoutId);
  // Tall 2x6 strips get a taller box so they stay readable on phones
  const boxH = layout.width === 600 ? 300 : 216;
  const thumbW = Math.min(240, Math.round((boxH * layout.width) / layout.height));
  const list = templatesByCategory(category);

  return (
    <div>
      <CategoryTabs value={category} onChange={setCategory} options={TEMPLATE_CATEGORIES} />
      <div role="radiogroup" aria-label="Templates" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => {
          const isOn = selected === t.slug;
          return (
            <button
              key={t.slug}
              type="button"
              role="radio"
              aria-checked={isOn}
              onClick={() => onSelect(t)}
              className={`group flex flex-col items-center gap-3 rounded-3xl border-2 p-3 text-left transition-all hover:-translate-y-1 ${
                isOn ? "border-terracotta-deep bg-rose-soft/50 shadow-soft" : "border-plum/10 bg-paper hover:border-rose"
              }`}
            >
              <span className="flex w-full items-center justify-center" style={{ height: boxH + 8 }}>
                <StripPreview
                  layoutId={layoutId}
                  templateSlug={t.slug}
                  width={thumbW}
                  alt={`${t.name} template preview`}
                  className="rounded-md shadow-card"
                />
              </span>
              <span className="w-full">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-plum">
                    {t.name}
                    {t.badge && <span className="ml-1.5 inline-block rounded-full bg-[#B23A3A] px-2 py-0.5 align-middle font-sans text-[0.6rem] font-bold text-cream">{t.badge}</span>}
                  </span>
                  <span className="rounded-full bg-cream px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-plum-soft">
                    {t.category}
                  </span>
                </span>
                <span className="mt-1 block text-xs text-plum-soft">Pairs with {getFilter(t.recommendedFilter).name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
