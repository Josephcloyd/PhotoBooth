"use client";

import { STEPS, type Step } from "@/lib/booth/reducer";
import { useLang } from "@/lib/i18n/useLang";

interface StepperProps {
  current: Step;
  isReachable: (step: Step) => boolean;
  onSelect: (step: Step) => void;
}

export function Stepper({ current, isReachable, onSelect }: StepperProps) {
  const { t } = useLang();
  const currentIdx = STEPS.indexOf(current);
  return (
    <nav aria-label="Booth progress">
      <ol className="mx-auto flex max-w-2xl items-center">
        {STEPS.map((step, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          const reachable = isReachable(step) && !active;
          return (
            <li key={step} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => onSelect(step)}
                disabled={!reachable}
                aria-current={active ? "step" : undefined}
                className="group flex flex-col items-center gap-1.5 disabled:cursor-default"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-base font-semibold transition-all sm:h-11 sm:w-11 ${
                    active
                      ? "scale-110 border-terracotta-deep bg-terracotta-deep text-cream shadow-soft"
                      : done
                        ? "border-sage-deep bg-sage/30 text-sage-deep group-enabled:group-hover:bg-sage/50"
                        : "border-plum/20 bg-paper text-plum-soft"
                  }`}
                >
                  {done ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={`text-xs font-bold sm:text-sm ${active ? "text-terracotta-deep" : "text-plum/70"}`}>
                  <span className="sr-only">Step {i + 1}: </span>
                  {t(`step.${step}`)}
                  {done && <span className="sr-only"> (done)</span>}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mx-1 mb-6 h-0.5 flex-1 rounded-full sm:mx-2 ${i < currentIdx ? "bg-sage-deep/60" : "bg-plum/15"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
