import Image from "next/image";
import { MOTIFS, type MotifId } from "@/lib/templates/motifs";

interface MotifProps {
  id: MotifId;
  /** Rendered width in CSS px; height follows the motif's aspect ratio. */
  width?: number;
  /** Alternatively size by height (width follows). */
  height?: number;
  alt?: string;
  className?: string;
  /** Above-the-fold image: load immediately with high priority (Next 16 replaces `priority`). */
  eager?: boolean;
}

/** A watercolor motif, pre-rasterized to WebP (lazy by default, resized per device). */
export function Motif({ id, width: w, height: h, alt = "", className, eager = false }: MotifProps) {
  const m = MOTIFS[id];
  const width = w ?? Math.round(((h ?? 100) * m.w) / m.h);
  const height = h ?? Math.round((width * m.h) / m.w);
  return (
    <Image
      src={`/assets/motifs-raster/${id}.webp`}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      draggable={false}
    />
  );
}
