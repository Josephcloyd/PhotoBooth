"use client";

import { useEffect, useMemo, useState } from "react";
import type { Photo } from "@/lib/booth/reducer";

const SAMPLE_FILES = [1, 2, 3, 4].map((n) => `/assets/samples/sample-${n}.svg`);
let cache: Promise<Photo[]> | null = null;

function load(): Promise<Photo[]> {
  if (!cache) {
    cache = Promise.all(
      SAMPLE_FILES.map(
        (src, i) =>
          new Promise<Photo>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve({ id: `sample-${i}`, source: img, width: img.naturalWidth || 1200, height: img.naturalHeight || 800, seed: 1000 + i });
            img.onerror = () => reject(new Error(`Could not load ${src}`));
            img.src = src;
          }),
      ),
    ).catch((err: unknown) => {
      cache = null;
      throw err;
    });
  }
  return cache;
}

/** Sample photos for showcases, repeated to fill `count` slots. Null while loading. */
export function useSamplePhotos(count: number): Photo[] | null {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  useEffect(() => {
    let alive = true;
    load()
      .then((p) => alive && setPhotos(p))
      .catch(() => alive && setPhotos([]));
    return () => {
      alive = false;
    };
  }, []);
  return useMemo(
    () => (photos ? Array.from({ length: count }, (_, i) => photos[i % photos.length]).filter((p): p is Photo => Boolean(p)) : null),
    [photos, count],
  );
}
