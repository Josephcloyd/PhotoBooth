"use client";

import { useEffect, useRef } from "react";
import { useLang } from "@/lib/i18n/useLang";
import { Button } from "@/components/ui/Button";

interface ResumeBannerProps {
  photoCount: number;
  onResume: () => void;
  onDiscard: () => void;
}

export function ResumeBanner({ photoCount, onResume, onDiscard }: ResumeBannerProps) {
  const { t } = useLang();
  return (
    <div role="region" aria-labelledby="resume-title" className="mx-auto mt-6 flex max-w-2xl flex-col items-center gap-3 rounded-3xl border-2 border-gold/50 bg-gold-soft/60 p-4 text-center sm:flex-row sm:text-left">
      <div className="flex-1">
        <p id="resume-title" className="font-display text-lg font-semibold text-plum">
          {t("resume.title")}
        </p>
        <p className="text-sm text-plum-soft">{t("resume.body", { n: photoCount })}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onResume}>
          {t("resume.yes")}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDiscard}>
          {t("resume.no")}
        </Button>
      </div>
    </div>
  );
}

interface IdleOverlayProps {
  remaining: number;
  onStay: () => void;
}

/** Event mode: warns before resetting the booth for the next guest. */
export function IdleOverlay({ remaining, onStay }: IdleOverlayProps) {
  const { t } = useLang();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => btn.current?.focus(), []);
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title" aria-describedby="idle-body" className="fixed inset-0 z-[95] flex items-center justify-center bg-plum/60 p-6 backdrop-blur-sm">
      <div className="max-w-sm rounded-[2rem] bg-paper p-8 text-center shadow-card">
        <p id="idle-title" className="font-display text-2xl font-semibold text-plum">
          {t("idle.title")}
        </p>
        <p id="idle-body" className="mt-2 text-plum-soft" aria-live="polite">
          {t("idle.body", { n: remaining })}
        </p>
        <Button ref={btn} size="lg" className="mt-6" onClick={onStay}>
          {t("idle.stay")}
        </Button>
      </div>
    </div>
  );
}
