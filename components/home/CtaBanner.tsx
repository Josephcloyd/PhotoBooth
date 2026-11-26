import { Motif } from "@/components/art/Motif";
import { ButtonLink } from "@/components/ui/Button";

interface CtaBannerProps {
  title?: string;
  sub?: string;
}

export function CtaBanner({ title = "Ready, set, smile!", sub = "The booth is open. No downloads, no sign-ups, just you, your barkada and a little fiesta magic." }: CtaBannerProps) {
  return (
    <section aria-labelledby="cta-heading" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-plum px-6 py-14 text-center text-cream shadow-card sm:px-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 opacity-90">
          <div className="bunting-strip" />
        </div>
        <div aria-hidden="true" className="absolute -left-6 bottom-0 hidden opacity-90 sm:block">
          <Motif id="bahayKubo" width={190} />
        </div>
        <div aria-hidden="true" className="absolute -right-4 bottom-2 hidden opacity-90 sm:block">
          <Motif id="palayok" width={110} />
        </div>
        <p className="font-script text-3xl text-rose">Halika na!</p>
        <h2 id="cta-heading" className="mt-1 font-display text-4xl font-semibold sm:text-5xl">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-cream/80">{sub}</p>
        <ButtonLink href="/booth" size="lg" className="mt-8">
          Open the Booth
        </ButtonLink>
      </div>
    </section>
  );
}
