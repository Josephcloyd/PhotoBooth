"use client";

import { useEffect, useRef } from "react";
import type { Photo } from "@/lib/booth/reducer";
import { coverCrop } from "@/lib/canvas/coverCrop";

interface PhotoThumbProps {
  photo: Photo;
  /** Box size in CSS px. */
  width: number;
  height: number;
  className?: string;
  label: string;
}

/** Draws a captured photo (a canvas, not a URL) into a small cover-cropped thumbnail. */
export function PhotoThumb({ photo, width, height, className = "", label }: PhotoThumbProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, c.width, c.height);
    ctx.drawImage(photo.source, sx, sy, sw, sh, 0, 0, c.width, c.height);
  }, [photo, width, height]);

  // An empty label means decorative (e.g. inside a labelled filter button).
  return label ? (
    <canvas ref={ref} role="img" aria-label={label} style={{ width, height }} className={className} />
  ) : (
    <canvas ref={ref} aria-hidden="true" style={{ width, height }} className={className} />
  );
}
