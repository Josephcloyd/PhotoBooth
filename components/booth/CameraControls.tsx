"use client";

import { COUNTDOWN_OPTIONS, type CountdownSeconds } from "@/lib/booth/useCaptureSequence";
import { useLang } from "@/lib/i18n/useLang";

interface CameraControlsProps {
  seconds: CountdownSeconds;
  onSeconds: (s: CountdownSeconds) => void;
  mirror: boolean;
  onMirror: (v: boolean) => void;
  sound: boolean;
  onSound: (v: boolean) => void;
  selfieLight: boolean;
  onSelfieLight: (v: boolean) => void;
  showSelfieLight: boolean;
  canSwitch: boolean;
  onSwitch: () => void;
  disabled: boolean;
}

function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-2xl px-1 py-1.5 text-left text-sm font-semibold text-plum disabled:opacity-50"
    >
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-sage-deep" : "bg-plum/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </span>
    </button>
  );
}

export function CameraControls(props: CameraControlsProps) {
  const { t } = useLang();
  const { seconds, onSeconds, mirror, onMirror, sound, onSound, selfieLight, onSelfieLight, showSelfieLight, canSwitch, onSwitch, disabled } = props;
  return (
    <section aria-labelledby="settings-heading" className="flex flex-col gap-3">
      <h3 id="settings-heading" className="font-display text-lg font-semibold text-plum">
        {t("cam.settings")}
      </h3>
      <div>
        <p id="countdown-label" className="mb-2 text-sm font-semibold text-plum">
          {t("cam.countdown")}
        </p>
        <div role="radiogroup" aria-labelledby="countdown-label" className="grid grid-cols-3 gap-2">
          {COUNTDOWN_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={seconds === s}
              disabled={disabled}
              onClick={() => onSeconds(s)}
              className={`rounded-xl border-2 py-2 text-sm font-bold transition-colors disabled:opacity-50 ${
                seconds === s ? "border-plum bg-plum text-cream" : "border-plum/15 text-plum hover:border-plum/40"
              }`}
            >
              {s}s
            </button>
          ))}
        </div>
      </div>
      <Toggle label={t("cam.mirror")} checked={mirror} onChange={onMirror} disabled={disabled} />
      <Toggle label={t("cam.sound")} checked={sound} onChange={onSound} disabled={disabled} />
      {showSelfieLight && <Toggle label={t("cam.selfieLight")} checked={selfieLight} onChange={onSelfieLight} disabled={disabled} />}
      {canSwitch && (
        <button
          type="button"
          onClick={onSwitch}
          disabled={disabled}
          className="mt-1 flex items-center justify-center gap-2 rounded-2xl border-2 border-plum/15 py-2.5 text-sm font-bold text-plum hover:border-plum/40 disabled:opacity-50"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <path d="M9 13a3 3 0 0 1 5-2.2M15 13a3 3 0 0 1-5 2.2M14 9v2h-2M10 17v-2h2" />
          </svg>
          {t("cam.switch")}
        </button>
      )}
    </section>
  );
}
