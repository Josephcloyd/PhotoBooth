"use client";

import { useEffect, useRef, useState } from "react";
import type { FilterId } from "@/lib/filters";
import type { Photo } from "@/lib/booth/reducer";
import { getLayout } from "@/lib/layouts";
import { getTemplate } from "@/lib/templates";
import { loadStripAssets } from "@/lib/canvas/assets";
import { renderStrip, type EventLogo } from "@/lib/canvas/composeStrip";
import { canvasToBlob } from "@/lib/canvas/exporters";

interface StripPreviewProps {
  layoutId: string;
  templateSlug: string;
  /** Rendered CSS width; the canvas is drawn at this width × devicePixelRatio. */
  width: number;
  alt: string;
  photos?: ReadonlyArray<Photo | null>;
  filterId?: FilterId;
  caption?: string;
  dateText?: string | null;
  hearts?: boolean;
  className?: string;
  /** Defer rendering until the preview scrolls near the viewport. */
  lazy?: boolean;
  debounceMs?: number;
  logo?: EventLogo | null;
  borderColor?: string | null;
  topLine?: string;
}

const NO_PHOTOS: ReadonlyArray<Photo | null> = [];

/** Renders a template × layout with the real compositor (so previews match the export). */
export function StripPreview({
  layoutId,
  templateSlug,
  width,
  alt,
  photos = NO_PHOTOS,
  filterId = "normal",
  caption = "",
  dateText = null,
  hearts = true,
  className = "",
  lazy = true,
  debounceMs = 0,
  logo = null,
  borderColor = null,
  topLine = "",
}: StripPreviewProps) {
  const layout = getLayout(layoutId);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!lazy);
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (visible || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let url: string | null = null;
    const timer = setTimeout(async () => {
      try {
        const assets = await loadStripAssets();
        if (cancelled) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const scale = Math.min(1, (width * dpr) / layout.width);
        const canvas = await renderStrip({
          layout,
          template: getTemplate(templateSlug),
          photos,
          filterId,
          caption,
          dateText,
          hearts,
          scale,
          assets,
          logo,
          borderColor,
          topLine,
        });
        const blob = await canvasToBlob(canvas, "image/png");
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }, debounceMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) {
        const stale = url;
        // keep the old image on screen until the replacement is ready
        setTimeout(() => URL.revokeObjectURL(stale), 1500);
      }
    };
  }, [visible, layout, templateSlug, photos, filterId, caption, dateText, hearts, width, debounceMs, logo, borderColor, topLine]);

  const aspect = `${layout.width} / ${layout.height}`;
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: aspect, width: `${width}px`, maxWidth: "100%" }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob: URL generated on-device
        <img src={src} alt={alt} className="h-full w-full object-contain" draggable={false} />
      ) : (
        <div
          role="img"
          aria-label={failed ? `${alt} (preview unavailable)` : `${alt} (loading)`}
          className="h-full w-full animate-pulse rounded-[inherit] bg-gradient-to-b from-rose-soft/60 to-gold-soft/60"
        />
      )}
    </div>
  );
}
