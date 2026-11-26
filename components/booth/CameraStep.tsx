"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type Dispatch } from "react";
import type { BoothAction, BoothState } from "@/lib/booth/reducer";
import { captureFrame } from "@/lib/booth/capture";
import { CAMERA_ERROR_COPY, useCamera } from "@/lib/booth/useCamera";
import { useCaptureSequence, type CountdownSeconds } from "@/lib/booth/useCaptureSequence";
import { getLayout } from "@/lib/layouts";
import { Button } from "@/components/ui/Button";
import { FilteredFrame } from "@/components/strip/FilteredFrame";
import { CameraControls } from "./CameraControls";
import { FilterChips } from "./FilterChips";
import { LiveVideo } from "./LiveVideo";
import { ShotTray } from "./ShotTray";
import { UploadButton } from "./UploadButton";

interface CameraStepProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
}

export function CameraStep({ state, dispatch }: CameraStepProps) {
  const layout = getLayout(state.layoutId ?? "4-portrait");
  const camera = useCamera();
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [seconds, setSeconds] = useState<CountdownSeconds>(3);
  const [mirror, setMirror] = useState(true);
  const [sound, setSound] = useState(true);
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
    capture: (index) => {
      const video = videoRef.current;
      if (!video) throw new Error("The camera isn't ready yet.");
      dispatch({ type: "capture", index, photo: captureFrame(video, mirrored) });
    },
    onDone: () => dispatch({ type: "finishCapture" }),
    onError: setMessage,
  });

  const total = state.photos.length;
  const missing = state.photos.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
  const targets = state.retakeIndex !== null ? [state.retakeIndex] : missing.length ? missing : state.photos.map((_, i) => i);
  const activeIndex = sequence.current ?? targets[0] ?? 0;
  const slot = layout.slots[activeIndex] ?? layout.slots[0];
  const captured = total - missing.length;

  useEffect(() => {
    if (!sequence.running) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && sequence.cancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sequence]);

  const startLabel =
    state.retakeIndex !== null ? `Retake photo ${state.retakeIndex + 1}` : missing.length === total ? "Start" : missing.length ? "Continue" : "Retake all";

  const progressText =
    state.retakeIndex !== null ? `Retaking shot ${state.retakeIndex + 1} of ${total}` : `Shot ${Math.min(activeIndex + 1, total)} of ${total}`;

  const cameraError = camera.status === "error" && camera.error ? CAMERA_ERROR_COPY[camera.error] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-full max-w-xl">
          <p className="mb-2 flex items-center justify-between text-sm font-bold text-plum" aria-live="polite">
            <span>{progressText}</span>
            <span className="text-plum-soft">{captured}/{total} captured</span>
          </p>
          <div
            className={`relative mx-auto overflow-hidden rounded-[1.75rem] border-[6px] border-paper shadow-card ${cameraError ? "bg-rose-soft" : "bg-plum/90"}`}
            style={
              cameraError
                ? { width: "100%" }
                : { aspectRatio: `${slot.w} / ${slot.h}`, width: `min(100%, calc(62vh * ${(slot.w / slot.h).toFixed(4)}))` }
            }
          >
            {cameraError ? (
              <div role="alert" className="flex min-h-[16rem] flex-col items-center justify-center gap-3 p-6 text-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A8432E" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                  <circle cx="12" cy="13" r="4" />
                  <path d="M3 3l18 18" />
                </svg>
                <h3 className="font-display text-xl font-semibold text-plum">{cameraError.title}</h3>
                <p className="max-w-sm text-sm text-plum-soft">{cameraError.body}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {camera.error !== "insecure" && camera.error !== "notfound" && (
                    <Button size="sm" variant="secondary" onClick={() => void camera.start()}>
                      Try again
                    </Button>
                  )}
                  <UploadButton state={state} dispatch={dispatch} onMessage={setMessage} prominent />
                </div>
              </div>
            ) : (
              <FilteredFrame
                filterId={state.filterId}
                className="h-full w-full"
                mediaStyle={mirrored ? { transform: "scaleX(-1)" } : undefined}
              >
                <LiveVideo
                  stream={camera.stream}
                  videoRef={videoRef}
                  className="h-full w-full object-cover"
                  label="Live camera preview"
                />
              </FilteredFrame>
            )}
            {camera.status === "starting" && (
              <div className="absolute inset-0 flex items-center justify-center text-cream" role="status">
                <span className="animate-pulse font-display text-lg">Waking up the camera…</span>
              </div>
            )}
            {state.filterId === "inlove" && state.hearts && !cameraError && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-3 flex justify-around text-2xl text-rose">
                <span className="animate-bounce">♥</span>
                <span className="animate-bounce [animation-delay:300ms]">✦</span>
                <span className="animate-bounce [animation-delay:600ms]">♥</span>
              </div>
            )}

            <AnimatePresence>
              {sequence.count !== null && (
                <motion.div
                  key={`${sequence.current}-${sequence.count}`}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <span className="font-display text-[7rem] font-bold leading-none text-cream drop-shadow-[0_4px_20px_rgba(59,35,64,0.6)] sm:text-[9rem]">
                    {sequence.count}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
            {sequence.flash > 0 && (
              <div
                key={sequence.flash}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white"
                style={{ animation: "flash 420ms ease-out forwards" }}
              />
            )}
          </div>
          <p className="sr-only" aria-live="assertive">
            {sequence.count !== null ? `${sequence.count}` : ""}
          </p>
        </div>

        <ShotTray layoutId={layout.id} photos={state.photos} activeIndex={sequence.running ? activeIndex : null} />

        <div className="flex flex-wrap items-center justify-center gap-3">
          {sequence.running ? (
            <Button variant="secondary" size="lg" onClick={sequence.cancel}>
              Stop
            </Button>
          ) : cameraError ? null : (
            <Button size="lg" onClick={() => void sequence.start(targets)} disabled={camera.status !== "ready"}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              {camera.status === "ready" ? startLabel : "Starting camera…"}
            </Button>
          )}
          {!cameraError && !sequence.running && <UploadButton state={state} dispatch={dispatch} onMessage={setMessage} />}
        </div>
        {sequence.running ? (
          <p className="text-xs text-plum-soft">Press Esc or Stop to cancel the countdown.</p>
        ) : (
          <button type="button" onClick={() => dispatch({ type: "back" })} className="text-sm font-semibold text-plum-soft underline-offset-4 hover:text-plum hover:underline">
            ← Change template
          </button>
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
            Filter
          </h3>
          <FilterChips
            value={state.filterId}
            onChange={(filterId) => dispatch({ type: "selectFilter", filterId })}
            mirror={mirrored}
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
              Floating heart sparkles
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
          canSwitch={camera.canSwitch}
          onSwitch={() => void camera.switchCamera()}
          disabled={sequence.running}
        />
      </aside>
    </div>
  );
}
