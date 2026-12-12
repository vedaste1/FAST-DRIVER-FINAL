import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { drivers } from "@/lib/content";

export const Route = createFileRoute("/drivers")({
  head: () => ({
    meta: [
      { title: "Verified Drivers — FAST DRIVE" },
      { name: "description", content: "Meet FAST DRIVE's verified land, water and air drivers." },
      { property: "og:title", content: "Verified Drivers — FAST DRIVE" },
      { property: "og:description", content: "Meet FAST DRIVE's verified land, water and air drivers." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHeader title="Our drivers" sub="Every driver is licence-checked and verified before taking a trip." />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-12 sm:grid-cols-2 lg:grid-cols-4">
        {drivers.map((d) => (
          <div key={d.name} className="rounded-lg border bg-card p-6">
            <img src={d.photo} alt={d.name} loading="lazy" width={816} height={816} className="aspect-square w-full rounded-md object-cover" />
            <h3 className="mt-4 text-lg">{d.name}</h3>
            <p className="text-sm text-primary">{d.type}</p>
            <p className="mt-2 text-sm text-muted-foreground">{d.years} years · ★ {d.rating}</p>
          </div>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-lg bg-secondary p-8">
          <h2 className="text-2xl">Want to drive with us?</h2>
          <p className="mt-2 text-muted-foreground">Create a driver account and send your licence details. We review every application.</p>
          <a href="/auth" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Apply as a driver</a>
        </div>
      </section>
    </SiteLayout>
  ),
});
