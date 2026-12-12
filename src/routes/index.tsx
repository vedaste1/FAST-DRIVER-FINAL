import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useServices, useVehicles, categoryLabels, formatRwf } from "@/lib/catalogue";
import hero from "@/assets/hero.jpg";
import land from "@/assets/land.jpg";
import water from "@/assets/water.jpg";
import air from "@/assets/air.jpg";
import event from "@/assets/event.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FAST DRIVE - Transport & Driver Booking in Rwanda | Land, Water, Air & Events" },
      { name: "description", content: "Discover reliable, comfortable transportation across Rwanda: professional drivers for land, water, air, special events and group travel. Book online or plan your event with FAST DRIVE." },
      { property: "og:title", content: "FAST DRIVE - Travel Smarter. Go Further." },
      { property: "og:description", content: "Land, water, air and special event transportation across Rwanda with professional drivers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const IMAGES: Record<string, string> = { land, water, air, special: event, event };

type Review = { id: string; customer_name: string; service: string; rating: number; comment: string; created_at: string };

const ICONS: Record<string, string> = {
  shield: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z",
  calendar: "M4 7h16v13H4zM8 3v4M16 3v4M4 11h16",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  support: "M4 12a8 8 0 0116 0v4a3 3 0 01-3 3h-2M4 12v4a3 3 0 003 3h1",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 016 0v3",
  users: "M8 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 8a3 3 0 10-2-5M22 20c0-2.5-2-4.2-5-4.8",
};

function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className ?? "h-6 w-6"} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string | undefined }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>}
      <h2 className="mt-2 text-section">{title}</h2>
      {sub && <p className="mt-3 text-muted-foreground">{sub}</p>}
    </div>
  );
}

function HomePage() {
  const services = useServices();
  const vehicles = useVehicles(6);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    supabase.rpc("get_public_reviews").then(({ data }) => setReviews((data as Review[] | null) ?? []));
  }, []);

  return (
    <SiteLayout>
      <Hero />
      <BookingWidget />
      <ServicesSection services={services} />
      <Experiences services={services} />
      <EventsPromo />
      <WhyChoose />
      <Rwanda />
      <HowItWorks />
      <Fleet vehicles={vehicles} />
      <Testimonials reviews={reviews} />
      <CompanyTrust />
      <Faq />
      <FinalCta />
    </SiteLayout>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <img src={hero} alt="FAST DRIVE professional driver ready for the road" className="absolute inset-0 h-full w-full object-cover" />
      <div className="hero-overlay-strong absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4 pb-44 pt-20 md:pt-28">
        <p className="fade-up text-sm font-semibold uppercase tracking-widest text-[#FFB900]">FAST DRIVE · Rwanda · Land · Water · Air</p>
        <h1 className="fade-up-1 mt-4 max-w-3xl text-hero text-white">
          Travel Smarter. <span className="text-[#FFB900]">Go Further</span> with FAST DRIVE.
        </h1>
        <p className="fade-up-2 mt-6 max-w-xl text-base text-white/80 md:text-lg">
          Reliable, safe and comfortable transportation across Rwanda, by land, water and air, for every journey and special event.
        </p>
        <div className="fade-up-2 mt-8 flex flex-wrap gap-3">
          <Link to="/book" className="btn-blue px-6 py-3 text-base">Book Your Journey</Link>
          <Link to="/services" className="rounded-md border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10">Explore Our Services</Link>
          <Link to="/track" className="rounded-md px-6 py-3 font-semibold text-white/70 hover:text-white">Track Booking →</Link>
        </div>
        <div className="fade-up-3 mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-white/85">
          <span className="flex items-center gap-2"><Icon name="shield" className="h-4 w-4 text-[#FFB900]" /> Professional Drivers</span>
          <span className="flex items-center gap-2"><Icon name="layers" className="h-4 w-4 text-[#FFB900]" /> Modern Fleet</span>
          <span className="flex items-center gap-2"><Icon name="support" className="h-4 w-4 text-[#FFB900]" /> Customer Support</span>
        </div>
      </div>
    </section>
  );
}

