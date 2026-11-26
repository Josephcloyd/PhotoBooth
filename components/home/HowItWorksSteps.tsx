import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const ICON = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const STEPS: ReadonlyArray<{ title: string; body: string; tint: string; icon: ReactNode }> = [
  {
    title: "Choose a layout",
    body: "2, 4 or 6 cuts, in portrait or landscape. Every size prints at 300 DPI.",
    tint: "bg-rose/35",
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...ICON}>
        <rect x="7" y="2.5" width="10" height="19" rx="2" />
        <path d="M9.5 5.5h5v3.5h-5zM9.5 10.5h5V14h-5zM9.5 15.5h5V19h-5z" />
      </svg>
    ),
  },
  {
    title: "Pick a template",
    body: "Banderitas, Maria Clara, Capiz Window… nine hand-painted fiesta looks.",
    tint: "bg-gold/30",
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...ICON}>
        <path d="M3 15a9 9 0 0 1 18 0z" />
        <path d="M12 15V6M12 15l-6-6M12 15l6-6M12 15l-8.5-3M12 15l8.5-3M11 15h2v5h-2z" />
      </svg>
    ),
  },
  {
    title: "Snap & filter",
    body: "Countdown, flash, click! Try Vintage, Rosy or In Love on the live preview.",
    tint: "bg-sage/35",
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...ICON}>
        <path d="M3 8h3.5l2-3h7l2 3H21v11H3z" />
        <circle cx="12" cy="13" r="3.8" />
        <path d="M18 5.5l.6-1.4M20 7l1.3-.6" />
      </svg>
    ),
  },
  {
    title: "Download & print",
    body: "Get your e-copy as a PNG or phone-ready JPG, share it, or print it on 4×6.",
    tint: "bg-[#9CC3D5]/40",
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...ICON}>
        <path d="M12 3v11M7.5 9.5L12 14l4.5-4.5M4 17v3h16v-3" />
      </svg>
    ),
  },
];

export function HowItWorksSteps() {
  return (
    <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading id="how-heading" kicker="Madali lang!" title="How it works" sub="Four little steps from hello to a strip you can hold." />
      <ol className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <span aria-hidden="true" className="absolute left-[12%] right-[12%] top-11 hidden border-t-2 border-dashed border-plum/15 lg:block" />
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 0.08} className="relative flex flex-col items-center text-center">
            <span className={`relative flex h-[5.5rem] w-[5.5rem] items-center justify-center rounded-[42%_58%_55%_45%/50%_45%_55%_50%] ${s.tint} text-plum`}>
              {s.icon}
              <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-plum font-display text-sm text-cream">
                {i + 1}
              </span>
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-plum">{s.title}</h3>
            <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-plum-soft">{s.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
