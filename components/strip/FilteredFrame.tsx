import type { CSSProperties, ReactNode } from "react";
import { getFilter, type FilterId } from "@/lib/filters";

interface FilteredFrameProps {
  filterId: FilterId;
  children: ReactNode;
  className?: string;
  /** Extra transform for the media only (e.g. mirroring), so overlays stay put. */
  mediaStyle?: CSSProperties;
}

/**
 * Live-preview approximation of a filter: CSS `filter` on the media plus
 * blended overlay layers. The export bakes the same look with pixel math.
 */
export function FilteredFrame({ filterId, children, className = "", mediaStyle }: FilteredFrameProps) {
  const f = getFilter(filterId);
  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <div className="absolute inset-0" style={{ filter: f.preview.css === "none" ? undefined : f.preview.css, ...mediaStyle }}>
        {children}
      </div>
      {f.preview.overlays.map((o, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: o.background, mixBlendMode: o.blend, opacity: o.opacity ?? 1 }}
        />
      ))}
    </div>
  );
}
