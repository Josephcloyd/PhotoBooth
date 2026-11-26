import { Motif } from "@/components/art/Motif";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { MotifId } from "@/lib/templates/motifs";

const OCCASIONS: ReadonlyArray<{ title: string; body: string; motif: MotifId; bg: string; span?: string }> = [
  { title: "Birthdays", body: "Sorbetes Sweet and Banderitas strips for every age.", motif: "iceCream", bg: "bg-rose-soft/70", span: "md:col-span-2" },
  { title: "Weddings", body: "Maria Clara lace and Harana gold for the bride and groom.", motif: "roseCluster", bg: "bg-gold-soft/80" },
  { title: "Debuts", body: "Eighteen roses deserve the Sampaguita and Capiz Window frames.", motif: "abaniko", bg: "bg-[#E6DDF0]/70" },
  { title: "Fiestas", body: "Plaza Vintage brings the church plaza and calesa home.", motif: "church", bg: "bg-sage/25" },
  { title: "Barkada hangouts", body: "Jeepney Pop and Sari-Sari strips for the gang.", motif: "jeepney", bg: "bg-[#D9E7EF]/80", span: "md:col-span-2" },
];

export function PerfectFor() {
  return (
    <section aria-labelledby="perfect-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading id="perfect-heading" kicker="Para sa lahat" title="Perfect for…" />
      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {OCCASIONS.map((o, i) => (
          <Reveal as="li" key={o.title} delay={i * 0.06} className={`group relative overflow-hidden rounded-[2rem] ${o.bg} p-7 ${o.span ?? ""}`}>
            <div className="relative z-10 max-w-[15rem]">
              <h3 className="font-display text-2xl font-semibold text-plum">{o.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-plum-soft">{o.body}</p>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 -right-3 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-4deg]">
              <Motif id={o.motif} height={o.span ? 120 : 100} className="max-w-[12rem] object-contain" />
            </div>
            <div className="h-20" aria-hidden="true" />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
