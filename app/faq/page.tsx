import type { Metadata } from "next";
import { Accordion } from "@/components/faq/Accordion";
import { PageHeader } from "@/components/ui/PageHeader";
import { CtaBanner } from "@/components/home/CtaBanner";
import { JsonLd } from "@/components/site/JsonLd";
import { FAQS } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Is Barrio Fiesta Booth free? Are photos saved anywhere? How do I get an e-copy or print my strip? Answers to common questions about our online photobooth.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <PageHeader kicker="May tanong?" title="Frequently asked questions" />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Accordion items={FAQS} />
      </div>
      <CtaBanner />
    </>
  );
}
