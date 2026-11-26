import { CUT_OPTIONS, describeLayout, layoutsByCuts } from "@/lib/layouts";
import { LayoutDiagram } from "@/components/booth/LayoutDiagram";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function LayoutOptions() {
  return (
    <section aria-labelledby="layouts-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading id="layouts-heading" kicker="Ilan ang kuha?" title="2, 4 or 6 cuts, any way you like" sub="Portrait or landscape, sized for real photo paper: 4×6, 6×4 and the classic 2×6 strip." />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {CUT_OPTIONS.map((cuts, i) => (
          <Reveal key={cuts} delay={i * 0.08} className="rounded-[2rem] border border-plum/10 bg-paper/80 p-6 shadow-card">
            <h3 className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-semibold text-plum">{cuts}</span>
              <span className="font-script text-3xl text-terracotta-deep">cuts</span>
            </h3>
            <div className="mt-5 flex items-end justify-around gap-4">
              {layoutsByCuts(cuts).map((l) => (
                <figure key={l.id} className="flex flex-col items-center gap-2">
                  <LayoutDiagram layout={l} height={l.orientation === "portrait" ? 120 : 80} />
                  <figcaption className="text-center text-xs text-plum-soft">
                    <span className="block font-bold capitalize text-plum">{l.orientation}</span>
                    {describeLayout(l)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
