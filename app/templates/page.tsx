import type { Metadata } from "next";
import { TemplateGallery } from "@/components/templates/TemplateGallery";
import { PageHeader } from "@/components/ui/PageHeader";
import { CtaBanner } from "@/components/home/CtaBanner";

export const metadata: Metadata = {
  title: "Photobooth Templates",
  description:
    "Nine hand-painted Filipino fiesta photobooth templates (Banderitas, Maria Clara, Sampaguita, Capiz Window and more), in elegant, cute, vintage and fun styles.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <>
      <PageHeader kicker="Mga disenyo" title="Templates">
        Every template adapts to all six layouts. Pick one you love and we&apos;ll open the booth with it ready.
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <TemplateGallery />
      </div>
      <CtaBanner title="Found your favorite?" sub="Open the booth and make it yours with a caption and a date stamp." />
    </>
  );
}
