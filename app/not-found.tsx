import type { Metadata } from "next";
import { Motif } from "@/components/art/Motif";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
      <div aria-hidden="true" className="relative">
        <Motif id="calesa" width={260} />
      </div>
      <p className="mt-6 font-script text-4xl text-terracotta-deep">Naligaw ka yata!</p>
      <h1 className="mt-1 font-display text-5xl font-semibold text-plum">404</h1>
      <p className="mt-3 max-w-md text-lg text-plum-soft">
        Looks like the calesa took a wrong turn. This page isn&apos;t part of the fiesta, but the booth is still open.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/booth">Open the Booth</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
