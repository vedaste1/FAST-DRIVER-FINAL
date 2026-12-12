import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/safety")({
  head: () => meta("Safety", "FAST DRIVE's safety commitment: verified drivers, no impaired driving, and safe transport on land, water and air."),
  component: () => (
    <InfoPage title="Our safety commitment" sub="If you have been drinking, don't drive. Book a safe driver or transportation service instead." sections={[
      { h: "Zero tolerance for impaired driving", p: "Our drivers never drive under the influence of alcohol or drugs. Any driver found unfit to drive is removed from the platform." },
      { h: "Verified, licensed drivers", p: "Every driver, captain and pilot is licence-checked and approved by our team before they can be assigned a trip." },
      { h: "Driver-only bookings", p: "Out for the evening? A FAST DRIVE driver can drive your own car so you and your vehicle get home safely." },
      { h: "Know who's coming", p: "Track your booking anytime to see your assigned driver's name, and their phone number once your trip is confirmed." },
      { h: "Report a concern", p: "If anything feels unsafe, call us on 0784 622 297 straight away. We take every report seriously." },
    ]} />
  ),
});
