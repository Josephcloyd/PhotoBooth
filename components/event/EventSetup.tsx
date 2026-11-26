"use client";

import { useEffect, useRef, useState } from "react";
import type { EventLogo } from "@/lib/canvas/composeStrip";
import { formatStampDate } from "@/lib/canvas/exporters";
import {
  DEFAULT_IDLE_SECONDS,
  IDLE_OPTIONS,
  MAX_EVENT_NAME,
  MAX_TOP_LINE,
  cleanEventName,
  cleanTopLine,
  eventDateLine,
  normalizeHashtag,
  toEventQuery,
  type EventConfig,
} from "@/lib/event/config";
import { clearLogo, loadLogo, LogoError, saveLogo } from "@/lib/event/logoStore";

import { StripPreview } from "@/components/strip/StripPreview";
import { useSamplePhotos } from "@/components/strip/useSamplePhotos";
import { Button, ButtonLink } from "@/components/ui/Button";

const FIELD = "mt-1.5 w-full rounded-2xl border-2 border-plum/15 bg-cream px-4 py-2.5 text-plum focus:border-terracotta-deep focus:outline-none";

export function EventSetup() {
  const [name, setName] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [topLineInput, setTopLineInput] = useState("");
  const [idleSeconds, setIdleSeconds] = useState<number>(DEFAULT_IDLE_SECONDS);
  const [logo, setLogo] = useState<EventLogo | null>(null);
  const [logoMsg, setLogoMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    void loadLogo().then((l) => alive && setLogo(l));
    return () => {
      alive = false;
    };
  }, []);

  const config: EventConfig = {
    name: cleanEventName(name),
    hashtag: normalizeHashtag(tagInput),
    topLine: cleanTopLine(topLineInput),
    idleSeconds,
  };
  const href = `/booth?${toEventQuery(config)}`;
  // Preview on the main template; guests choose their own template and layout in the booth.
  const previewLayout = "4-portrait";
  const previewTemplate = "bario-fiesta";
  const samplePhotos = useSamplePhotos(4);
  const dateLine = eventDateLine(config, formatStampDate());

  async function onLogo(file: File | undefined) {
    if (!file) return;
    setLogoMsg(null);
    try {
      setLogo(await saveLogo(file));
      setLogoMsg("Logo saved on this device.");
    } catch (err: unknown) {
      setLogoMsg(err instanceof LogoError ? err.message : "Couldn't use that logo.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <form className="space-y-6 rounded-[2rem] border border-plum/10 bg-paper p-6 shadow-card sm:p-8" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="ev-name" className="text-sm font-semibold text-plum">
            Event name <span className="font-normal text-plum-soft">(shown as the caption)</span>
          </label>
          <input id="ev-name" className={FIELD} value={name} maxLength={MAX_EVENT_NAME} placeholder="Maria's 18th Birthday" onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ev-tag" className="text-sm font-semibold text-plum">
            Hashtag
          </label>
          <input id="ev-tag" className={FIELD} value={tagInput} placeholder="#MariaAt18" onChange={(e) => setTagInput(e.target.value)} aria-describedby="ev-tag-hint" />
          <p id="ev-tag-hint" className="mt-1 text-xs text-plum-soft">
            Will appear as <strong className="text-plum">{config.hashtag || "(none)"}</strong>
          </p>
        </div>

        <div>
          <label htmlFor="ev-credit" className="text-sm font-semibold text-plum">
            Top line <span className="font-normal text-plum-soft">(optional, small text at the top of every strip)</span>
          </label>
          <input
            id="ev-credit"
            className={FIELD}
            value={topLineInput}
            maxLength={MAX_TOP_LINE + 10}
            placeholder="BY: GETLAUNCH.PH"
            onChange={(e) => setTopLineInput(e.target.value)}
          />
        </div>

        <p className="rounded-2xl bg-gold-soft/60 px-4 py-3 text-sm text-plum">
          Guests choose their own <strong>layout</strong> and <strong>template</strong> once you start event mode.
        </p>

        <div>
          <label htmlFor="ev-idle" className="text-sm font-semibold text-plum">
            Reset for the next guest after
          </label>
          <select id="ev-idle" className={FIELD} value={idleSeconds} onChange={(e) => setIdleSeconds(Number(e.target.value))}>
            {IDLE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s < 60 ? `${s} seconds` : `${s / 60} minute${s === 60 ? "" : "s"}`} of no activity
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-plum">Logo (optional)</legend>
          <p className="mt-1 text-xs text-plum-soft">
            Shown at the top of every strip. Saved only on this device, so add it on each booth device. A PNG with a transparent background works best.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" className="sr-only" id="ev-logo" aria-label="Logo image file" tabIndex={-1} onChange={(e) => void onLogo(e.target.files?.[0])} />
            <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
              {logo ? "Change logo" : "Add logo"}
            </Button>
            {logo && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  void clearLogo();
                  setLogo(null);
                  setLogoMsg("Logo removed.");
                }}
              >
                Remove
              </Button>
            )}
            <p role="status" className="text-sm text-sage-deep">
              {logoMsg}
            </p>
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-plum/10 pt-6 sm:flex-row">
          <ButtonLink href={href} size="lg" className="flex-1">
            Start event mode
          </ButtonLink>
          <Button size="lg" variant="secondary" onClick={() => void copyLink()}>
            {copied ? "Link copied ✓" : "Copy setup link"}
          </Button>
        </div>
        <p className="text-xs text-plum-soft">
          The link saves everything except the logo. Bookmark it, or open it on the tablet or laptop you&apos;ll use as the booth.
        </p>
      </form>

      <aside className="space-y-6 lg:sticky lg:top-28">
        <div className="flex flex-col items-center rounded-[2rem] bg-gradient-to-b from-paper to-rose-soft/40 p-6 shadow-card">
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-plum-soft">Live preview</p>
          {samplePhotos ? (
            <StripPreview
              layoutId={previewLayout}
              templateSlug={previewTemplate}
              photos={samplePhotos}
              filterId="normal"
              caption={config.name}
              dateText={dateLine}
              logo={logo}
              topLine={config.topLine}
              width={130}
              debounceMs={250}
              lazy={false}
              alt="Preview of the event strip"
              className="rounded-md shadow-card"
            />
          ) : (
            <div className="h-64 w-40 animate-pulse rounded-md bg-rose-soft/60" role="img" aria-label="Loading preview" />
          )}
        </div>
        <div className="rounded-[2rem] border border-plum/10 bg-paper p-6 shadow-card">
          <h2 className="font-display text-xl font-semibold text-plum">Booth checklist</h2>
          <ul className="mt-3 space-y-2 text-sm text-plum-soft">
            {[
              "Plug the device in. Event mode keeps the screen awake.",
              "Tap “Full screen” once the booth opens.",
              "iPad: turn on Guided Access (Settings → Accessibility) so guests can't leave the booth.",
              "Android: use Screen pinning (Settings → Security) for the same.",
              "A Bluetooth clicker or keyboard works too: Space or → starts the countdown.",
              "Test the camera and a print before guests arrive.",
            ].map((tip) => (
              <li key={tip} className="flex gap-2">
                <span aria-hidden="true" className="text-gold">
                  ✦
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
