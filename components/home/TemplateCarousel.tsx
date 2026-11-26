"use client";

import Link from "next/link";
import { useRef } from "react";
import { TEMPLATES } from "@/lib/templates";
import { StaticStrip } from "@/components/strip/StaticStrip";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export function TemplateCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <section aria-labelledby="showcase-heading" className="relative py-16">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end">
        <SectionHeading id="showcase-heading" kicker="Pili na!" title="Templates for every handaan" align="left" />
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll templates left" className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-plum/20 bg-paper text-plum hover:border-plum">
            ←
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll templates right" className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-plum/20 bg-paper text-plum hover:border-plum">
            →
          </button>
        </div>
      </div>
      <ul
        ref={track}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-[max(1rem,calc((100vw-72rem)/2+1.5rem))] pb-6"
        aria-label="Template samples"
      >
        {TEMPLATES.map((t) => (
          <li key={t.slug} className="snap-start">
            <Link
              href={`/booth?template=${t.slug}`}
              className="group flex w-[11.5rem] flex-col items-center gap-3 rounded-3xl p-3 transition-colors hover:bg-paper"
            >
              <span className="rounded-md bg-paper p-1 shadow-card transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-1.5deg]">
                <StaticStrip slug={t.slug} layout="4-portrait" width={150} alt={`${t.name} sample strip`} />
              </span>
              <span className="text-center">
                <span className="block font-display text-lg font-semibold text-plum">{t.name}</span>
                {t.badge && <span className="mb-1 inline-block rounded-full bg-[#B23A3A] px-2 py-0.5 text-[0.65rem] font-bold text-cream">{t.badge}</span>}
                <span className="text-xs font-bold uppercase tracking-widest text-plum-soft">{t.category}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 text-center">
        <ButtonLink href="/templates" variant="secondary">
          Browse all templates
        </ButtonLink>
      </div>
    </section>
  );
}
