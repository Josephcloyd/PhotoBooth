import Link from "next/link";

interface LogoProps {
  className?: string;
}

/** The photo-strip mark with a tiny banderitas string (also used on the loading screen). */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <rect x="6" y="4" width="22" height="26" rx="5" fill="#fffcf7" stroke="#3B2340" strokeWidth="1.6" />
      <rect x="10" y="8" width="14" height="8" rx="2" fill="#E8A0A8" />
      <rect x="10" y="18" width="14" height="8" rx="2" fill="#9DB59A" />
      <path d="M2 3 L32 3" stroke="#8B6A48" strokeWidth="1.2" />
      <path d="M5 3 L10 3 L7.5 8Z M14 3 L19 3 L16.5 8Z M23 3 L28 3 L25.5 8Z" fill="#C8553D" />
    </svg>
  );
}

/** Wordmark: script "Barrio Fiesta" over a small-caps "Booth". */
export function Logo({ className = "" }: LogoProps) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className="transition-transform duration-300 group-hover:-rotate-6">
        <LogoMark />
      </span>
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-script text-[1.5rem] text-terracotta-deep sm:text-[1.65rem]">Barrio Fiesta</span>{" "}
        <span className="-mt-1 pl-3 font-display text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-plum">
          Booth<span className="sr-only"> home</span>
        </span>
      </span>
    </Link>
  );
}
