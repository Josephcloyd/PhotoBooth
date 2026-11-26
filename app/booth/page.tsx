import type { Metadata } from "next";
import { Suspense } from "react";
import { BoothApp, BoothFallback } from "@/components/booth/BoothApp";

export const metadata: Metadata = {
  title: "Open the Booth",
  description:
    "Choose a layout and a Filipino fiesta template, snap photos with your camera, add a filter and download or print your photo strip, all in your browser.",
  alternates: { canonical: "/booth" },
};

export default function BoothPage() {
  // The booth reads ?template= / event links on the client; until then the
  // fallback shows the same first screen, fully rendered.
  return (
    <Suspense fallback={<BoothFallback />}>
      <BoothApp />
    </Suspense>
  );
}
