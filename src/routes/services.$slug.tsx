import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/SiteLayout";
import { SERVICE_COLUMNS, categoryLabels, formatRwf, type ServiceRow } from "@/lib/catalogue";
import { categoryImages } from "./services.index";

export const Route = createFileRoute("/services/$slug")({
  component: ServiceDetail,
});

function ServiceDetail() {
  const { slug } = Route.useParams();
  const [service, setService] = useState<ServiceRow | null | undefined>(undefined);

  useEffect(() => {
    supabase.from("services").select(SERVICE_COLUMNS).eq("slug", slug).eq("active", true).maybeSingle()
      .then(({ data }) => setService((data as ServiceRow | null) ?? null));
  }, [slug]);

  if (service === undefined) return <p className="mx-auto max-w-3xl px-4 py-20 text-muted-foreground">Loading...</p>;
  if (service === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <h1 className="text-3xl">Service not found</h1>
        <p className="mt-2 text-muted-foreground">This service may have been removed. <Link to="/services" className="text-primary underline">See all services</Link>.</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={service.name} sub={categoryLabels[service.category] ?? service.category} />
      <section className="mx-auto max-w-4xl px-4 pb-20">
        <img src={categoryImages[service.category]} alt={service.name} width={1024} height={768} className="h-64 w-full rounded-lg object-cover" />
        <div className="mt-6 grid gap-8 md:grid-cols-[1fr_300px]">
          <div>
            <p className="text-lg text-muted-foreground">{service.description}</p>
            {service.features.length > 0 && (
              <>
                <h2 className="mt-8 text-xl">What's included</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {service.features.map((f) => <li key={f} className="rounded-full border px-3 py-1 text-sm">{f}</li>)}
                </ul>
              </>
            )}
          </div>
          <aside className="h-fit rounded-lg border bg-card p-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Price</p>
            <p className="mt-1 text-2xl font-semibold text-primary">{service.base_price_rwf != null ? formatRwf(service.base_price_rwf) : "On request"}</p>
            <p className="mt-1 text-xs text-muted-foreground">{service.price_note ?? "Final fare confirmed when your booking is reviewed."}</p>
            {service.capacity && <p className="mt-3 text-sm">Capacity: up to {service.capacity} passengers</p>}
            <Link to="/book" className="mt-5 block rounded-md bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">Book this service</Link>
            <Link to="/events/book" className="mt-2 block rounded-md border px-4 py-2.5 text-center text-sm font-semibold">Planning an event?</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
