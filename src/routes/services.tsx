import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { services } from "@/lib/content";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — FAST DRIVE" },
      { name: "description", content: "Land, water, air and event transportation with qualified drivers." },
      { property: "og:title", content: "Services — FAST DRIVE" },
      { property: "og:description", content: "Land, water, air and event transportation with qualified drivers." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHeader title="Our services" sub="Book a vehicle with a driver, or a driver only — on land, water or in the air." />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 md:grid-cols-2">
        {services.map((s) => (
          <div key={s.key} className="rounded-lg border bg-card p-8">
            <img src={s.image} alt={s.title} loading="lazy" width={1024} height={768} className="-mx-8 -mt-8 mb-2 h-56 w-[calc(100%+4rem)] max-w-none rounded-t-lg object-cover" />
            <h2 className="mt-4 text-2xl">{s.title}</h2>
            <p className="mt-2 text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  ),
});
