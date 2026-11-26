"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useReducer, useRef } from "react";
import { boothReducer, canAdvance, canReach, initialBoothState, type BoothState, type Step } from "@/lib/booth/reducer";
import { findTemplate, parseTemplateSlug } from "@/lib/templates";
import { Button } from "@/components/ui/Button";
import { CameraStep } from "./CameraStep";
import { LayoutStep } from "./LayoutStep";
import { ReviewStep } from "./ReviewStep";
import { Stepper } from "./Stepper";
import { TemplateStep } from "./TemplateStep";

const STEP_COPY: Record<Step, { title: string; sub: string }> = {
  layout: { title: "Choose your layout", sub: "How many shots, and which way should the strip face?" },
  template: { title: "Pick a template", sub: "Every template fits every layout. Previews update to match." },
  camera: { title: "Snap away!", sub: "Pick a filter, hit Start, and smile. We'll count you in." },
  review: { title: "Your strip is ready", sub: "Retake any shot, add a caption, then grab your e-copy." },
};

function initFromUrl(slug: string | null): BoothState {
  const base = initialBoothState({ templateSlug: slug });
  const t = findTemplate(slug);
  return t ? boothReducer(base, { type: "selectTemplate", templateSlug: t.slug, recommendedFilter: t.recommendedFilter }) : base;
}

export function BoothApp() {
  const params = useSearchParams();
  const [state, dispatch] = useReducer(boothReducer, parseTemplateSlug(params.get("template")), initFromUrl);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state.step]);

  const hasPhotos = state.photos.some((p) => p !== null);
  useEffect(() => {
    if (!hasPhotos) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasPhotos]);

  const copy = STEP_COPY[state.step];
  const showNext = state.step === "layout" || state.step === "template";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <Stepper current={state.step} isReachable={(s) => canReach(state, s)} onSelect={(step) => dispatch({ type: "goTo", step })} />

      <header className="mx-auto mt-8 max-w-2xl text-center">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-3xl font-semibold text-plum focus:outline-none sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 text-plum-soft">{copy.sub}</p>
      </header>

      <div className="mt-8">
        {state.step === "layout" && (
          <LayoutStep selected={state.layoutId} onSelect={(layoutId) => dispatch({ type: "selectLayout", layoutId })} />
        )}
        {state.step === "template" && state.layoutId && (
          <TemplateStep
            layoutId={state.layoutId}
            selected={state.templateSlug}
            onSelect={(t) => dispatch({ type: "selectTemplate", templateSlug: t.slug, recommendedFilter: t.recommendedFilter })}
          />
        )}
        {state.step === "camera" && <CameraStep state={state} dispatch={dispatch} />}
        {state.step === "review" && <ReviewStep state={state} dispatch={dispatch} />}
      </div>

      {showNext && (
        <div className="sticky bottom-3 z-30 mx-auto mt-10 flex max-w-2xl items-center justify-between gap-3 rounded-full border border-plum/10 bg-paper/95 p-2 shadow-card backdrop-blur">
          <Button variant="ghost" onClick={() => dispatch({ type: "back" })} disabled={state.step === "layout"}>
            ← Back
          </Button>
          <Button onClick={() => dispatch({ type: "next" })} disabled={!canAdvance(state)}>
            {state.step === "template" ? "Open camera" : "Next"} →
          </Button>
        </div>
      )}
    </div>
  );
}
