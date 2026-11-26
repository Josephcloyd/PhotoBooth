"use client";

import { useEffect, useState } from "react";
import { getLayout } from "@/lib/layouts";
import { TEMPLATES } from "@/lib/templates";
import { loadStripAssets } from "@/lib/canvas/assets";
import { renderStrip } from "@/lib/canvas/composeStrip";
import { SHOWCASE_LAYOUTS, SHOWCASE_WIDTH } from "@/lib/showcase";
import { useSamplePhotos } from "@/components/strip/useSamplePhotos";

interface Rendered {
  name: string;
  dataUrl: string;
}

declare global {
  interface Window {
    __showcase?: Rendered[];
  }
}

export function ShowcaseRenderer() {
  const photos = useSamplePhotos(6);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (!photos) return;
    let alive = true;
    (async () => {
      const assets = await loadStripAssets();
      const out: Rendered[] = [];
      for (const t of TEMPLATES) {
        for (const layoutId of SHOWCASE_LAYOUTS) {
          const layout = getLayout(layoutId);
          const canvas = await renderStrip({
            layout,
            template: t,
            photos: photos.slice(0, layout.cuts),
            filterId: t.recommendedFilter,
            caption: "",
            dateText: null,
            hearts: true,
            scale: SHOWCASE_WIDTH[layoutId] / layout.width,
            assets,
          });
          out.push({ name: `${t.slug}-${layoutId}`, dataUrl: canvas.toDataURL("image/webp", 0.88) });
          if (alive) setDone(out.length);
        }
      }
      window.__showcase = out;
    })();
    return () => {
      alive = false;
    };
  }, [photos]);

  return (
    <p className="p-8 font-display text-xl" role="status">
      Rendered {done} of {TEMPLATES.length * SHOWCASE_LAYOUTS.length} showcase strips…
    </p>
  );
}
