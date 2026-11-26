"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch } from "react";
import type { BoothAction, BoothState } from "@/lib/booth/reducer";
import { capturePhoto } from "@/lib/booth/capture";
import { useCamera } from "@/lib/booth/useCamera";
import { useCaptureSequence, type CountdownSeconds } from "@/lib/booth/useCaptureSequence";
import { useLang } from "@/lib/i18n/useLang";
import { getLayout } from "@/lib/layouts";
import { Button } from "@/components/ui/Button";
import { CameraControls } from "./CameraControls";
import { CameraPreview } from "./CameraPreview";
import { FilterChips } from "./FilterChips";
import { LiveVideo } from "./LiveVideo";
import { ShotTray } from "./ShotTray";
import { UploadButton } from "./UploadButton";

interface CameraStepProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
  /** Lets the shell pause idle-reset while a countdown is running. */
  onRunningChange?: (running: boolean) => void;
  /** Event mode defaults: longer countdown for groups, selfie light on. */
  eventMode?: boolean;
}

/** Keys a Bluetooth presentation clicker or keyboard can use to start shooting. */
const START_KEYS = new Set([" ", "Enter", "PageDown", "ArrowRight", "ArrowDown"]);

function isTypingTarget(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(el.tagName));
}

export function CameraStep({ state, dispatch, onRunningChange, eventMode = false }: CameraStepProps) {
  const { t } = useLang();
  const layout = getLayout(state.layoutId ?? "4-portrait");
  const camera = useCamera();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [seconds, setSeconds] = useState<CountdownSeconds>(eventMode ? 5 : 3);
  const [mirror, setMirror] = useState(true);
  const [sound, setSound] = useState(true);
  const [selfieLight, setSelfieLight] = useState(eventMode);
  const [message, setMessage] = useState<string | null>(null);

  const { start: startCamera } = camera;
  useEffect(() => {
    void startCamera("user");
  }, [startCamera]);

  const isSelfie = camera.facing === "user";
  const mirrored = mirror && isSelfie;

  const sequence = useCaptureSequence({
    seconds,
    sound,
    fillLight: selfieLight && isSelfie,
    capture: async (index) => {
      const video = videoRef.current;
      if (!video) throw new Error(t("cam.starting"));
      dispatch({ type: "capture", index, photo: await capturePhoto(video, camera.stream, mirrored) });
    },
    onDone: () => dispatch({ type: "finishCapture" }),
    onError: setMessage,
  });

  useEffect(() => {
    onRunningChange?.(sequence.running);
  }, [sequence.running, onRunningChange]);

  const total = state.photos.length;
  const missing = useMemo(() => state.photos.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0), [state.photos]);
  const targets = useMemo(
    () => (state.retakeIndex !== null ? [state.retakeIndex] : missing.length ? missing : state.photos.map((_, i) => i)),
    [state.retakeIndex, missing, state.photos],
  );
  const activeIndex = sequence.current ?? targets[0] ?? 0;
  const slot = layout.slots[activeIndex] ?? layout.slots[0];
  const captured = total - missing.length;
  const ready = camera.status === "ready";

  // Esc cancels a running countdown; Space / Enter / clicker keys start one.
  const { running, cancel, start } = sequence;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (running) {
        if (e.key === "Escape") cancel();
        return;
      }
      if (!ready || !START_KEYS.has(e.key) || isTypingTarget(e.target) || e.repeat) return;
      e.preventDefault();
      void start(targets);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, cancel, start, ready, targets]);

  const startLabel =
    state.retakeIndex !== null
      ? t("cam.retakeN", { n: state.retakeIndex + 1 })
      : missing.length === total
        ? t("cam.start")
        : missing.length
          ? t("cam.continue")
          : t("cam.retakeAll");

  const progressText =
    state.retakeIndex !== null
      ? t("cam.retaking", { n: state.retakeIndex + 1, total })
      : t("cam.shotOf", { n: Math.min(activeIndex + 1, total), total });

  const hasError = camera.status === "error" && camera.error !== null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-full max-w-xl">
          <p className="mb-2 flex items-center justify-between text-sm font-bold text-plum" aria-live="polite">
            <span>{progressText}</span>
            <span className="text-plum-soft">{t("cam.captured", { n: captured, total })}</span>
          </p>
          <CameraPreview
            state={state}
            dispatch={dispatch}
            camera={camera}
            videoRef={videoRef}
            slot={slot}
            mirrored={mirrored}
            count={sequence.count}
            countKey={`${sequence.current}-${sequence.count}`}
            flash={sequence.flash}
            onMessage={setMessage}
          />
        </div>

        <ShotTray layoutId={layout.id} photos={state.photos} activeIndex={sequence.running ? activeIndex : null} />

        <div className="flex flex-wrap items-center justify-center gap-3">
          {sequence.running ? (
            <Button variant="secondary" size="lg" onClick={sequence.cancel}>
              {t("cam.stop")}
            </Button>
          ) : hasError ? null : (
            <Button size="lg" onClick={() => void sequence.start(targets)} disabled={!ready}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              {ready ? startLabel : t("cam.starting")}
            </Button>
          )}
          {!hasError && !sequence.running && <UploadButton state={state} dispatch={dispatch} onMessage={setMessage} />}
        </div>
        {sequence.running ? (
          <p className="text-xs text-plum-soft">{t("cam.escHint")}</p>
        ) : (
          <div className="flex flex-col items-center gap-1">
            {ready && <p className="hidden text-xs text-plum-soft sm:block">{t("cam.keyHint")}</p>}
            {!eventMode && (
              <button type="button" onClick={() => dispatch({ type: "back" })} className="text-sm font-semibold text-plum-soft underline-offset-4 hover:text-plum hover:underline">
                {t("cam.changeTemplate")}
              </button>
            )}
          </div>
        )}
        {message && (
          <p role="alert" className="rounded-2xl bg-rose-soft/70 px-4 py-2 text-sm text-plum">
            {message}
          </p>
        )}
      </div>

      <aside className="flex flex-col gap-5 rounded-3xl border border-plum/10 bg-paper/90 p-5 shadow-card">
        <section aria-labelledby="filter-heading">
          <h3 id="filter-heading" className="mb-3 font-display text-lg font-semibold text-plum">
            {t("cam.filter")}
          </h3>
          <FilterChips
            value={state.filterId}
            onChange={(filterId) => dispatch({ type: "selectFilter", filterId })}
            mirror={mirrored && Boolean(camera.stream)}
            renderMedia={() =>
              camera.stream ? (
                <LiveVideo stream={camera.stream} className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- tiny local SVG sample for the chip
                <img src="/assets/samples/sample-1.svg" alt="" className="h-full w-full object-cover" />
              )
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
              {t("cam.hearts")}
            </label>
          )}
        </section>
        <CameraControls
          seconds={seconds}
          onSeconds={setSeconds}
          mirror={mirror}
          onMirror={setMirror}
          sound={sound}
          onSound={setSound}
          selfieLight={selfieLight}
          onSelfieLight={setSelfieLight}
          showSelfieLight={isSelfie}
          canSwitch={camera.canSwitch}
          onSwitch={() => void camera.switchCamera()}
          disabled={sequence.running}
        />
      </aside>

      {/* Selfie fill light: the whole screen glows white just before each front-camera shot */}
      {sequence.fill && <div aria-hidden="true" data-selfie-light="" className="fixed inset-0 z-[90] bg-white" />}
    </div>
  );
}
