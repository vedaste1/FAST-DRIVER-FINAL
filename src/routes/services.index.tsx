import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/SiteLayout";
import { useServices, categoryLabels, categoryDescriptions, formatRwf } from "@/lib/catalogue";
import land from "@/assets/land.jpg";
import water from "@/assets/water.jpg";
import air from "@/assets/air.jpg";
import event from "@/assets/event.jpg";

export const Route = createFileRoute("/services/")({
  component: ServicesPage,
});

export const categoryImages: Record<string, string> = { land, water, air, special: event, event };

function ServicesPage() {
  const services = useServices();
  const categories = ["land", "water", "air", "special", "event"] as const;

  return (
    <>
      <PageHeader title="Our services" sub="Book a vehicle with a driver, or a driver only - on land, on water or in the air." />
      <section className="mx-auto max-w-6xl space-y-14 px-4 pb-20">
        {categories.map((cat) => {
          const list = services.filter((s) => s.category === cat);
          if (list.length === 0) return null;
          return (
            <div key={cat} id={cat} className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-3xl">{categoryLabels[cat]}</h2>
                  <p className="mt-1 text-muted-foreground">{categoryDescriptions[cat]}</p>
                </div>
                {cat === "event" && <Link to="/events/book" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Book event transport</Link>}
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((s) => (
                  <Link key={s.id} to="/services/$slug" params={{ slug: s.slug }} className="group overflow-hidden rounded-lg border bg-card transition hover:border-primary">
                    <img src={categoryImages[cat]} alt={`${categoryLabels[cat]} transport`} loading="lazy" width={1024} height={768} className="h-40 w-full object-cover" />
                    <div className="p-5">
                      <h3 className="text-xl group-hover:text-primary">{s.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                      <p className="mt-3 text-sm font-semibold text-primary">{s.base_price_rwf != null ? `From ${formatRwf(s.base_price_rwf)}` : "On request"}</p>
                      {s.capacity && <p className="text-xs text-muted-foreground">Up to {s.capacity} passengers</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
