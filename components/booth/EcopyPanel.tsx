"use client";

import { useEffect, useState, useSyncExternalStore, type Dispatch } from "react";
import type { BoothAction, BoothState } from "@/lib/booth/reducer";
import { getLayout } from "@/lib/layouts";
import { getTemplate } from "@/lib/templates";
import { loadStripAssets } from "@/lib/canvas/assets";
import { renderStrip, type EventLogo } from "@/lib/canvas/composeStrip";
import { canvasToBlob, downloadBlob, twoUpSheet } from "@/lib/canvas/exporters";
import { canShareFiles, photosZip, shareFiles, stripJpeg, stripPng } from "@/lib/ecopy";
import { stripGif } from "@/lib/ecopy/gif";
import { useLang } from "@/lib/i18n/useLang";
import { Button } from "@/components/ui/Button";

interface EcopyPanelProps {
  state: BoothState;
  dispatch: Dispatch<BoothAction>;
  /** Caption as it appears on the strip (guest text or event name). */
  caption: string;
  dateText: string | null;
  logo?: EventLogo | null;
  topLine?: string;
  /** Event mode: replaces "Take another" with a one-tap reset for the next guest. */
  onNextGuest?: () => void;
}

const noopSubscribe = () => () => undefined;
let shareProbe: boolean | null = null;
/** Probe with a tiny file: file-sharing support differs between browsers and OSes. */
function probeShare(): boolean {
  if (shareProbe === null) shareProbe = canShareFiles([new File(["x"], "probe.jpg", { type: "image/jpeg" })]);
  return shareProbe;
}

type Job = "png" | "jpg" | "zip" | "gif" | "share" | "print" | null;

interface PrintJob {
  url: string;
  size: string;
}

