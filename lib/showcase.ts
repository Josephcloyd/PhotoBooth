import { getLayout } from "@/lib/layouts";

/**
 * Pre-rendered marketing strips (public/assets/showcase). Marketing pages show
 * these static images instead of compositing canvases on every visit, which
 * keeps them fast on phones. Regenerate with `npm run showcase` after
 * changing a template.
 */
export const SHOWCASE_LAYOUTS = ["4-portrait", "6-portrait"] as const;
export type ShowcaseLayout = (typeof SHOWCASE_LAYOUTS)[number];
/** Rendered width in pixels (2× the largest on-page size, for sharp retina display). */
export const SHOWCASE_WIDTH: Record<ShowcaseLayout, number> = { "4-portrait": 320, "6-portrait": 360 };

export function showcaseSrc(slug: string, layout: ShowcaseLayout): string {
  return `/assets/showcase/${slug}-${layout}.webp`;
}

export function showcaseSize(layout: ShowcaseLayout): { width: number; height: number } {
  const l = getLayout(layout);
  const width = SHOWCASE_WIDTH[layout];
  return { width, height: Math.round((width * l.height) / l.width) };
}
