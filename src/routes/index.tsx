import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { services } from "@/lib/content";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FAST DRIVE — Book a Safe Driver on Land, Water & Air" },
      { name: "description", content: "Professional drivers and transport services. Don't drink and drive — book FAST DRIVE." },
      { property: "og:title", content: "FAST DRIVE — Book a Safe Driver" },
      { property: "og:description", content: "Professional drivers and transport services on land, water and air." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <img src={hero} alt="Professional driver at night" className="absolute inset-0 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 py-32">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Professional transport</p>
          <h1 className="mt-4 max-w-2xl text-5xl leading-tight md:text-6xl">Get there safely. Every time.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Qualified drivers on land, water and air — for daily trips, special events, and nights you shouldn't drive.
          </p>
          <div className="mt-8 flex gap-3">
            <Link to="/plan-trip" className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">Plan my trip with AI</Link>
            <Link to="/services" className="rounded-md border px-6 py-3 font-semibold hover:bg-secondary">Our services</Link>
          </div>
        </div>
      </section>
      <div className="road-stripe" />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => (
          <Link key={s.key} to="/services" className="rounded-lg border bg-card p-6 transition hover:border-primary">
            <img src={s.image} alt={s.title} loading="lazy" width={1024} height={768} className="-mx-6 -mt-6 mb-2 h-40 w-[calc(100%+3rem)] max-w-none rounded-t-lg object-cover" />
            <h3 className="mt-3 text-xl">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </Link>
        ))}
      </section>
    </SiteLayout>
  );
}
