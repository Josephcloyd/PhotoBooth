import { Hero } from "@/components/home/Hero";
import { HowItWorksSteps } from "@/components/home/HowItWorksSteps";
import { TemplateCarousel } from "@/components/home/TemplateCarousel";
import { FilterShowcase } from "@/components/home/FilterShowcase";
import { LayoutOptions } from "@/components/home/LayoutOptions";
import { PerfectFor } from "@/components/home/PerfectFor";
import { CtaBanner } from "@/components/home/CtaBanner";
import { JsonLd } from "@/components/site/JsonLd";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE.name,
          url: SITE.url,
          description: SITE.description,
          applicationCategory: "PhotographyApplication",
          operatingSystem: "Any (web browser)",
          browserRequirements: "Requires a modern browser with camera access (optional; photo upload also supported).",
          offers: { "@type": "Offer", price: "0", priceCurrency: "PHP" },
          featureList: [
            "2, 4 and 6 cut photo strip layouts",
            "9 Filipino fiesta templates",
            "Vintage, Rosy and In Love filters",
            "300 DPI PNG download, phone JPG and printing",
            "No uploads: photos stay on your device",
          ],
        }}
      />
      <Hero />
      <HowItWorksSteps />
      <TemplateCarousel />
      <FilterShowcase />
      <LayoutOptions />
      <PerfectFor />
      <CtaBanner />
    </>
  );
}
