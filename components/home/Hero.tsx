import { ButtonLink } from "@/components/ui/Button";
import { Motif } from "@/components/art/Motif";
import { SampleStrip } from "@/components/strip/SampleStrip";
import { SITE } from "@/lib/site";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* watercolor washes */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-rose/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-sage/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.05fr_1fr] md:pt-16">
        <div className="text-center md:text-left">
          <p className="font-script text-3xl text-terracotta-deep sm:text-4xl">Tara, picture tayo!</p>
          <h1 id="hero-heading" className="mt-2 font-display text-[2.6rem] font-semibold leading-[1.05] text-plum sm:text-6xl">
            Your Fiesta Photobooth, <em className="font-normal italic text-terracotta-deep">right in your browser</em>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-plum-soft md:mx-0">
            Pick a layout and a hand-painted template, snap photos with your webcam or phone, add a dreamy filter, then download,
            share or print your strip. Free, no sign-up, and your photos never leave your device.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
            <ButtonLink href="/booth" size="lg">
              Open the Booth
            </ButtonLink>
            <ButtonLink href="/templates" variant="secondary" size="lg">
              See templates
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-plum-soft md:justify-start">
            {["100% free", "No uploads", "Print-ready 300 DPI", "Works on phones"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="text-gold">✦</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto h-[30rem] w-full max-w-md sm:h-[34rem]" aria-label={`${SITE.name} sample photo strip with a sorbetes cart`} role="img">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 flex justify-center">
            <Motif id="bunting" width={420} priority className="w-full max-w-md" />
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-12 -translate-x-[70%] rotate-[-5deg] rounded-md bg-paper p-1 shadow-[0_30px_60px_-25px_rgb(59_35_64/0.55)] transition-transform duration-500 hover:rotate-[-2deg]">
            <SampleStrip layoutId="4-portrait" templateSlug="banderitas" width={150} alt="" lazy={false} caption="Tara, fiesta!" />
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-24 translate-x-[5%] rotate-[6deg] rounded-md bg-paper p-1 shadow-[0_30px_60px_-25px_rgb(59_35_64/0.55)] transition-transform duration-500 hover:rotate-[3deg]">
            <SampleStrip layoutId="4-portrait" templateSlug="harana" filterId="rosy" width={140} alt="" lazy={false} />
          </div>
          <div aria-hidden="true" className="absolute -bottom-2 -left-4 sm:left-0">
            <Motif id="sorbetesCart" width={190} priority />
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
