import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/faq")({
  head: () => meta("FAQ", "Answers to common questions about booking a FAST DRIVE driver, tracking trips and becoming a driver."),
  component: () => (
    <InfoPage title="Frequently asked questions" sub="Everything you need to know before you book." sections={[
      { h: "How do I book a driver?", p: "Open the Book page, fill in your trip details and submit. You'll get a reference number straight away, and our team will call you to confirm." },
      { h: "Can I hire a driver for my own car?", p: "Yes. Choose a driver-only booking and a verified driver will drive your vehicle for you." },
      { h: "How do I check my booking?", p: "Go to Track booking and enter your reference number and the phone number you booked with. You'll see the status and your driver's details." },
      { h: "Are your drivers verified?", p: "Every driver submits their licence details and is reviewed and approved by FAST DRIVE before taking any trip." },
      { h: "I've been drinking — can you help?", p: "Yes. Never drive after drinking. Book a driver-only trip and a sober, verified driver will take you and your car home safely." },
      { h: "How do I become a driver?", p: "Click Driver login, create an account and submit your licence details. We'll review your application." },
      { h: "How do I pay?", p: "For now, the fare is agreed with our team when we call to confirm your trip. Online payment is coming soon." },
    ]} />
  ),
});