function BookingWidget() {
  const nav = useNavigate();
  const [tab, setTab] = useState<"ride" | "event" | "ai">("ride");
  const [cat, setCat] = useState("land");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [needs, setNeeds] = useState("");

  const field = "w-full rounded-md border bg-background px-3 py-2 text-sm";
  const tabs = [
    { id: "ride", label: "Book a Ride" },
    { id: "event", label: "Special Events" },
    { id: "ai", label: "AI Trip Advisor" },
  ] as const;

  function searchRide(e: React.FormEvent) {
    e.preventDefault();
    nav({
      to: "/book",
      search: {
        category: cat,
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        ...(date ? { date } : {}),
        passengers,
      },
    });
  }

  function askAi(e: React.FormEvent) {
    e.preventDefault();
    nav({ to: "/plan-trip", search: needs.trim() ? { q: needs.trim() } : {} });
  }

  return (
    <div className="relative z-10 mx-auto -mt-28 max-w-6xl px-4">
      <div className="card-glow rounded-xl border bg-card p-5 md:p-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-secondary hover:opacity-90"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "ride" && (
          <form onSubmit={searchRide} className="mt-5 grid gap-3 md:grid-cols-6">
            <label className="text-xs text-muted-foreground md:col-span-1">Category
              <select className={`${field} mt-1`} value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="land">Land</option><option value="water">Water</option><option value="air">Air</option><option value="special">Special</option>
              </select>
            </label>
            <label className="text-xs text-muted-foreground md:col-span-2">Pickup location
              <input className={`${field} mt-1`} placeholder="e.g. Kigali Airport" value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className="text-xs text-muted-foreground md:col-span-2">Destination
              <input className={`${field} mt-1`} placeholder="e.g. Musanze" value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
            <label className="text-xs text-muted-foreground">Passengers
              <input className={`${field} mt-1`} type="number" min={1} max={60} value={passengers} onChange={(e) => setPassengers(Number(e.target.value))} />
            </label>
            <label className="text-xs text-muted-foreground md:col-span-2">Travel date
              <input className={`${field} mt-1`} type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <div className="flex items-end md:col-span-4">
              <button className="w-full rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 md:w-auto">Search availability</button>
            </div>
          </form>
        )}

        {tab === "event" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm text-muted-foreground">
              Weddings, conferences, school trips, VIP guests - request several vehicles, multiple pickup points and a coordinated schedule, and receive a quotation.
            </p>
            <Link to="/events/book" className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">Plan Your Event</Link>
          </div>
        )}

        {tab === "ai" && (
          <form onSubmit={askAi} className="mt-5 flex flex-col gap-3 md:flex-row">
            <input className={field} placeholder="Describe your trip: where, when, how many people..." value={needs} onChange={(e) => setNeeds(e.target.value)} maxLength={1500} />
            <button className="whitespace-nowrap rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">Ask the advisor</button>
          </form>
        )}
      </div>
    </div>
  );
}

const SERVICE_CARDS = [
  { cat: "land", title: "Land Transport", text: "Luxury cars, taxis, SUVs, minibuses, buses and airport transfers with professional drivers.", features: ["Cars, taxis, SUVs", "Minibuses & buses", "Airport transfers"], bookTo: "land" },
  { cat: "water", title: "Water Transport", text: "Boat trips, private charters and group water transportation with licensed captains.", features: ["Boat trips", "Private charters", "Group transport"], bookTo: "water" },
  { cat: "air", title: "Air Transport", text: "Private air charter and helicopter transportation with certified pilots.", features: ["Private charter", "Helicopter transport", "Certified pilots"], bookTo: "air" },
  { cat: "special", title: "Special Events", text: "Weddings, conferences, funerals, corporate events and celebrations - fully coordinated.", features: ["Weddings & conferences", "Multiple vehicles", "Coordinated schedules"], bookTo: "special" },
  { cat: "event", title: "Group & Tourism Travel", text: "Group excursions, tourism trips and organized transportation for teams and families.", features: ["Group excursions", "Tourism trips", "Organized transport"], bookTo: "event" },
] as const;