export function EcopyPanel({ state, dispatch, caption, dateText, logo = null, topLine = "", onNextGuest }: EcopyPanelProps) {
  const { t } = useLang();
  const layout = getLayout(state.layoutId ?? "4-portrait");
  const template = getTemplate(state.templateSlug ?? "banderitas");
  const [job, setJob] = useState<Job>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [twoUp, setTwoUp] = useState(true);
  const shareSupported = useSyncExternalStore(noopSubscribe, probeShare, () => false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [print, setPrint] = useState<PrintJob | null>(null);

  useEffect(() => {
    if (!print) return;
    const done = () => {
      URL.revokeObjectURL(print.url);
      setPrint(null);
    };
    window.addEventListener("afterprint", done, { once: true });
    return () => window.removeEventListener("afterprint", done);
  }, [print]);

  async function renderFull(): Promise<HTMLCanvasElement> {
    const assets = await loadStripAssets();
    return renderStrip({
      layout,
      template,
      photos: state.photos,
      filterId: state.filterId,
      caption,
      dateText,
      hearts: state.hearts,
      scale: 1,
      assets,
      logo,
      stickers: state.stickers,
      borderColor: state.borderColor,
      topLine,
    });
  }

  async function run(kind: Exclude<Job, null>, task: () => Promise<string>) {
    setJob(kind);
    setError(null);
    setStatus(t("eco.working"));
    try {
      setStatus(await task());
    } catch (err: unknown) {
      setStatus("");
      setError(err instanceof Error && err.message ? err.message : t("eco.error"));
    } finally {
      setJob(null);
    }
  }

  const downloadPng = () =>
    run("png", async () => {
      const file = await stripPng(await renderFull());
      downloadBlob(file, file.name);
      return t("eco.savedPng");
    });

  const downloadJpg = () =>
    run("jpg", async () => {
      const file = await stripJpeg(await renderFull());
      downloadBlob(file, file.name);
      return t("eco.savedJpg");
    });

  const downloadZip = () =>
    run("zip", async () => {
      const file = await photosZip(state.photos, state.filterId);
      downloadBlob(file, file.name);
      return t("eco.savedZip");
    });

  const downloadGif = () =>
    run("gif", async () => {
      const { fonts } = await loadStripAssets();
      const file = await stripGif({ layout, template, photos: state.photos, filterId: state.filterId, caption, fonts });
      downloadBlob(file, file.name);
      return t("eco.savedGif");
    });

  const share = () =>
    run("share", async () => {
      const file = await stripJpeg(await renderFull());
      const result = await shareFiles([file], "Made at Barrio Fiesta Booth 🎉");
      if (result === "unsupported") {
        downloadBlob(file, file.name);
        return t("eco.shareFallback");
      }
      return result === "shared" ? t("eco.shared") : "";
    });

  const doPrint = () =>
    run("print", async () => {
      const strip = await renderFull();
      const useTwoUp = layout.printTwoUp && twoUp;
      const canvas = useTwoUp ? twoUpSheet(strip) : strip;
      const blob = await canvasToBlob(canvas, "image/png");
      const size = useTwoUp ? "4in 6in" : layout.inches === "2x6" ? "2in 6in" : layout.orientation === "portrait" ? "4in 6in" : "6in 4in";
      setPrint({ url: URL.createObjectURL(blob), size });
      return t("eco.printing");
    });

  const busy = job !== null;
  const label = (kind: Exclude<Job, null>, text: string) => (job === kind ? t("eco.preparing") : text);

  return (
    <section aria-labelledby="ecopy-heading" className="rounded-3xl border-2 border-gold/50 bg-gradient-to-br from-paper to-gold-soft/50 p-5 shadow-card">
      <h3 id="ecopy-heading" className="font-display text-xl font-semibold text-plum">
        {t("eco.get")} <span className="font-script text-3xl font-normal text-terracotta-deep">{t("eco.ecopy")}</span>
      </h3>
      <p className="mt-1 text-sm text-plum-soft">{t("eco.note")}</p>

      <div className="mt-4 grid gap-2.5">
        <Button onClick={downloadPng} disabled={busy} className="w-full">
          <DownloadIcon /> {label("png", t("eco.png"))}
        </Button>
        {shareSupported && (
          <Button variant="secondary" onClick={share} disabled={busy} className="w-full">
            <ShareIcon /> {label("share", t("eco.share"))}
          </Button>
        )}
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" size="sm" onClick={downloadJpg} disabled={busy} className="px-2">
            {label("jpg", t("eco.jpg"))}
          </Button>
          <Button variant="secondary" size="sm" onClick={downloadGif} disabled={busy} className="px-2">
            {label("gif", t("eco.gif"))}
          </Button>
          <Button variant="secondary" size="sm" onClick={downloadZip} disabled={busy} className="px-2">
            {label("zip", t("eco.zip"))}
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={doPrint} disabled={busy} className="w-full">
          <PrintIcon /> {label("print", t("eco.print"))}
        </Button>
        {layout.printTwoUp && (
          <label className="flex cursor-pointer items-center gap-2 px-1 text-sm text-plum">
            <input type="checkbox" checked={twoUp} onChange={(e) => setTwoUp(e.target.checked)} className="h-4 w-4 accent-terracotta-deep" />
            {t("eco.twoUp")}
          </label>
        )}
      </div>

      <p className="mt-3 min-h-5 text-sm text-sage-deep" role="status" aria-live="polite">
        {status}
      </p>
      {error && (
        <p role="alert" className="mt-1 rounded-xl bg-rose-soft/70 px-3 py-2 text-sm text-plum">
          {error}
        </p>
      )}
      {!shareSupported && <p className="mt-2 text-xs leading-relaxed text-plum-soft">{t("eco.tipPhone")}</p>}

      <div className="mt-4 border-t border-plum/10 pt-4">
        {onNextGuest ? (
          <Button size="lg" onClick={onNextGuest} className="w-full">
            {t("eco.nextGuest")}
          </Button>
        ) : confirmReset ? (
          <div className="flex flex-col gap-2" role="group" aria-label={t("eco.takeAnother")}>
            <p className="text-sm text-plum">{t("eco.confirmReset")}</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => dispatch({ type: "takeAnother" })}>
                {t("eco.yesAnother")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                {t("eco.keep")}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)} className="w-full">
            {t("eco.takeAnother")}
          </Button>
        )}
      </div>

      {print && (
        <div className="print-only" aria-hidden="true">
          <style>{`@page { size: ${print.size}; margin: 0; }`}</style>
          {/* eslint-disable-next-line @next/next/no-img-element -- on-device blob for printing */}
          <img src={print.url} alt="" onLoad={() => window.print()} />
        </div>
      )}
    </section>
  );
}

const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />
  </svg>
);
const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);
const PrintIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" />
  </svg>
);
