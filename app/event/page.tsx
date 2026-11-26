import type { Metadata } from "next";
import { EventSetup } from "@/components/event/EventSetup";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Event Mode Setup",
  description:
    "Turn a tablet or laptop into a self-serve photobooth for your party: event name, hashtag and logo on every strip, full screen, and automatic reset for the next guest.",
  alternates: { canonical: "/event" },
};

export default function EventPage() {
  return (
    <>
      <PageHeader kicker="Para sa host" title="Event mode">
        Set up a self-serve booth for your party in a minute. Guests just tap Start. Everything still stays on the device.
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EventSetup />
      </div>
    </>
  );
}
