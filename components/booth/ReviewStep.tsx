"use client";

import { useMemo, useState, type Dispatch } from "react";
import { MAX_CAPTION_LENGTH, type BoothAction, type BoothState } from "@/lib/booth/reducer";
import type { EventLogo } from "@/lib/canvas/composeStrip";
import { formatStampDate } from "@/lib/canvas/exporters";
import { eventCaption, eventDateLine, type EventConfig } from "@/lib/event/config";
import { useLang } from "@/lib/i18n/useLang";
import { getLayout } from "@/lib/layouts";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { StripPreview } from "@/components/strip/StripPreview";
import { BorderPicker } from "./BorderPicker";
import { EcopyPanel } from "./EcopyPanel";
import { FilterChips } from "./FilterChips";
import { PhotoThumb } from "./PhotoThumb";
import { StickerLayer } from "./StickerLayer";
import { StickerTray } from "./StickerTray";

interface ReviewStepProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
  event?: EventConfig | null;
  logo?: EventLogo | null;
  onNextGuest?: () => void;
}

export function ReviewStep({ state, dispatch, event = null, logo = null, onNextGuest }: ReviewStepProps) {
  const { t } = useLang();
  const layout = getLayout(state.layoutId ?? "4-portrait");
  const template = getTemplate(state.templateSlug ?? "banderitas");
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const stamp = formatStampDate();
  const dateText = useMemo(() => eventDateLine(event, state.showDate ? stamp : null), [event, state.showDate, stamp]);
  const caption = eventCaption(event, state.caption);
  const previewW = layout.orientation === "landscape" ? 620 : layout.width === 600 ? 230 : 400;
  const firstPhoto = state.photos.find((p) => p !== null) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="flex flex-col items-center gap-3 lg:sticky lg:top-28">
        <div className="relative mx-auto max-w-full" style={{ width: previewW }}>
          <StripPreview
            layoutId={layout.id}
            templateSlug={template.slug}
            photos={state.photos}
            filterId={state.filterId}
            caption={caption}
            dateText={dateText}
            hearts={state.hearts}
            logo={logo}
            borderColor={state.borderColor}
            topLine={event?.topLine ?? ""}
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
              onClick={() => {
                setSelectedSticker(null);
                dispatch({ type: "retake", index: i });
              }}
              className="group absolute flex items-center justify-center rounded-lg focus-visible:outline-offset-0"
              style={{
                left: `${(s.x / layout.width) * 100}%`,
                top: `${(s.y / layout.height) * 100}%`,
                width: `${(s.w / layout.width) * 100}%`,
                height: `${(s.h / layout.height) * 100}%`,
              }}
              aria-label={t("cam.retakeN", { n: i + 1 })}
            >
              <span className="rounded-full bg-plum/80 px-3 py-1.5 text-xs font-bold text-cream opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {t("rev.retake")}
              </span>
            </button>
          ))}
          <StickerLayer layout={layout} stickers={state.stickers} selectedId={selectedSticker} onSelect={setSelectedSticker} dispatch={dispatch} />
        </div>
        <p className="text-center text-sm text-plum-soft">{t("rev.tapRetake")}</p>
      </div>

      <div className="flex flex-col gap-5">
        <section aria-labelledby="personalize-heading" className="rounded-3xl border border-plum/10 bg-paper/90 p-5 shadow-card">
          <h3 id="personalize-heading" className="font-display text-xl font-semibold text-plum">
            {t("rev.makeItYours")}
          </h3>

          <label htmlFor="caption" className="mt-4 block text-sm font-semibold text-plum">
            {t("rev.caption")} <span className="font-normal text-plum-soft">{t("rev.optional")}</span>
          </label>
          <input
            id="caption"
            type="text"
            value={state.caption}
            maxLength={MAX_CAPTION_LENGTH}
            placeholder={event?.name || `e.g. Maria & Jose · ${template.caption.defaultText}`}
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
            {t("rev.dateStamp", { date: stamp })}
          </label>

          <h4 className="mb-3 mt-5 text-sm font-semibold text-plum">{t("cam.filter")}</h4>
          <FilterChips
            value={state.filterId}
            onChange={(filterId) => dispatch({ type: "selectFilter", filterId })}
            renderMedia={() => (firstPhoto ? <PhotoThumb photo={firstPhoto} width={64} height={64} label="" className="h-full w-full" /> : null)}
          />
          {state.filterId === "inlove" && (
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 text-sm text-plum">
              <input
                type="checkbox"
                checked={state.hearts}
                onChange={(e) => dispatch({ type: "setHearts", hearts: e.target.checked })}
                className="h-4 w-4 accent-terracotta-deep"
              />
              {t("cam.hearts")}
            </label>
          )}

          <BorderPicker value={state.borderColor} dispatch={dispatch} />

          <StickerTray stickers={state.stickers} selectedId={selectedSticker} onSelect={setSelectedSticker} dispatch={dispatch} />

          <label htmlFor="template-select" className="mt-5 block text-sm font-semibold text-plum">
            {t("rev.template")}
          </label>
          <select
            id="template-select"
            value={template.slug}
            onChange={(e) => {
              const next = getTemplate(e.target.value);
              dispatch({ type: "selectTemplate", templateSlug: next.slug, recommendedFilter: next.recommendedFilter });
            }}
            className="mt-1.5 w-full rounded-2xl border-2 border-plum/15 bg-cream px-4 py-2.5 font-semibold text-plum focus:border-terracotta-deep focus:outline-none"
          >
            {TEMPLATES.map((tp) => (
              <option key={tp.slug} value={tp.slug}>
                {tp.name} · {tp.featured ? "Main" : tp.category}
              </option>
            ))}
          </select>
        </section>

        <EcopyPanel state={state} dispatch={dispatch} caption={caption} dateText={dateText} logo={logo} topLine={event?.topLine ?? ""} onNextGuest={onNextGuest} />
      </div>
    </div>
  );
}
