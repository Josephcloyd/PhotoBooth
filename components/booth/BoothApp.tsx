"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { boothReducer, canAdvance, canReach, initialBoothState, type BoothState } from "@/lib/booth/reducer";
import { useSessionPersistence } from "@/lib/booth/useSessionPersistence";
import type { EventLogo } from "@/lib/canvas/composeStrip";
import { parseEventParams, type EventConfig } from "@/lib/event/config";
import { loadLogo } from "@/lib/event/logoStore";
import { useFullscreen, useIdleReset, useWakeLock } from "@/lib/event/useKiosk";
import type { BoothKey } from "@/lib/i18n/booth";
import { LangProvider, useLang } from "@/lib/i18n/useLang";
import { findTemplate, parseTemplateSlug } from "@/lib/templates";
import { Button } from "@/components/ui/Button";
import { PoweredBy } from "@/components/site/PoweredBy";
import { IdleOverlay, ResumeBanner } from "./BoothNotices";
import { CameraStep } from "./CameraStep";
import { LangToggle } from "./LangToggle";
import { LayoutStep } from "./LayoutStep";
import { ReviewStep } from "./ReviewStep";
import { Stepper } from "./Stepper";
import { TemplateStep } from "./TemplateStep";

interface Preset {
  templateSlug: string | null;
  layoutId: string | null;
}

/** Fresh booth state, honouring a preselected template and/or layout. */
function initBooth(preset: Preset): BoothState {
  let s = initialBoothState({ templateSlug: preset.templateSlug });
  const t = findTemplate(preset.templateSlug);
  if (t) s = boothReducer(s, { type: "selectTemplate", templateSlug: t.slug, recommendedFilter: t.recommendedFilter });
  if (preset.layoutId) s = boothReducer(s, { type: "selectLayout", layoutId: preset.layoutId });
  // With both chosen by the host, guests go straight to the camera.
  if (preset.layoutId && t) s = boothReducer(s, { type: "goTo", step: "camera" });
  return s;
}

const noopDispatch = () => undefined;
const noopRef = { current: null };

/**
 * Server-rendered first screen shown while the booth's JavaScript loads. It's
 * the real layout step (just not interactive yet), so the page paints
 * complete immediately and nothing shifts when it becomes interactive.
 */
export function BoothFallback() {
  return (
    <div aria-busy="true">
      <BoothBody
        state={initialBoothState()}
        dispatch={noopDispatch}
        event={null}
        logo={null}
        headingRef={noopRef}
        onCapturing={noopDispatch}
        resume={null}
      />
    </div>
  );
}

export function BoothApp() {
  return (
    <LangProvider>
      <Booth />
    </LangProvider>
  );
}

function Booth() {
  const params = useSearchParams();
  const event = useMemo(() => parseEventParams(params), [params]);
  const preset = useMemo<Preset>(
    // Event mode: every guest picks their own template and layout, so no preset.
    () => ({ templateSlug: event ? null : parseTemplateSlug(params.get("template")), layoutId: null }),
    [event, params],
  );
  const [state, dispatch] = useReducer(boothReducer, preset, initBooth);
  const persistence = useSessionPersistence(state, dispatch, !event);
  const [capturing, setCapturing] = useState(false);
  const [logo, setLogo] = useState<EventLogo | null>(null);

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

  useEffect(() => {
    if (!event) return;
    let alive = true;
    void loadLogo().then((l) => alive && setLogo(l));
    return () => {
      alive = false;
    };
  }, [event]);

  const reset = useCallback(() => dispatch({ type: "restore", state: initBooth(preset) }), [preset]);
  const fresh = useMemo(() => initBooth(preset), [preset]);
  const hasProgress = state.step !== fresh.step || state.photos.some((p) => p !== null);

  useWakeLock(Boolean(event));
  useEffect(() => {
    if (!event) return;
    document.body.setAttribute("data-kiosk", "1");
    return () => document.body.removeAttribute("data-kiosk");
  }, [event]);
  const idle = useIdleReset({ enabled: Boolean(event) && hasProgress, seconds: event?.idleSeconds ?? 60, paused: capturing, onIdle: reset });

  const content = (
    <BoothBody
      state={state}
      dispatch={dispatch}
      event={event}
      logo={logo}
      headingRef={headingRef}
      onCapturing={setCapturing}
      onNextGuest={event ? reset : undefined}
      resume={
        persistence.resumable ? (
          <ResumeBanner
            photoCount={persistence.resumable.photos.filter((p) => p !== null).length}
            onResume={persistence.resume}
            onDiscard={persistence.discard}
          />
        ) : null
      }
    />
  );

  if (!event) return content;

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-cream bg-[image:var(--paper-grain)]">
      <EventHeader event={event} />
      {content}
      <footer className="pb-6">
        <PoweredBy linked={false} className="text-center" />
      </footer>
      {idle.remaining !== null && <IdleOverlay remaining={idle.remaining} onStay={idle.poke} />}
    </div>
  );
}

