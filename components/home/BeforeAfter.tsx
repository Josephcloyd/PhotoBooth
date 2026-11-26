"use client";

import Image from "next/image";
import { useState } from "react";
import { getFilter, type FilterId } from "@/lib/filters";
import { FilteredFrame } from "@/components/strip/FilteredFrame";

interface BeforeAfterProps {
  filterId: FilterId;
  src: string;
  alt: string;
}

/**
 * Drag (or use arrow keys on) the handle to compare the original photo with
 * the filtered one. A native range input drives it, so it's keyboard and
 * screen-reader friendly for free.
 */
export function BeforeAfter({ filterId, src, alt }: BeforeAfterProps) {
  const [pos, setPos] = useState(55);
  const name = getFilter(filterId).name;
  return (
    <div className="relative aspect-[3/2] w-full select-none overflow-hidden rounded-2xl">
      <Image src={src} alt={alt} fill unoptimized className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <FilteredFrame filterId={filterId} className="h-full w-full">
          <Image src={src} alt="" fill unoptimized className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
        </FilteredFrame>
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-plum/75 px-3 py-1 text-xs font-bold text-cream">{name}</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-paper/85 px-3 py-1 text-xs font-bold text-plum">Original</span>

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-paper shadow-[0_0_8px_rgb(59_35_64/0.4)]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-plum shadow-card">
          ⇆
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Compare ${name} with the original photo`}
        aria-valuetext={`${pos}% ${name}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
