"use client";

import type { TemplateCategory } from "@/lib/templates";

interface CategoryTabsProps {
  value: TemplateCategory | "All";
  onChange: (v: TemplateCategory | "All") => void;
  options: readonly TemplateCategory[];
}

/** Filter chips for template styles (a toggle group, not page tabs). */
export function CategoryTabs({ value, onChange, options }: CategoryTabsProps) {
  const all: Array<TemplateCategory | "All"> = ["All", ...options];
  return (
    <div role="group" aria-label="Filter templates by style" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {all.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={`shrink-0 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors ${
            value === c ? "border-plum bg-plum text-cream" : "border-plum/15 bg-paper text-plum hover:border-plum/40"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
