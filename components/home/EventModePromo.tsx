import { Motif } from "@/components/art/Motif";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const POINTS = [
  "Your event name, hashtag and logo on every strip",
  "Full screen, screen stays awake, resets itself for the next guest",
  "Guests tap Start, or use a Bluetooth clicker",
  "Works offline after the first visit",
];

export function EventModePromo() {
  return (
    <section aria-labelledby="event-promo-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal className="relative grid items-center gap-8 overflow-hidden rounded-[2.5rem] border border-gold/40 bg-gradient-to-br from-gold-soft/70 via-paper to-rose-soft/50 p-8 shadow-card md:grid-cols-[1.2fr_1fr] md:p-12">
        <div>
          <p className="font-script text-3xl text-terracotta-deep">Para sa host</p>
          <h2 id="event-promo-heading" className="mt-1 font-display text-3xl font-semibold text-plum sm:text-4xl">
            Turn any tablet into your party&apos;s photobooth
          </h2>
          <ul className="mt-5 space-y-2">
            {POINTS.map((p) => (
              <li key={p} className="flex gap-3 text-plum-soft">
                <span aria-hidden="true" className="text-gold">
                  ✦
                </span>
                {p}
              </li>
            ))}
          </ul>
          <ButtonLink href="/event" size="lg" className="mt-7">
            Set up event mode
          </ButtonLink>
        </div>
        <div aria-hidden="true" className="relative flex h-56 items-end justify-center">
          <Motif id="parol" width={110} className="absolute left-6 top-0 rotate-[-6deg]" />
          <Motif id="sariSari" width={230} />
          <Motif id="poinsettia" width={70} className="absolute bottom-2 right-4" />
        </div>
      </Reveal>
    </section>
  );
}
