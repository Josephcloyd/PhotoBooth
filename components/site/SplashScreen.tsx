import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";
import { PoweredBy } from "./PoweredBy";
import { SplashController } from "./SplashController";

/** Bunting flag colours — terracotta → rose → sage → gold → sky → plum, then repeat */
const FLAGS = [
  "#C8553D", "#E8A0A8", "#9DB59A", "#C9A24B",
  "#9CC3D5", "#B9A3D0", "#C8553D", "#E8A0A8",
  "#9DB59A", "#C9A24B", "#9CC3D5",
];

/** Floating particle specs: [delay-ms, x-%, size-rem, color] */
const PARTICLES: [number, number, number, string][] = [
  [0,    18, 0.55, "#E8A0A8"],
  [300,  72, 0.40, "#C9A24B"],
  [600,  42, 0.50, "#9DB59A"],
  [900,  85, 0.35, "#9CC3D5"],
  [1200, 30, 0.45, "#B9A3D0"],
  [500,  60, 0.30, "#C8553D"],
];

/**
 * Branded loading screen. Server-rendered so it paints instantly; the
 * controller fades it out once the page has loaded. Shown on every full page
 * load (in-app navigation keeps the layout, so it doesn't replay). If
 * JavaScript never runs, a CSS failsafe hides it after 6 s so the site is
 * never permanently blocked.
 */
export function SplashScreen() {
  return (
    <>
      <div className="splash" aria-hidden="true">

        {/* ── Floating particles ──────────────────────────────────────────── */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map(([delay, x, size, color], i) => (
            <span
              key={i}
              className="splash-particle absolute bottom-0 rounded-full opacity-0"
              style={{
                left: `${x}%`,
                width: `${size}rem`,
                height: `${size}rem`,
                background: color,
                animationDelay: `${delay}ms`,
              }}
            />
          ))}
        </div>

        {/* ── Corner fan motifs ───────────────────────────────────────────── */}
        <img
          src="/assets/motifs-raster/fanRed.webp"
          alt=""
          className="splash-corner-tl pointer-events-none absolute left-3 top-3 h-16 w-16 select-none opacity-0"
        />
        <img
          src="/assets/motifs-raster/fanBlue.webp"
          alt=""
          className="splash-corner-tr pointer-events-none absolute right-3 top-3 h-14 w-14 select-none opacity-0"
        />
        <img
          src="/assets/motifs-raster/fanPurple.webp"
          alt=""
          className="splash-corner-bl pointer-events-none absolute bottom-20 left-3 h-14 w-14 select-none opacity-0"
        />
        <img
          src="/assets/motifs-raster/fanYellow.webp"
          alt=""
          className="splash-corner-br pointer-events-none absolute bottom-20 right-3 h-16 w-16 select-none opacity-0"
        />

        {/* ── Sparkle accents (pure CSS, no images needed) ────────────────── */}
        <span className="splash-sparkle splash-sparkle-1 pointer-events-none absolute text-gold opacity-0">✦</span>
        <span className="splash-sparkle splash-sparkle-2 pointer-events-none absolute text-rose opacity-0">✦</span>
        <span className="splash-sparkle splash-sparkle-3 pointer-events-none absolute text-sage opacity-0">✦</span>
        <span className="splash-sparkle splash-sparkle-4 pointer-events-none absolute text-terracotta opacity-0">✦</span>

        {/* ── Main content ────────────────────────────────────────────────── */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">

          {/* Bunting */}
          <div className="splash-bunting mb-8 flex gap-1.5">
            {FLAGS.map((c, i) => (
              <span
                key={i}
                className="splash-flag"
                style={{ borderTopColor: c, animationDelay: `${i * 70}ms` }}
              />
            ))}
          </div>

          {/* Logo with confetti burst ring */}
          <div className="relative">
            <div className="splash-pop">
              <LogoMark size={96} />
            </div>
            {/* Confetti ring: 8 tiny dots that burst outward */}
            {[...Array(8)].map((_, i) => (
              <span
                key={i}
                className="splash-confetti pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
                style={{
                  background: ["#C8553D","#E8A0A8","#9DB59A","#C9A24B","#9CC3D5","#B9A3D0","#C8553D","#E8A0A8"][i],
                  "--angle": `${i * 45}deg`,
                  animationDelay: `${200 + i * 30}ms`,
                } as React.CSSProperties}
              />
            ))}
          </div>

          {/* Wordmark */}
          <p className="mt-5 font-script text-5xl leading-none text-terracotta-deep sm:text-6xl splash-title">
            Barrio Fiesta
          </p>
          <p className="splash-subtitle mt-1 pl-4 font-display text-sm font-semibold uppercase tracking-[0.5em] text-plum">
            Booth
          </p>

          {/* Tagline — fades in with a slight delay after the logo */}
          <p className="splash-tagline mt-6 font-script text-2xl text-plum-soft opacity-0">
            Tara, picture tayo!
          </p>

          {/* Progress bar — shimmer wave */}
          <div className="mt-8 h-1.5 w-52 overflow-hidden rounded-full bg-plum/10" role="presentation">
            <div className="splash-progress h-full rounded-full" />
          </div>

          <span className="sr-only">Loading {SITE.name}</span>
        </div>

        <PoweredBy linked={false} logoHeight={44} eager className="pb-10 opacity-0 splash-powered" />
      </div>
      <SplashController />
    </>
  );
}