function EventHeader({ event }: { event: EventConfig }) {
  const fs = useFullscreen();
  const [confirmExit, setConfirmExit] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-plum/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-script text-2xl leading-tight text-terracotta-deep">{event.name || "Barrio Fiesta Booth"}</p>
          {event.hashtag && <p className="text-xs font-bold tracking-wider text-plum-soft">{event.hashtag}</p>}
        </div>
        <div className="flex items-center gap-2">
          <LangToggle />
          {fs.supported && (
            <Button size="sm" variant="secondary" onClick={() => void fs.toggle()}>
              {fs.isFullscreen ? "Exit full screen" : "Full screen"}
            </Button>
          )}
          {confirmExit ? (
            <span className="flex items-center gap-1 text-xs">
              <Link href="/event" className="rounded-full bg-plum px-3 py-2 font-bold text-cream">
                Exit event mode
              </Link>
              <button type="button" onClick={() => setConfirmExit(false)} className="px-2 py-2 font-bold text-plum-soft">
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmExit(true)} className="rounded-full px-3 py-2 text-xs font-semibold text-plum-soft hover:bg-plum/5">
              Host<span className="sr-only"> menu: exit event mode</span>
              <span aria-hidden="true"> ⚙</span>
            </button>
          )}
        </div>
      </div>
      <div className="bunting-strip" aria-hidden="true" />
    </header>
  );
}

interface BoothBodyProps {
  state: BoothState;
  dispatch: React.Dispatch<Parameters<typeof boothReducer>[1]>;
  event: EventConfig | null;
  logo: EventLogo | null;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onCapturing: (v: boolean) => void;
  onNextGuest?: () => void;
  resume: React.ReactNode;
}

function BoothBody({ state, dispatch, event, logo, headingRef, onCapturing, onNextGuest, resume }: BoothBodyProps) {
  const { t } = useLang();
  const showNext = state.step === "layout" || state.step === "template";

  return (
    <div className="mx-auto min-h-[100svh] max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      {!event && (
        <div className="mb-4 flex justify-end">
          <LangToggle />
        </div>
      )}
      <Stepper current={state.step} isReachable={(s) => canReach(state, s)} onSelect={(step) => dispatch({ type: "goTo", step })} />
      {resume}

      <header className="mx-auto mt-8 max-w-2xl text-center">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-3xl font-semibold text-plum focus:outline-none sm:text-4xl">
          {t(`${state.step}.title` as BoothKey)}
        </h1>
        <p className="mt-2 text-plum-soft">{t(`${state.step}.sub` as BoothKey)}</p>
      </header>

      <div className="mt-8">
        {state.step === "layout" && <LayoutStep selected={state.layoutId} onSelect={(layoutId) => dispatch({ type: "selectLayout", layoutId })} />}
        {state.step === "template" && state.layoutId && (
          <TemplateStep
            layoutId={state.layoutId}
            selected={state.templateSlug}
            onSelect={(tp) => dispatch({ type: "selectTemplate", templateSlug: tp.slug, recommendedFilter: tp.recommendedFilter })}
          />
        )}
        {state.step === "camera" && <CameraStep state={state} dispatch={dispatch} onRunningChange={onCapturing} eventMode={Boolean(event)} />}
        {state.step === "review" && <ReviewStep state={state} dispatch={dispatch} event={event} logo={logo} onNextGuest={onNextGuest} />}
      </div>

      {showNext && (
        <div className="sticky bottom-3 z-30 mx-auto mt-10 flex max-w-2xl items-center justify-between gap-3 rounded-full border border-plum/10 bg-paper/95 p-2 shadow-card backdrop-blur">
          <Button variant="ghost" onClick={() => dispatch({ type: "back" })} disabled={state.step === "layout"}>
            {t("nav.back")}
          </Button>
          <Button onClick={() => dispatch({ type: "next" })} disabled={!canAdvance(state)}>
            {state.step === "template" ? t("nav.openCamera") : t("nav.next")}
          </Button>
        </div>
      )}
    </div>
  );
}
