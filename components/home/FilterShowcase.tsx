"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { FILTERS, type FilterId } from "@/lib/filters";
import { BeforeAfter } from "./BeforeAfter";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** WAI-ARIA tabs: arrow keys move between filters. */
export function FilterShowcase() {
  const [active, setActive] = useState<FilterId>("rosy");
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = FILTERS.find((f) => f.id === active) ?? FILTERS[0];

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = FILTERS.findIndex((f) => f.id === active);
    const next = e.key === "ArrowRight" ? (i + 1) % FILTERS.length : e.key === "ArrowLeft" ? (i - 1 + FILTERS.length) % FILTERS.length : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(FILTERS[next].id);
    tabs.current[next]?.focus();
  }

  return (
    <section aria-labelledby="filters-heading" className="bg-paper/60 py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
        <div>
          <SectionHeading id="filters-heading" kicker="Kilig filters" title="Four looks, one tap" align="left" sub="Drag the slider to compare. You see them live while you pose. They're baked into your download, so every browser (yes, Safari too) gets the same result." />
          <div role="tablist" aria-label="Filters" onKeyDown={onKey} className="mt-8 flex flex-wrap gap-2">
            {FILTERS.map((f, i) => (
              <button
                key={f.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`tab-${f.id}`}
                aria-selected={active === f.id}
                aria-controls="filter-panel"
                tabIndex={active === f.id ? 0 : -1}
                onClick={() => setActive(f.id)}
                className={`rounded-full border-2 px-5 py-2.5 text-sm font-bold transition-all ${
                  active === f.id ? "border-terracotta-deep bg-terracotta-deep text-cream shadow-soft" : "border-plum/15 bg-paper text-plum hover:border-plum/40"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
          <p className="mt-4 font-script text-2xl text-plum-soft" aria-live="polite">
            {current.tagline}
          </p>
        </div>
        <div id="filter-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="relative">
          <div className="rounded-[1.6rem] bg-paper p-3 shadow-card">
            <BeforeAfter filterId={active} src="/assets/samples/sample-1.svg" alt="Two friends smiling under fiesta bunting" />
          </div>
          {active === "inlove" && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-start justify-around pt-8 text-3xl text-rose">
              <span className="animate-bounce">♥</span>
              <span className="animate-bounce [animation-delay:250ms]">✦</span>
              <span className="animate-bounce [animation-delay:500ms]">♥</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
