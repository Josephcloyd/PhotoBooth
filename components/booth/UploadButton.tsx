"use client";

import { useRef, useState, type Dispatch } from "react";
import type { BoothAction, BoothState } from "@/lib/booth/reducer";
import { fileToPhoto, UploadError } from "@/lib/booth/capture";
import { buttonClasses } from "@/components/ui/Button";
import { useLang } from "@/lib/i18n/useLang";

interface UploadButtonProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
  onMessage: (msg: string | null) => void;
  prominent?: boolean;
}

/** Fallback when there's no camera: fills empty slots (or the retake slot) from files. */
export function UploadButton({ state, dispatch, onMessage, prominent = false }: UploadButtonProps) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const targets = (() => {
    if (state.retakeIndex !== null) return [state.retakeIndex];
    const empty = state.photos.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
    return empty.length ? empty : state.photos.map((_, i) => i);
  })();

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    onMessage(null);
    const list = Array.from(files).slice(0, targets.length);
    const problems: string[] = [];
    let filled = 0;
    for (const file of list) {
      try {
        const photo = await fileToPhoto(file);
        dispatch({ type: "capture", index: targets[filled], photo });
        filled++;
      } catch (err: unknown) {
        problems.push(err instanceof UploadError ? err.message : `Couldn't use "${file.name}".`);
      }
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
    if (problems.length) onMessage(problems.join(" "));
    else if (filled < targets.length) onMessage(`Added ${filled} photo${filled === 1 ? "" : "s"}. Pick ${targets.length - filled} more to finish your strip.`);
    if (filled === targets.length && state.retakeIndex === null) dispatch({ type: "finishCapture" });
  }

  const label = state.retakeIndex !== null ? t("cam.uploadOne") : t("cam.upload");
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={state.retakeIndex === null}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className={prominent ? buttonClasses("primary", "sm") : buttonClasses("ghost", "sm")}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
        </svg>
        {busy ? t("cam.uploading") : label}
        {state.retakeIndex === null && targets.length > 1 && <span className="sr-only"> (choose up to {targets.length})</span>}
      </button>
    </>
  );
}
