"use client";

import type { FilterId } from "@/lib/filters";
import { getLayout } from "@/lib/layouts";
import { StripPreview } from "./StripPreview";
import { useSamplePhotos } from "./useSamplePhotos";

interface SampleStripProps {
  layoutId: string;
  templateSlug: string;
  width: number;
  alt: string;
  filterId?: FilterId;
  caption?: string;
  className?: string;
  lazy?: boolean;
}

/** A template rendered with illustrated sample photos (for showcases). */
export function SampleStrip({ layoutId, templateSlug, width, alt, filterId = "normal", caption = "", className = "", lazy = true }: SampleStripProps) {
  const photos = useSamplePhotos(getLayout(layoutId).cuts);
  const layout = getLayout(layoutId);
  if (!photos) {
    return (
      <div
        role="img"
        aria-label={`${alt} (loading)`}
        className={`animate-pulse bg-gradient-to-b from-rose-soft/60 to-gold-soft/60 ${className}`}
        style={{ width, maxWidth: "100%", aspectRatio: `${layout.width} / ${layout.height}` }}
      />
    );
  }
  return (
    <StripPreview
      layoutId={layoutId}
      templateSlug={templateSlug}
      photos={photos}
      filterId={filterId}
      caption={caption}
      dateText={null}
      width={width}
      alt={alt}
      className={className}
      lazy={lazy}
    />
  );
}
