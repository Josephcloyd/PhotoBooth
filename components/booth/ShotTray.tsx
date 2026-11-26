"use client";

import type { Photo } from "@/lib/booth/reducer";
import { getLayout } from "@/lib/layouts";
import { PhotoThumb } from "./PhotoThumb";

interface ShotTrayProps {
  layoutId: string;
  photos: ReadonlyArray<Photo | null>;
  activeIndex: number | null;
}

/** Row of small frames showing which shots are done. */
export function ShotTray({ layoutId, photos, activeIndex }: ShotTrayProps) {
  const layout = getLayout(layoutId);
  const s = layout.slots[0];
  const h = 52;
  const w = Math.round((h * s.w) / s.h);
  return (
    <ol className="flex flex-wrap justify-center gap-2" aria-label="Captured shots">
      {photos.map((p, i) => (
        <li
          key={i}
          className={`relative overflow-hidden rounded-lg border-2 ${
            activeIndex === i ? "border-terracotta-deep ring-2 ring-terracotta-deep/30" : p ? "border-sage-deep/60" : "border-dashed border-plum/25"
          }`}
          style={{ width: w + 4, height: h + 4 }}
        >
          {p ? (
            <PhotoThumb photo={p} width={w} height={h} label={`Shot ${i + 1}`} />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-paper text-xs font-bold text-plum-soft">
              <span className="sr-only">Shot </span>
              {i + 1}
              <span className="sr-only"> not taken yet</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
