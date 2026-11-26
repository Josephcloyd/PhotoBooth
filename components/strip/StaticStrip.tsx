import Image from "next/image";
import { showcaseSize, showcaseSrc, type ShowcaseLayout } from "@/lib/showcase";

interface StaticStripProps {
  slug: string;
  layout: ShowcaseLayout;
  /** Displayed CSS width. */
  width: number;
  alt: string;
  /** Above-the-fold image: load immediately with high priority (Next 16 replaces `priority`). */
  eager?: boolean;
  className?: string;
}

/** A pre-rendered template sample (fast, cacheable) for marketing pages. */
export function StaticStrip({ slug, layout, width, alt, eager = false, className = "" }: StaticStripProps) {
  const size = showcaseSize(layout);
  return (
    <Image
      src={showcaseSrc(slug, layout)}
      width={size.width}
      height={size.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      // Already pre-sized 2× WebP (13–40 KB): serve as-is, no resize round-trip.
      unoptimized
      className={className}
      style={{ width, height: "auto", maxWidth: "100%" }}
    />
  );
}
