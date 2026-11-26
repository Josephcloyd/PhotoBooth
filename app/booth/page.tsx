import type { Metadata } from "next";
import { Suspense } from "react";
import { BoothApp } from "@/components/booth/BoothApp";

export const metadata: Metadata = {
  title: "Open the Booth",
  description:
    "Choose a layout and a Filipino fiesta template, snap photos with your camera, add a filter and download or print your photo strip, all in your browser.",
  alternates: { canonical: "/booth" },
};

export default function BoothPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-24 text-center font-display text-xl text-plum">Setting up the booth…</div>}>
      <BoothApp />
    </Suspense>
  );
}
