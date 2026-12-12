import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useServices, useVehicles, categoryLabels, formatRwf } from "@/lib/catalogue";
import { services as categoryContent } from "@/lib/content";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FAST DRIVE - Book a Safe Driver on Land, Water & Air" },
      { name: "description", content: "Professional drivers and transport services in Rwanda. Book land, water, air or special event transport. Don't drink and drive - book FAST DRIVE." },
      { property: "og:title", content: "FAST DRIVE - Book a Safe Driver" },
      { property: "og:description", content: "Professional drivers and transport services on land, water and air." },
    ],
  }),
  component: Index,
});

type Review = { id: string; customer_name: string; service: string; rating: number; comment: string; created_at: string };

const howItWorks = [
  { n: "1", title: "Choose your transport", text: "Land, water, air or a full event package." },
  { n: "2", title: "Send your request", text: "Tell us the journey, date and passengers. No account needed." },
  { n: "3", title: "We confirm and drive", text: "We assign a verified driver and you track everything with your reference." },
];

const whyUs = [
  { title: "Verified drivers", text: "Every driver is licence-checked before taking a single trip." },
  { title: "Any way you travel", text: "Road, lake and sky - one team for all of it." },
  { title: "Clear prices", text: "You see the fare before booking, and a quotation for events." },
  { title: "Safe nights out", text: "Drink? Don't drive. Book a driver who takes you and your car home." },
];

const faqs = [
  { q: "How do I book a driver?", a: "Use the booking page: pick your transport type, service and journey details. You get a reference number to track everything. No account needed." },
  { q: "How much does a trip cost?", a: "Each service shows its starting fare in RWF. Event transport is quoted after we review your requirements." },
  { q: "Can I book many vehicles for a wedding or conference?", a: "Yes - the special events module lets you request several vehicles, multiple pickup points and a full quotation in one request." },
  { q: "When is my booking confirmed?", a: "Once FAST DRIVE reviews it. We confirm the driver, final fare and details by phone, and your tracking page shows each step." },
];

function Index() {
  const services = useServices();
  const vehicles = useVehicles(3);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    supabase.rpc("get_public_reviews").then(({ data }) => setReviews(((data as Review[] | null) ?? []).slice(0, 3)));
  }, []);

  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <img src={hero} alt="Professional driver at night" className="absolute inset-0 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 py-28 md:py-32">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Professional transport · Rwanda</p>
          <h1 className="mt-4 max-w-2xl text-5xl leading-tight md:text-6xl">Get there safely. Every time.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Qualified drivers on land, water and air - for daily trips, special events, and nights you shouldn't drive.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/book" className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">Book a driver</Link>
            <Link to="/events/book" className="rounded-md border border-white/30 px-6 py-3 font-semibold hover:bg-secondary">Plan an event</Link>
            <Link to="/plan-trip" className="rounded-md px-6 py-3 font-semibold text-muted-foreground hover:text-foreground">Ask the AI advisor →</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground">
            <span>✓ No account needed to book</span>
            <span>✓ Verified drivers</span>
            <span>✓ Prices in RWF</span>
          </div>
        </div>
      </section>
      <div className="road-stripe" />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categoryContent.map((s) => (
            <Link key={s.key} to="/services" className="group overflow-hidden rounded-lg border bg-card transition hover:border-primary">
              <img src={s.image} alt={s.title} loading="lazy" width={1024} height={768} className="h-36 w-full object-cover" />
              <div className="p-5">
                <h3 className="text-xl group-hover:text-primary">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl">Popular services</h2>
            <p className="mt-1 text-muted-foreground">Real services from our catalogue, with their starting fares.</p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-primary underline">All services →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.slice(0, 4).map((s) => (
            <Link key={s.id} to="/services/$slug" params={{ slug: s.slug }} className="rounded-lg border bg-card p-5 transition hover:border-primary">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{categoryLabels[s.category] ?? s.category}</p>
              <h3 className="mt-1 font-semibold">{s.name}</h3>
              <p className="mt-2 text-sm font-semibold text-primary">{s.base_price_rwf != null ? `From ${formatRwf(s.base_price_rwf)}` : "On request"}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y bg-secondary/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Special events</p>
            <h2 className="mt-2 text-4xl">One request for the whole event</h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Weddings, conferences, school trips, VIP guests. Tell us how many vehicles you need, from how many pickup points,
              and we prepare a quotation you can approve online.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/events/book" className="rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Book event transport</Link>
              <Link to="/track" className="rounded-md border px-5 py-2.5 font-semibold">Track an event request</Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {["Multiple vehicles in one booking", "Several pickup points", "Quotation before confirmation", "VIP and accessibility options", "Return transport and schedules", "Payment tracking"].map((f) => (
              <li key={f} className="rounded-md border bg-card p-3">✓ {f}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl">How FAST DRIVE works</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {howItWorks.map((s) => (
            <div key={s.n} className="rounded-lg border bg-card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-display text-lg text-primary-foreground">{s.n}</span>
              <h3 className="mt-4 text-xl">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-3xl">Why choose FAST DRIVE</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyUs.map((w) => (
            <div key={w.title} className="rounded-lg border bg-card p-5">
              <h3 className="font-semibold">{w.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      {vehicles.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="text-3xl">Featured vehicles</h2>
          <p className="mt-1 text-muted-foreground">From our registered fleet.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <div key={v.id} className="overflow-hidden rounded-lg border bg-card">
                {v.image_url && <img src={v.image_url} alt={v.name} loading="lazy" className="h-40 w-full object-cover" />}
                <div className="p-5">
                  <h3 className="font-semibold">{v.name}</h3>
                  <p className="text-sm text-muted-foreground">{v.transport_type || v.category} · up to {v.capacity} passengers</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="flex items-end justify-between">
            <h2 className="text-3xl">Customer testimonials</h2>
            <Link to="/reviews" className="text-sm font-semibold text-primary underline">All reviews →</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="rounded-lg border bg-card p-5">
                <p className="text-primary">{"★".repeat(r.rating)}<span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span></p>
                <blockquote className="mt-2 text-sm">{r.comment}</blockquote>
                <figcaption className="mt-3 text-xs text-muted-foreground">- {r.customer_name}, {r.service}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-3xl">Frequently asked questions</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-lg border bg-card p-5">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <Link to="/faq" className="mt-4 inline-block text-sm font-semibold text-primary underline">More questions →</Link>
      </section>

      <section className="border-t bg-secondary/50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-10">
          <div>
            <h2 className="text-2xl">Ready to go?</h2>
            <p className="mt-1 text-muted-foreground">Book a driver, plan an event, or call us on 0784 622 297.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/book" className="rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Book now</Link>
            <Link to="/contact" className="rounded-md border px-5 py-2.5 font-semibold">Contact us</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
