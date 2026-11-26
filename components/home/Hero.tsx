import { ButtonLink } from "@/components/ui/Button";
import { Motif } from "@/components/art/Motif";
import { StaticStrip } from "@/components/strip/StaticStrip";
import { SITE } from "@/lib/site";

const POINTS = [
  "Your event name, hashtag and logo on every strip",
  "Full screen, screen stays awake, resets itself for the next guest",
  "Guests tap Start, or use a Bluetooth clicker",
  "Works offline after the first visit",
];

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* watercolor washes */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-rose/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-sage/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.05fr_1fr] md:pt-16">
        {/* LEFT — event mode copy */}
        <div className="text-center md:text-left">
          <p className="font-script text-3xl text-terracotta-deep sm:text-4xl">Para sa host</p>
          <h1 id="hero-heading" className="mt-2 font-display text-[2.6rem] font-semibold leading-[1.05] text-plum sm:text-5xl">
            Turn any tablet into your party&apos;s photobooth
          </h1>
          <ul className="mx-auto mt-5 max-w-lg space-y-2 md:mx-0">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-lg leading-relaxed text-plum-soft">
                <span aria-hidden="true" className="mt-0.5 shrink-0 text-gold">✦</span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
            <ButtonLink href="/event" size="lg">
              Set up event mode
            </ButtonLink>
          </div>
        </div>

        {/* RIGHT — photo strips (unchanged) */}
        <div className="relative mx-auto h-[30rem] w-full max-w-md sm:h-[34rem]" aria-label={`${SITE.name} sample photo strip with a sorbetes cart`} role="img">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 flex justify-center">
            <Motif id="bunting" width={420} eager className="w-full max-w-md" />
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-12 -translate-x-[70%] rotate-[-5deg] rounded-md bg-paper p-1 shadow-[0_30px_60px_-25px_rgb(59_35_64/0.55)] transition-transform duration-500 hover:rotate-[-2deg]">
            <StaticStrip slug="bario-fiesta" layout="4-portrait" width={150} alt="" eager />
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-24 translate-x-[5%] rotate-[6deg] rounded-md bg-paper p-1 shadow-[0_30px_60px_-25px_rgb(59_35_64/0.55)] transition-transform duration-500 hover:rotate-[3deg]">
            <StaticStrip slug="maskara-fiesta" layout="4-portrait" width={140} alt="" eager />
          </div>
          <div aria-hidden="true" className="absolute -bottom-2 -left-4 sm:left-0">
            <Motif id="sorbetesCart" width={190} eager />
          </div>
          <div aria-hidden="true" className="absolute bottom-6 right-0">
            <Motif id="sampaguita" width={56} />
          </div>
          <div aria-hidden="true" className="absolute right-6 top-24 animate-pulse">
            <Motif id="sparkle" width={30} />
          </div>
          <div aria-hidden="true" className="absolute bottom-24 left-1/2 animate-pulse [animation-delay:700ms]">
            <Motif id="sparkle" width={22} />
          </div>
        </div>
      </div>
    </section>
  );
}
