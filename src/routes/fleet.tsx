import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { useVehicles, categoryLabels } from "@/lib/catalogue";

export const Route = createFileRoute("/fleet")({
  head: () => ({
    meta: [
      { title: "Our Fleet - FAST DRIVE" },
      { name: "description", content: "The FAST DRIVE transportation fleet for land, water and air travel in Rwanda." },
      { property: "og:title", content: "Our Fleet - FAST DRIVE" },
      { property: "og:description", content: "Registered FAST DRIVE vehicles and transport resources." },
    ],
  }),
  component: FleetPage,
});

const statusStyle: Record<string, string> = {
  available: "bg-primary/15 text-primary",
  reserved: "bg-yellow-500/15 text-yellow-600",
  assigned: "bg-blue-500/15 text-blue-500",
  in_service: "bg-orange-500/15 text-orange-500",
  maintenance: "bg-destructive/15 text-destructive",
  inactive: "bg-muted text-muted-foreground",
};

function FleetPage() {
  const vehicles = useVehicles();
  return (
    <SiteLayout>
      <PageHeader title="Our fleet" sub="Transportation resources registered with FAST DRIVE - real vehicles, real availability." />
      <section className="mx-auto max-w-6xl px-4 pb-20">
        {vehicles.length === 0 ? (
          <div className="rounded-lg border bg-card p-8">
            <p className="text-lg font-semibold">The fleet is being onboarded.</p>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Vehicles published by FAST DRIVE will appear here. Need transport now? Send a request and we will assign the right vehicle and driver.
            </p>
            <Link to="/book" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Request a driver</Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <article key={v.id} className="overflow-hidden rounded-lg border bg-card">
                {v.image_url
                  ? <img src={v.image_url} alt={v.name} loading="lazy" className="h-44 w-full object-cover" />
                  : <div className="flex h-44 items-center justify-center bg-secondary text-muted-foreground">{categoryLabels[v.category] ?? v.category}</div>}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-card-title">{v.name}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyle[v.status] ?? "bg-muted"}`}>{v.status.replace("_", " ")}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{v.transport_type || categoryLabels[v.category]} · up to {v.capacity} passengers</p>
                  {v.description && <p className="mt-2 text-sm text-muted-foreground">{v.description}</p>}
                  {v.features.length > 0 && <p className="mt-2 text-xs text-muted-foreground">{v.features.join(" · ")}</p>}
                  <Link to="/book" search={{ category: v.category }} className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Request booking</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
