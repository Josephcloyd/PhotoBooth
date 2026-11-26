import { notFound } from "next/navigation";
import { LAYOUTS } from "@/lib/layouts";
import { TEMPLATES } from "@/lib/templates";
import { SampleStrip } from "@/components/strip/SampleStrip";

export const metadata = { robots: { index: false } };

/** Dev-only QA grid: every template × every layout. 404s in production builds. */
export default function MatrixPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="space-y-10 p-6">
      <h1 className="font-display text-2xl">Template × layout matrix</h1>
      {TEMPLATES.map((t) => (
        <section key={t.slug}>
          <h2 className="mb-2 font-bold">{t.name}</h2>
          <div className="flex flex-wrap items-end gap-4">
            {LAYOUTS.map((l) => (
              <SampleStrip key={l.id} layoutId={l.id} templateSlug={t.slug} filterId={t.recommendedFilter} width={l.orientation === "portrait" ? (l.width === 600 ? 90 : 180) : 270} alt={`${t.name} ${l.id}`} lazy={false} caption="Maria & Jose" />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
