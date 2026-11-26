"use client";

import { CUT_OPTIONS, describeLayout, layoutsByCuts } from "@/lib/layouts";
import { LayoutDiagram } from "./LayoutDiagram";

interface LayoutStepProps {
  selected: string | null;
  onSelect: (layoutId: string) => void;
}

export function LayoutStep({ selected, onSelect }: LayoutStepProps) {
  return (
    <div role="radiogroup" aria-label="Photo layouts" className="grid gap-5 md:grid-cols-3">
      {CUT_OPTIONS.map((cuts) => (
        <fieldset key={cuts} className="rounded-3xl border border-plum/10 bg-paper/80 p-4 shadow-card">
          <legend className="sr-only">{cuts} cuts</legend>
          <p aria-hidden="true" className="mb-3 flex items-baseline gap-2 px-1">
            <span className="font-display text-3xl font-semibold text-plum">{cuts}</span>
            <span className="font-script text-2xl text-terracotta-deep">cuts</span>
          </p>
          <div className="grid grid-cols-2 gap-3">
            {layoutsByCuts(cuts).map((layout) => {
              const isOn = selected === layout.id;
              return (
                <button
                  key={layout.id}
                  type="button"
                  role="radio"
                  aria-checked={isOn}
                  aria-label={`${cuts} cuts, ${layout.orientation}: ${describeLayout(layout)}`}
                  onClick={() => onSelect(layout.id)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition-all hover:-translate-y-0.5 ${
                    isOn ? "border-terracotta-deep bg-rose-soft/50 shadow-soft" : "border-transparent bg-cream hover:border-rose"
                  }`}
                >
                  <span className="flex h-28 items-center">
                    <LayoutDiagram layout={layout} height={layout.orientation === "portrait" ? 104 : 70} />
                  </span>
                  <span className="text-sm font-bold capitalize text-plum">{layout.orientation}</span>
                  <span className="text-xs text-plum-soft">{describeLayout(layout)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
