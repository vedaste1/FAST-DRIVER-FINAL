import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — FAST DRIVE" },
      { name: "description", content: "Get in touch with FAST DRIVE to book a safe driver." },
      { property: "og:title", content: "Contact — FAST DRIVE" },
      { property: "og:description", content: "Get in touch with FAST DRIVE to book a safe driver." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHeader title="Contact us" sub="Available 24/7 for bookings and questions." />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 md:grid-cols-3">
        {[["Phone", "0784 622 297"], ["Email", "muhirevedaste@gmail.com"], ["Office", "Kigali, Rwanda"]].map(([k, v]) => (
          <div key={k} className="rounded-lg border bg-card p-6">
            <p className="text-sm text-primary">{k}</p>
            <p className="mt-1 text-lg">{v}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  ),
});
