import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/privacy")({
  head: () => meta("Privacy Policy", "How FAST DRIVE collects, uses and protects your personal information."),
  component: () => (
    <InfoPage title="Privacy policy" sub="How we look after your information." sections={[
      { h: "What we collect", p: "Your name, phone number, email (optional) and trip details when you book; and name, phone and licence details when you apply as a driver." },
      { h: "How we use it", p: "Only to arrange and confirm your trip, assign a driver, and contact you about your booking." },
      { h: "Who can see it", p: "Booking details are visible only to FAST DRIVE administrators and the driver assigned to your trip. Your driver's phone number is shared with you once the trip is confirmed." },
      { h: "Reviews", p: "When you leave a review, your rating, first name, review date, service and comment are shown publicly. Public reviews do not expose your linked booking details, booking reference, phone number, email or trip details. Full review records, including linked booking identifiers, are accessible only to FAST DRIVE administrators." },
      { h: "Visitor analytics", p: <>We use Lovable's visitor analytics to record pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. It uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" className="underline underline-offset-4">Lovable's privacy policy</a> explains how it handles it. Detailed data is kept for 90 days and daily summaries for a year.</> },
      { h: "When analytics is recorded", p: "We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you." },
      { h: "Hosting and account sign-in", p: "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. Driver and administrator account information is handled by Lovable Cloud, which also stores our booking, driver and review records. Signing in saves session information in your browser's local storage to keep you signed in until you sign out or the session expires." },
      { h: "AI Advisor", p: "When you use the AI Advisor, the transport needs you enter are sent through Lovable's AI Gateway to OpenAI to generate a recommendation. Avoid entering sensitive information or payment details in your request." },
      { h: "Fonts", p: "Our pages load fonts from Google Fonts. Your browser sends Google your IP address and browser request information to download these fonts." },
      { h: "Contact", p: "For any privacy question or to have your data removed, email muhirevedaste@gmail.com." },
    ]} />
  ),
});
