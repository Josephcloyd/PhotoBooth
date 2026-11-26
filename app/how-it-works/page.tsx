import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Motif } from "@/components/art/Motif";
import { CtaBanner } from "@/components/home/CtaBanner";
import { STEPS } from "@/components/home/HowItWorksSteps";
import type { MotifId } from "@/lib/templates/motifs";

export const metadata: Metadata = {
  title: "How It Works & Photo Tips",
  description:
    "How to use Barrio Fiesta Booth, plus tips for great photobooth pictures: lighting, distance, framing, and printing your strip on 4×6 or 2×6 photo paper.",
  alternates: { canonical: "/how-it-works" },
};

const TIPS: ReadonlyArray<{ title: string; motif: MotifId; points: string[] }> = [
  {
    title: "Lighting",
    motif: "sparkle",
    points: [
      "Face a window or a lamp. Light should fall on your face, not come from behind you.",
      "Avoid overhead-only lighting, which makes shadows under the eyes.",
      "At night, a phone flashlight bounced off a white wall makes a lovely soft light.",
    ],
  },
  {
    title: "Distance & framing",
    motif: "capizShell",
    points: [
      "Sit about an arm's length (60–90 cm) from a laptop camera; step back further for groups.",
      "Keep the camera at eye level. Prop a phone on books instead of shooting from below.",
      "The preview box matches each photo's final crop, so what you see is what you print.",
    ],
  },
  {
    title: "Posing",
    motif: "heart",
    points: [
      "Plan four poses before you press Start: classic smile, silly face, heart hands, wacky.",
      "Use the 5s or 10s countdown for big groups so everyone can settle in.",
      "Messed up one shot? On the review step, tap it to retake just that one.",
    ],
  },
  {
    title: "Printing",
    motif: "palayok",
    points: [
      "Strips are made at 300 DPI. The 2- and 6-cut layouts print on standard 4×6 photo paper.",
      "The classic 4-cut strip is 2×6. Choose “Print 2 strips on one 4×6 sheet” and cut down the middle.",
      "In the print dialog choose your photo paper size, borderless if your printer supports it, and 100% scale.",
      "Printing at a kiosk or photo shop? Download the PNG and bring it on a USB or send it from your phone.",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader kicker="Ganito lang" title="How it works">
        Four steps, no sign-up. Everything happens on your device, so your photos stay private.
      </PageHeader>

      <section aria-labelledby="steps-heading" className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 id="steps-heading" className="sr-only">
          Steps
        </h2>
        <ol className="space-y-4">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.05} className="flex items-start gap-5 rounded-3xl border border-plum/10 bg-paper/80 p-5 shadow-card">
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-[42%_58%_55%_45%/50%_45%_55%_50%] ${s.tint} text-plum`}>
                {s.icon}
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-plum">
                  <span className="text-terracotta-deep">{i + 1}.</span> {s.title}
                </h3>
                <p className="mt-1 text-plum-soft">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tips-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="font-script text-3xl text-terracotta-deep">Para gumanda</p>
          <h2 id="tips-heading" className="mt-1 font-display text-3xl font-semibold text-plum sm:text-4xl">
            Tips for great photos
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {TIPS.map((t, i) => (
            <Reveal key={t.title} delay={i * 0.06} className="relative overflow-hidden rounded-[2rem] border border-plum/10 bg-paper p-7 shadow-card">
              <div aria-hidden="true" className="absolute right-4 top-4 opacity-90">
                <Motif id={t.motif} width={54} />
              </div>
              <h3 className="font-display text-2xl font-semibold text-plum">{t.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {t.points.map((p) => (
                  <li key={p} className="flex gap-3 text-plum-soft">
                    <span aria-hidden="true" className="mt-1 text-gold">✦</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 overflow-x-auto rounded-3xl border border-plum/10 bg-paper/80 p-6 shadow-card">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="mb-3 text-left font-display text-xl font-semibold text-plum">Print sizes at a glance</caption>
            <thead className="text-xs uppercase tracking-wider text-plum-soft">
              <tr>
                <th scope="col" className="py-2">Layout</th>
                <th scope="col">Portrait</th>
                <th scope="col">Landscape</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-plum/10 text-plum">
              <tr>
                <th scope="row" className="py-2.5 font-semibold">2 cuts</th>
                <td>4×6 in · 1200×1800 px</td>
                <td>6×4 in · 1800×1200 px</td>
              </tr>
              <tr>
                <th scope="row" className="py-2.5 font-semibold">4 cuts</th>
                <td>2×6 in strip · 600×1800 px</td>
                <td>6×4 in grid · 1800×1200 px</td>
              </tr>
              <tr>
                <th scope="row" className="py-2.5 font-semibold">6 cuts</th>
                <td>4×6 in · 1200×1800 px</td>
                <td>6×4 in · 1800×1200 px</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
