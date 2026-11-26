import Link from "next/link";
import { NAV_LINKS, SITE } from "@/lib/site";
import { PoweredBy } from "./PoweredBy";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-plum/10 bg-paper/70">
      <div className="bunting-strip -mt-px rotate-180 opacity-70" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-plum-soft">
            A little fiesta photobooth that lives in your browser. Made for birthdays, debuts, weddings and every barkada
            hangout.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-plum">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {[...NAV_LINKS, { href: "/event", label: "Event mode (hosts)" }, { href: "/booth", label: "Open the Booth" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-plum-soft underline-offset-4 hover:text-terracotta-deep hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-plum">Privacy</h2>
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-plum-soft">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 shrink-0" fill="none" stroke="#5F7D5C" strokeWidth="2">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <span>
              <strong className="text-plum">Your photos stay on your device.</strong> Nothing is uploaded, stored or tracked.
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-plum/10 py-5 text-center text-xs text-plum-soft">
        <p>
          © {new Date().getFullYear()} {SITE.name} · Made with <span aria-label="love">♥</span> and a lot of banderitas
        </p>
        <PoweredBy />
      </div>
    </footer>
  );
}
