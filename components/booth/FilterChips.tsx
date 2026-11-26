"use client";

import type { ReactNode } from "react";
import { FILTERS, type FilterId } from "@/lib/filters";
import { FilteredFrame } from "@/components/strip/FilteredFrame";

interface FilterChipsProps {
  value: FilterId;
  onChange: (id: FilterId) => void;
  /** Renders the thumbnail media (live video or a still) for each chip. */
  renderMedia: (id: FilterId) => ReactNode;
  mirror?: boolean;
}

export function FilterChips({ value, onChange, renderMedia, mirror = false }: FilterChipsProps) {
  return (
    <div role="radiogroup" aria-label="Filter" className="mx-auto grid max-w-sm grid-cols-4 justify-items-center gap-2">
      {FILTERS.map((f) => {
        const on = f.id === value;
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(f.id)}
            className="group flex w-full max-w-[4.5rem] flex-col items-center gap-1.5"
          >
            <span
              className={`block rounded-full p-[3px] transition-all ${
                on ? "bg-gradient-to-br from-terracotta-deep via-rose to-gold" : "bg-plum/10 group-hover:bg-rose"
              }`}
            >
              <FilteredFrame
                filterId={f.id}
                className="h-14 w-14 rounded-full bg-rose-soft sm:h-16 sm:w-16"
                mediaStyle={mirror ? { transform: "scaleX(-1)" } : undefined}
              >
                {renderMedia(f.id)}
              </FilteredFrame>
            </span>
            <span className={`text-xs font-bold ${on ? "text-terracotta-deep" : "text-plum/80"}`}>{f.name}</span>
          </button>
        );
      })}
    </div>
  );
}
