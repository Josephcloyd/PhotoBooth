import { notFound } from "next/navigation";
import { ShowcaseRenderer } from "./ShowcaseRenderer";

export const metadata = { robots: { index: false } };

/** Dev-only: renders every showcase strip for scripts/render-showcase.mjs. 404 in production. */
export default function ShowcasePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ShowcaseRenderer />;
}