function ServicesSection({ services }: { services: ReturnType<typeof useServices> }) {
  const cards = SERVICE_CARDS.map((c) => ({ ...c, count: services.filter((s) => s.category === c.cat).length })).filter((c) => c.count > 0);
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Our services" title="Explore our transportation services" sub="Every service below is configured and bookable through FAST DRIVE." />
        <Link to="/services" className="text-sm font-semibold text-primary underline">View all services →</Link>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <article key={c.cat} className="group overflow-hidden rounded-lg border bg-card transition hover:border-primary">
            <img src={IMAGES[c.cat] ?? event} alt={`${c.title} in Rwanda`} loading="lazy" width={1024} height={768} className="h-44 w-full object-cover" />
            <div className="p-5">
              <h3 className="text-xl group-hover:text-primary">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {c.features.map((f) => <li key={f} className="text-muted-foreground">✓ {f}</li>)}
              </ul>
              <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">{c.count} service{c.count > 1 ? "s" : ""} available</p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <Link to="/services" hash={c.cat} className="text-sm font-semibold text-primary hover:underline">Explore →</Link>
                {c.cat === "event"
                  ? <Link to="/events/book" className="rounded-md bg-[#FFB900] px-3 py-1.5 text-sm font-bold text-[#071A35] transition hover:bg-[#EAA800]">Plan event</Link>
                  : <Link to="/book" search={{ category: c.bookTo }} className="rounded-md bg-[#FFB900] px-3 py-1.5 text-sm font-bold text-[#071A35] transition hover:bg-[#EAA800]">Book now</Link>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Experiences({ services }: { services: ReturnType<typeof useServices> }) {
  const featured = services.filter((s) => s.featured).slice(0, 6);
  const list = featured.length > 0 ? featured : [];
  return (
    <section className="border-y bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading eyebrow="Featured experiences" title="More Than Transportation. It's an Experience." sub="Hand-picked services for executive travel, family journeys, airport runs, private charters and VIP guests." />
        {list.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <Link key={s.id} to="/services/$slug" params={{ slug: s.slug }} className="group overflow-hidden rounded-lg border bg-card transition hover:border-primary">
                <img src={IMAGES[s.category] ?? event} alt={`${s.name} experience`} loading="lazy" width={1024} height={768} className="h-40 w-full object-cover" />
                <div className="p-5">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{categoryLabels[s.category] ?? s.category}</p>
                  <h3 className="mt-1 text-lg group-hover:text-primary">{s.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                  <p className="mt-2 text-sm font-semibold text-primary">{s.base_price_rwf != null ? `From ${formatRwf(s.base_price_rwf)}` : "On request"}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-lg border bg-card p-8 text-center">
            <p className="text-muted-foreground">Featured experiences are curated by the FAST DRIVE team. Explore the full catalogue to find yours.</p>
            <Link to="/services" className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Explore all services</Link>
          </div>
        )}
      </div>
    </section>
  );
}

function EventsPromo() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="overflow-hidden rounded-xl bg-[#071A35] text-white shadow-xl">
        <div className="grid md:grid-cols-2">
          <img src={event} alt="Wedding and conference transportation by FAST DRIVE" loading="lazy" width={1024} height={768} className="h-64 w-full object-cover md:h-full" />
          <div className="p-8 md:p-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#FFB900]">Special events</p>
            <h2 className="mt-2 text-section text-white">Perfect for Your Special Events.</h2>
            <p className="mt-4 text-white/75">
              Weddings, corporate events, conferences, school trips and more. Let FAST DRIVE coordinate transportation for your important occasions.
            </p>
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              {["Multiple vehicles in one request", "Multiple pickup locations", "Coordinated transportation schedules", "Return transport & waiting time", "VIP and accessibility options", "Personal quotation before confirmation"].map((f) => (
                <li key={f} className="rounded-md border border-white/15 bg-white/5 p-2.5 text-white/90">✓ {f}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/events/book" className="btn-gold">Plan Your Event</Link>
              <Link to="/track" className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Track event request</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const WHY = [
  { icon: "shield", title: "Professional, approved drivers", text: "Every driver is reviewed and approved by FAST DRIVE before receiving trips." },
  { icon: "calendar", title: "Convenient booking", text: "Book online in minutes, without creating an account." },
  { icon: "layers", title: "Multiple transport options", text: "Land, water, air, special and group transport in one place." },
  { icon: "support", title: "Customer assistance", text: "Real people reachable by phone and email in Kigali." },
  { icon: "receipt", title: "Transparent quotations", text: "Starting fares are shown up front; events get a written quotation." },
  { icon: "lock", title: "Secure booking management", text: "Reference + phone tracking and role-based access to your data." },
  { icon: "users", title: "Organized event transport", text: "Many vehicles, pickup points and schedules handled as one event." },
];

function WhyChoose() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <SectionHeading eyebrow="Why FAST DRIVE" title="Why choose FAST DRIVE?" sub="What we actually deliver, every day." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY.map((w) => (
          <div key={w.title} className="rounded-lg border bg-card p-5">
            <span className="inline-flex rounded-md bg-primary/15 p-2.5 text-primary"><Icon name={w.icon} /></span>
            <h3 className="mt-3 font-semibold">{w.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{w.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const DESTINATIONS = [
  { name: "Kigali", text: "The capital: airports, hotels, conferences and city transfers.", grad: "from-[#071A35] to-[#1264D8]" },
  { name: "Lake Kivu", text: "Lakeside towns and boat experiences on Rwanda's great lake.", grad: "from-[#04263b] to-[#0e7490]" },
  { name: "Musanze", text: "Gateway to the volcanoes and gorilla trekking in the north.", grad: "from-[#1c2a12] to-[#4d7c0f]" },
  { name: "Akagera National Park", text: "Safari excursions and group trips in the east.", grad: "from-[#3b2306] to-[#b45309]" },
  { name: "Nyungwe National Park", text: "Rainforest, canopy walks and long-distance transfers in the south-west.", grad: "from-[#07251a] to-[#15803d]" },
  { name: "Rubavu", text: "Beach town on Lake Kivu, popular for getaways and events.", grad: "from-[#0b1f33] to-[#0369a1]" },
];

function Rwanda() {
  return (
    <section className="border-y bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading eyebrow="Explore Rwanda" title="Discover Rwanda. Travel Without Limits." sub="We are Kigali-based and arrange transport across the country. Request a trip to your destination and we will confirm what is available." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((d) => (
            <div key={d.name} className={`flex flex-col rounded-lg border bg-gradient-to-br p-6 text-white ${d.grad}`}>
              <h3 className="text-xl">{d.name}</h3>
              <p className="mt-2 flex-1 text-sm text-white/80">{d.text}</p>
              <Link to="/book" search={{ to: d.name }} className="mt-4 inline-block self-start rounded-md border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10">
                Request transportation →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", title: "Explore Services", text: "Find the transportation you need - land, water, air or an event package." },
  { n: "02", title: "Make a Booking", text: "Submit your journey details online, no account required." },
  { n: "03", title: "Get Confirmation", text: "We review your request and confirm the driver, fare and details." },
  { n: "04", title: "Enjoy Your Journey", text: "Travel with confidence and track everything with your reference." },
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading eyebrow="Simple & clear" title="How it works" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <div key={s.n} className="relative rounded-lg border bg-card p-6">
            <span className="font-display text-4xl text-primary/40">{s.n}</span>
            <h3 className="mt-2 text-lg">{s.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Fleet({ vehicles }: { vehicles: ReturnType<typeof useVehicles> }) {
  if (vehicles.length === 0) return null;
  const statusStyle: Record<string, string> = {
    available: "bg-primary/15 text-primary",
    reserved: "bg-yellow-500/15 text-yellow-500",
    assigned: "bg-blue-500/15 text-blue-400",
    in_service: "bg-orange-500/15 text-orange-400",
    maintenance: "bg-destructive/15 text-destructive",
    inactive: "bg-muted text-muted-foreground",
  };
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Our fleet" title="Featured fleet" sub="Transport resources registered in the FAST DRIVE fleet." />
        <Link to="/fleet" className="text-sm font-semibold text-primary underline">View fleet →</Link>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((v) => (
          <article key={v.id} className="overflow-hidden rounded-lg border bg-card">
            {v.image_url
              ? <img src={v.image_url} alt={v.name} loading="lazy" className="h-40 w-full object-cover" />
              : <div className="flex h-40 items-center justify-center bg-secondary text-muted-foreground">{categoryLabels[v.category] ?? v.category}</div>}
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{v.name}</h3>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyle[v.status] ?? "bg-muted"}`}>{v.status.replace("_", " ")}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{v.transport_type || categoryLabels[v.category]} · up to {v.capacity} passengers</p>
              {v.features.length > 0 && <p className="mt-2 text-xs text-muted-foreground">{v.features.join(" · ")}</p>}
              <Link to="/book" search={{ category: v.category }} className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Request booking</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Testimonials({ reviews }: { reviews: Review[] }) {
  const avg = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;
  const shown = reviews.slice(0, 3);
  return (
    <section className="border-y bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading eyebrow="Testimonials" title="What our customers say" sub={avg ? `★ ${avg} average from ${reviews.length} verified booking review${reviews.length > 1 ? "s" : ""}.` : undefined} />
        {shown.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {shown.map((r) => (
              <figure key={r.id} className="rounded-lg border bg-card p-6">
                <p className="text-primary">{"★".repeat(r.rating)}<span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span></p>
                <blockquote className="mt-3 text-sm leading-relaxed">{r.comment}</blockquote>
                <figcaption className="mt-4 text-xs text-muted-foreground">
                  {r.customer_name} · {r.service} · {new Date(r.created_at).toLocaleDateString()}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-lg border bg-card p-8 text-center">
            <p className="text-lg">No reviews yet - and we won't invent any.</p>
            <p className="mt-2 text-sm text-muted-foreground">Travelled with FAST DRIVE? Your review helps other customers.</p>
            <Link to="/reviews" className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Write the first review</Link>
          </div>
        )}
        {shown.length > 0 && <div className="mt-6 text-center"><Link to="/reviews" className="text-sm font-semibold text-primary underline">Read all reviews / leave yours →</Link></div>}
      </div>
    </section>
  );
}

function CompanyTrust() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="grid gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionHeading eyebrow="About FAST DRIVE" title="Your Journey Matters to Us." />
          <p className="mt-4 text-muted-foreground">
            FAST DRIVE is a transportation company based in Kigali, Rwanda. We connect customers with professional drivers for land, water and air travel - and coordinate full transport plans for events.
          </p>
          <div className="mt-6 space-y-4 text-sm">
            <div className="rounded-lg border bg-card p-4"><p className="font-semibold text-primary">Mission</p><p className="mt-1 text-muted-foreground">Safe, reliable and comfortable transport for everyone - with a driver who takes the night shift when you shouldn't.</p></div>
            <div className="rounded-lg border bg-card p-4"><p className="font-semibold text-primary">Vision</p><p className="mt-1 text-muted-foreground">To be Rwanda's trusted transportation partner for everyday journeys and life's big moments.</p></div>
            <div className="rounded-lg border bg-card p-4"><p className="font-semibold text-primary">Commitment</p><p className="mt-1 text-muted-foreground">We answer the phone, we confirm before we promise, and we treat every booking - big or small - with care.</p></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg">Service coverage</h3>
            <p className="mt-2 text-sm text-muted-foreground">Kigali-based, arranging transport across Rwanda - city to city, to lakes, parks and regional destinations.</p>
          </div>
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg">Customer support</h3>
            <p className="mt-2 text-sm text-muted-foreground">Talk to a person:</p>
            <div className="mt-2 flex flex-col gap-1 text-sm">
              <a href="tel:0784622297" className="text-primary underline">0784 622 297</a>
              <a href="mailto:muhirevedaste@gmail.com" className="text-primary underline">muhirevedaste@gmail.com</a>
              <span className="text-muted-foreground">Kigali, Rwanda</span>
            </div>
          </div>
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg">Ready to travel?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Book a driver, plan an event, or ask the AI advisor what fits your trip.</p>
            <Link to="/contact" className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Contact FAST DRIVE</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  { q: "How do I book transportation?", a: "Choose a category on the booking page, select a service, enter your journey details and submit. You receive a reference number immediately." },
  { q: "Can I book without creating an account?", a: "Yes. Public booking needs no account. Accounts are only for drivers and administrators." },
  { q: "Can I request multiple vehicles?", a: "Yes - use the special events module. You can request several vehicle types with quantities, pickup points and schedules in one request." },
  { q: "How can I organize wedding transportation?", a: "Open Plan Your Event, choose the Wedding category, list the vehicles you need (e.g. 2 luxury cars, 3 minibuses, 1 bus), set pickup points and submit. We prepare a quotation for you to approve." },
  { q: "Can I request transportation for a conference?", a: "Yes. Conferences and corporate events use the same event module - include participant numbers, venue, and any VIP or accessibility needs." },
  { q: "How can I track my booking?", a: "On the Track page enter your 8-character reference and the phone number you booked with. Event requests are tracked the same way, including quotation approval." },
  { q: "How are transportation prices calculated?", a: "Each service has a starting fare in RWF. Final fares are confirmed after review. Event transport is quoted per vehicle, schedule and additional charges - you approve the quotation before the event is confirmed." },
  { q: "How can I cancel a reservation?", a: "Call 0784 622 297 with your reference number. FAST DRIVE cancels the booking and your tracking page shows it as cancelled." },
  { q: "How can I contact FAST DRIVE?", a: "Phone or WhatsApp 0784 622 297, email muhirevedaste@gmail.com, or use the Contact page." },
];

function Faq() {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-20">
      <SectionHeading eyebrow="Questions" title="Frequently asked questions" />
      <div className="mt-8 grid gap-3">
        {FAQS.map((f) => (
          <details key={f.q} className="group rounded-lg border bg-card p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <span className="text-primary transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">Still unsure? Read the <Link to="/faq" className="text-primary underline">full FAQ</Link> or <Link to="/contact" className="text-primary underline">contact us</Link>.</p>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <img src={hero} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[#071A35]/85" />
      <div className="relative mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-section text-white">Wherever You're Going, Let's Get You There.</h2>
        <p className="mx-auto mt-4 max-w-xl text-white/75">
          Your next journey starts with FAST DRIVE. Explore our services and make your reservation today.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/book" className="btn-blue px-6 py-3 text-base">Book Your Journey</Link>
          <Link to="/events/book" className="btn-gold px-6 py-3 text-base">Plan Your Special Event</Link>
          <Link to="/contact" className="rounded-md border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10">Contact Us</Link>
        </div>
      </div>
    </section>
  );
}
