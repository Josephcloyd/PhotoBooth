import Image from "next/image";
import { POWERED_BY } from "@/lib/site";

/** Trimmed, transparent GetLaunch PH logo (scripts/make-brand-logo.mjs). */
const LOGO = { src: "/assets/brand/getlaunchph-logo.webp", width: 747, height: 186 };

interface PoweredByProps {
  /** In event (kiosk) mode the credit isn't a link, so guests can't leave the booth by tapping it. */
  linked?: boolean;
  /** Logo height in CSS px. */
  logoHeight?: number;
  className?: string;
  /** Load immediately (the loading screen shows it before anything else). */
  eager?: boolean;
}

/** "Powered by" + the GetLaunch PH logo, linking to getlaunchph.com. */
export function PoweredBy({ linked = true, logoHeight = 30, className = "", eager = false }: PoweredByProps) {
  const logo = (
    <Image
      src={LOGO.src}
      width={LOGO.width}
      height={LOGO.height}
      alt={POWERED_BY.label}
      loading={eager ? "eager" : "lazy"}
      style={{ height: logoHeight, width: "auto" }}
      sizes={`${Math.round((logoHeight * LOGO.width) / LOGO.height)}px`}
    />
  );
  return (
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-plum-soft">Powered by</span>
      {linked ? (
        <a
          href={POWERED_BY.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg p-1 transition-opacity hover:opacity-80"
          aria-label={`Powered by ${POWERED_BY.label} (getlaunchph.com, opens in a new tab)`}
        >
          {logo}
        </a>
      ) : (
        logo
      )}
    </div>
  );
}
