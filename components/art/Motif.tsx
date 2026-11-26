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
  priority?: boolean;
}

/** A static watercolor motif from /public/assets/motifs (lazy by default). */
export function Motif({ id, width: w, height: h, alt = "", className, priority }: MotifProps) {
  const m = MOTIFS[id];
  const width = w ?? Math.round(((h ?? 100) * m.w) / m.h);
  const height = h ?? Math.round((width * m.h) / m.w);
  return (
    <Image
      src={`/assets/motifs/${id}.svg`}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={className}
      priority={priority}
      unoptimized
      draggable={false}
    />
  );
}
