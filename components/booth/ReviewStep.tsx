"use client";

import { useMemo, type Dispatch } from "react";
import { MAX_CAPTION_LENGTH, type BoothAction, type BoothState } from "@/lib/booth/reducer";
import { getLayout } from "@/lib/layouts";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { formatStampDate } from "@/lib/canvas/exporters";
import { StripPreview } from "@/components/strip/StripPreview";
import { EcopyPanel } from "./EcopyPanel";
import { FilterChips } from "./FilterChips";
import { PhotoThumb } from "./PhotoThumb";

interface ReviewStepProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
}

export function ReviewStep({ state, dispatch }: ReviewStepProps) {
  const layout = getLayout(state.layoutId ?? "4-portrait");
  const template = getTemplate(state.templateSlug ?? "banderitas");
  const dateText = useMemo(() => (state.showDate ? formatStampDate() : null), [state.showDate]);
  const previewW = layout.orientation === "landscape" ? 620 : layout.width === 600 ? 230 : 400;
  const firstPhoto = state.photos.find((p) => p !== null) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="flex flex-col items-center gap-3">
        <div className="relative mx-auto max-w-full" style={{ width: previewW }}>
          <StripPreview
            layoutId={layout.id}
            templateSlug={template.slug}
            photos={state.photos}
            filterId={state.filterId}
            caption={state.caption}
            dateText={dateText}
            hearts={state.hearts}
            width={previewW}
            lazy={false}
            debounceMs={180}
            alt={`Your ${template.name} photo strip`}
            className="rounded-lg shadow-[0_24px_60px_-24px_rgb(59_35_64/0.55)]"
          />
          {layout.slots.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => dispatch({ type: "retake", index: i })}
              className="group absolute flex items-center justify-center rounded-lg focus-visible:outline-offset-0"
              style={{
                left: `${(s.x / layout.width) * 100}%`,
                top: `${(s.y / layout.height) * 100}%`,
                width: `${(s.w / layout.width) * 100}%`,
                height: `${(s.h / layout.height) * 100}%`,
              }}
              aria-label={`Retake photo ${i + 1}`}
            >
              <span className="rounded-full bg-plum/80 px-3 py-1.5 text-xs font-bold text-cream opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                ↺ Retake
              </span>
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-plum-soft">Tap any photo to retake just that one.</p>
      </div>

      <div className="flex flex-col gap-5">
        <section aria-labelledby="personalize-heading" className="rounded-3xl border border-plum/10 bg-paper/90 p-5 shadow-card">
          <h3 id="personalize-heading" className="font-display text-xl font-semibold text-plum">
            Make it yours
          </h3>

          <label htmlFor="caption" className="mt-4 block text-sm font-semibold text-plum">
            Caption <span className="font-normal text-plum-soft">(optional)</span>
          </label>
          <input
            id="caption"
            type="text"
            value={state.caption}
            maxLength={MAX_CAPTION_LENGTH}
            placeholder={`e.g. Maria & Jose · ${template.caption.defaultText}`}
            onChange={(e) => dispatch({ type: "setCaption", caption: e.target.value })}
            className="mt-1.5 w-full rounded-2xl border-2 border-plum/15 bg-cream px-4 py-2.5 text-plum placeholder:text-plum/40 focus:border-terracotta-deep focus:outline-none"
            aria-describedby="caption-hint"
          />
          <p id="caption-hint" className="mt-1 text-right text-xs text-plum-soft">
            {state.caption.length}/{MAX_CAPTION_LENGTH}
          </p>
          <label className="mt-1 flex cursor-pointer items-center gap-2 text-sm text-plum">
            <input
              type="checkbox"
              checked={state.showDate}
              onChange={(e) => dispatch({ type: "setShowDate", showDate: e.target.checked })}
              className="h-4 w-4 accent-terracotta-deep"
            />
            Add date stamp ({formatStampDate()})
          </label>

          <h4 className="mb-3 mt-5 text-sm font-semibold text-plum">Filter</h4>
          <FilterChips
            value={state.filterId}
            onChange={(filterId) => dispatch({ type: "selectFilter", filterId })}
            renderMedia={() =>
              firstPhoto ? <PhotoThumb photo={firstPhoto} width={64} height={64} label="" className="h-full w-full" /> : null
            }
          />
          {state.filterId === "inlove" && (
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 text-sm text-plum">
              <input
                type="checkbox"
                checked={state.hearts}
                onChange={(e) => dispatch({ type: "setHearts", hearts: e.target.checked })}
                className="h-4 w-4 accent-terracotta-deep"
              />
              Floating heart sparkles
            </label>
          )}

          <label htmlFor="template-select" className="mt-5 block text-sm font-semibold text-plum">
            Template
          </label>
          <select
            id="template-select"
            value={template.slug}
            onChange={(e) => {
              const t = getTemplate(e.target.value);
              dispatch({ type: "selectTemplate", templateSlug: t.slug, recommendedFilter: t.recommendedFilter });
            }}
            className="mt-1.5 w-full rounded-2xl border-2 border-plum/15 bg-cream px-4 py-2.5 font-semibold text-plum focus:border-terracotta-deep focus:outline-none"
          >
            {TEMPLATES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} · {t.category}
              </option>
            ))}
          </select>
        </section>

        <EcopyPanel state={state} dispatch={dispatch} dateText={dateText} />
      </div>
    </div>
  );
}
