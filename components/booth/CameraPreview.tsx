"use client";

import { AnimatePresence, LazyMotion, m, useReducedMotion } from "framer-motion";
import type { Dispatch, RefObject } from "react";
import type { BoothAction, BoothState } from "@/lib/booth/reducer";
import type { useCamera } from "@/lib/booth/useCamera";
import type { BoothKey } from "@/lib/i18n/booth";
import { useLang } from "@/lib/i18n/useLang";
import type { Rect } from "@/lib/layouts";
import { Button } from "@/components/ui/Button";
import { FilteredFrame } from "@/components/strip/FilteredFrame";
import { LiveVideo } from "./LiveVideo";
import { UploadButton } from "./UploadButton";

interface CameraPreviewProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
  camera: ReturnType<typeof useCamera>;
  videoRef: RefObject<HTMLVideoElement | null>;
  slot: Rect;
  mirrored: boolean;
  count: number | null;
  countKey: string;
  flash: number;
  onMessage: (m: string | null) => void;
}

const loadMotion = () => import("./motionFeatures").then((mod) => mod.default);

/** The framed live preview (matching the slot's crop), countdown, flash, and camera errors. */
export function CameraPreview(props: CameraPreviewProps) {
  const { state, dispatch, camera, videoRef, slot, mirrored, count, countKey, flash, onMessage } = props;
  const { t } = useLang();
  const reduce = useReducedMotion();
  const error = camera.status === "error" ? camera.error : null;

  return (
    <>
      <div
        className={`relative mx-auto overflow-hidden rounded-[1.75rem] border-[6px] border-paper shadow-card ${error ? "bg-rose-soft" : "bg-plum/90"}`}
        style={
          error
            ? { width: "100%" }
            : { aspectRatio: `${slot.w} / ${slot.h}`, width: `min(100%, calc(62vh * ${(slot.w / slot.h).toFixed(4)}))` }
        }
      >
        {error ? (
          <div role="alert" className="flex min-h-[16rem] flex-col items-center justify-center gap-3 p-6 text-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A8432E" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="4" />
              <path d="M3 3l18 18" />
            </svg>
            <h3 className="font-display text-xl font-semibold text-plum">{t(`err.${error}.title` as BoothKey)}</h3>
            <p className="max-w-sm text-sm text-plum-soft">{t(`err.${error}.body` as BoothKey)}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {error !== "insecure" && error !== "notfound" && (
                <Button size="sm" variant="secondary" onClick={() => void camera.start()}>
                  {t("cam.tryAgain")}
                </Button>
              )}
              <UploadButton state={state} dispatch={dispatch} onMessage={onMessage} prominent />
            </div>
          </div>
        ) : (
          <FilteredFrame filterId={state.filterId} className="h-full w-full" mediaStyle={mirrored ? { transform: "scaleX(-1)" } : undefined}>
            <LiveVideo stream={camera.stream} videoRef={videoRef} className="h-full w-full object-cover" label="Live camera preview" />
          </FilteredFrame>
        )}
        {camera.status === "starting" && (
          <div className="absolute inset-0 flex items-center justify-center text-cream" role="status">
            <span className="animate-pulse font-display text-lg">{t("cam.waking")}</span>
          </div>
        )}
        {state.filterId === "inlove" && state.hearts && !error && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-3 flex justify-around text-2xl text-rose">
            <span className="animate-bounce">♥</span>
            <span className="animate-bounce [animation-delay:300ms]">✦</span>
            <span className="animate-bounce [animation-delay:600ms]">♥</span>
          </div>
        )}
        <LazyMotion features={loadMotion} strict>
        <AnimatePresence>
          {count !== null && (
            <m.div
              key={countKey}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="font-display text-[7rem] font-bold leading-none text-cream drop-shadow-[0_4px_20px_rgba(59,35,64,0.6)] sm:text-[9rem]">
                {count}
              </span>
            </m.div>
          )}
        </AnimatePresence>
        </LazyMotion>
        {flash > 0 && (
          <div key={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white" style={{ animation: "flash 420ms ease-out forwards" }} />
        )}
      </div>
      <p className="sr-only" aria-live="assertive">
        {count !== null ? `${count}` : ""}
      </p>
    </>
  );
}
