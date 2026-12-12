import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/terms")({
  head: () => meta("Terms of Service", "The terms that apply when you book or drive with FAST DRIVE."),
  component: () => (
    <InfoPage title="Terms of service" sub="Please read these terms before booking or driving with FAST DRIVE." sections={[
      { h: "Bookings", p: "A booking request is confirmed only once FAST DRIVE contacts you and its status shows as confirmed. Provide accurate trip and contact details." },
      { h: "Fares and payment", p: "Fares are agreed with FAST DRIVE before the trip is confirmed." },
      { h: "Cancellations", p: "Let us know as early as possible if you need to cancel by calling 0784 622 297." },
      { h: "Passenger conduct", p: "Passengers must respect drivers and follow safety instructions. Drivers may refuse a trip that is unsafe." },
      { h: "Drivers", p: "Drivers must hold a valid licence, keep their details up to date, and never drive while impaired." },
    ]} />
  ),
});
