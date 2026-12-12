import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { useServices, categoryLabels, categoryDescriptions, formatRwf, type ServiceRow } from "@/lib/catalogue";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Driver - FAST DRIVE" },
      { name: "description", content: "Book a safe, verified FAST DRIVE driver for land, water, air or special transport in Rwanda." },
      { property: "og:title", content: "Book a Driver - FAST DRIVE" },
      { property: "og:description", content: "Request a safe, verified FAST DRIVE driver for your trip or event." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): BookSearch => {
    const out: BookSearch = {};
    for (const key of ["category", "from", "to", "date"] as const) {
      const value = search[key];
      if (typeof value === "string" && value) out[key] = value;
    }
    const passengers = Number(search["passengers"]);
    if (Number.isFinite(passengers) && passengers > 0) out.passengers = Math.min(60, Math.floor(passengers));
    return out;
  },
  component: BookPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";
const btn = "rounded-md px-4 py-2 text-sm font-semibold";
const CATS = ["land", "water", "air", "special"] as const;

export type BookSearch = { category?: string; from?: string; to?: string; date?: string; passengers?: number };

type Form = {
  customer_name: string; phone: string; email: string;
  pickup: string; destination: string; date: string; time: string;
  passengers: number; notes: string;
};

const emptyForm: Form = { customer_name: "", phone: "", email: "", pickup: "", destination: "", date: "", time: "", passengers: 1, notes: "" };

function BookPage() {
  const services = useServices();
  const search = Route.useSearch();
  const initialCategory = search.category && (CATS as readonly string[]).includes(search.category) ? search.category : null;
  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [category, setCategory] = useState<string | null>(initialCategory);
  const [service, setService] = useState<ServiceRow | null>(null);
  const [form, setForm] = useState<Form>({
    ...emptyForm,
    pickup: search.from ?? "",
    destination: search.to ?? "",
    date: search.date ?? "",
    passengers: search.passengers ?? 1,
  });
  const [ref, setRef] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: k === "passengers" ? Number(e.target.value) : e.target.value });

  const inCategory = useMemo(() => services.filter((s) => s.category === category), [services, category]);

  async function submit() {
    setBusy(true); setErr(null);
    const id = crypto.randomUUID();
    const { error } = await supabase.from("bookings").insert({
      id,
      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      customer_email: form.email.trim() || null,
      service: service?.name ?? categoryLabels[category ?? "land"] ?? "Transport",
      service_id: service && service.id.length > 5 ? service.id : null,
      pickup: form.pickup.trim(),
      destination: form.destination.trim(),
      trip_at: new Date(`${form.date}T${form.time}`).toISOString(),
      passengers: form.passengers,
      notes: form.notes.trim() || null,
      fare_rwf: service?.base_price_rwf ?? null,
    });
    setBusy(false);
    if (error) return setErr("Sorry, we couldn't send your request. Please try again or call 0784 622 297.");
    setRef(id.slice(0, 8).toUpperCase());
    setStep(5);
  }

  return (
    <SiteLayout>
      <PageHeader title="Book a driver" sub="Four quick steps. We review every request and call you to confirm." />
      <section className="mx-auto max-w-3xl px-4 pb-20">
        {step < 5 && (
          <ol className="mb-8 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {["Transport", "Service", "Journey", "Summary"].map((label, i) => (
              <li key={label} className={`rounded-full border px-3 py-1 ${step === i + 1 ? "border-primary text-primary" : step > i + 1 ? "border-primary/40 text-primary/60" : ""}`}>
                {i + 1}. {label}
              </li>
            ))}
          </ol>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-2xl">What kind of transport do you need?</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {CATS.map((c) => (
                <button key={c} onClick={() => { setCategory(c); setService(null); setStep(2); }}
                  className="rounded-lg border bg-card p-5 text-left transition hover:border-primary">
                  <p className="font-display text-lg">{categoryLabels[c]}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{categoryDescriptions[c]}</p>
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-secondary p-5">
              <p className="font-semibold">Planning a wedding, conference or group event?</p>
              <p className="mt-1 text-sm text-muted-foreground">Use our dedicated events module to request several vehicles, pickup points and a quotation.</p>
              <Link to="/events/book" className={`${btn} mt-3 inline-block bg-primary text-primary-foreground`}>Book event transport</Link>
            </div>
          </div>
        )}

        {step === 2 && category && (
          <div>
            <h2 className="text-2xl">Choose a {categoryLabels[category]?.toLowerCase()} service</h2>
            <div className="mt-6 space-y-3">
              {inCategory.length === 0 && <p className="text-muted-foreground">No services configured in this category yet. Please contact us.</p>}
              {inCategory.map((s) => (
                <button key={s.id} onClick={() => { setService(s); setStep(3); }}
                  className={`flex w-full items-center justify-between gap-4 rounded-lg border bg-card p-4 text-left transition hover:border-primary ${service?.id === s.id ? "border-primary" : ""}`}>
                  <span>
                    <span className="block font-semibold">{s.name}</span>
                    <span className="text-sm text-muted-foreground">{s.description}{s.capacity ? ` - up to ${s.capacity} passengers` : ""}</span>
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold text-primary">{formatRwf(s.base_price_rwf)}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="mt-6 text-sm text-muted-foreground underline">Back</button>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={(e) => { e.preventDefault(); setStep(4); }} className="space-y-4">
            <h2 className="text-2xl">Journey details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required className={input} placeholder="Your full name" value={form.customer_name} onChange={set("customer_name")} />
              <input required className={input} placeholder="Phone number" type="tel" value={form.phone} onChange={set("phone")} />
            </div>
            <input className={input} type="email" placeholder="Email (optional, for updates)" value={form.email} onChange={set("email")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <input required className={input} placeholder="Pickup location" value={form.pickup} onChange={set("pickup")} />
              <input required className={input} placeholder="Destination" value={form.destination} onChange={set("destination")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm">Travel date<input required type="date" min={new Date().toISOString().slice(0, 10)} className={`${input} mt-1`} value={form.date} onChange={set("date")} /></label>
              <label className="text-sm">Departure time<input required type="time" className={`${input} mt-1`} value={form.time} onChange={set("time")} /></label>
              <label className="text-sm">Passengers<input required type="number" min={1} max={60} className={`${input} mt-1`} value={form.passengers} onChange={set("passengers")} /></label>
            </div>
            <textarea className={input} rows={3} placeholder="Anything else? Luggage, accessibility needs, event details..." value={form.notes} onChange={set("notes")} />
            <div className="flex items-center gap-3">
              <button type="submit" className={`${btn} bg-primary text-primary-foreground`}>Continue to summary</button>
              <button type="button" onClick={() => setStep(2)} className="text-sm text-muted-foreground underline">Back</button>
            </div>
          </form>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-2xl">Review your booking</h2>
            <dl className="mt-6 divide-y rounded-lg border bg-card px-5 text-sm">
              <Row label="Service" value={service?.name ?? "-"} />
              <Row label="Transport" value={categoryLabels[category ?? ""] ?? "-"} />
              <Row label="Passenger" value={`${form.customer_name} - ${form.phone}`} />
              <Row label="Journey" value={`${form.pickup} to ${form.destination}`} />
              <Row label="Date & time" value={form.date && form.time ? new Date(`${form.date}T${form.time}`).toLocaleString() : "-"} />
              <Row label="Passengers" value={String(form.passengers)} />
              <Row label="Estimated fare" value={service?.base_price_rwf != null ? formatRwf(service.base_price_rwf) : "Quotation after review"} />
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">The fare is an estimate. FAST DRIVE confirms the final price when your booking is confirmed.</p>
            {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
            <div className="mt-6 flex items-center gap-3">
              <button disabled={busy} onClick={submit} className={`${btn} bg-primary text-primary-foreground disabled:opacity-60`}>{busy ? "Sending..." : "Submit booking request"}</button>
              <button onClick={() => setStep(3)} className="text-sm text-muted-foreground underline">Back</button>
            </div>
          </div>
        )}

        {step === 5 && ref && (
          <div className="rounded-lg border bg-card p-8 text-center">
            <h2 className="text-2xl">Request received</h2>
            <p className="mt-3 text-muted-foreground">Thank you, {form.customer_name}. We will call {form.phone} to confirm your driver and final fare.</p>
            <p className="mt-4 text-lg">Your reference: <span className="font-semibold text-primary">{ref}</span></p>
            <p className="mt-2 text-sm text-muted-foreground">Save this number to track your booking anytime.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/track" className={`${btn} bg-primary text-primary-foreground`}>Track this booking</Link>
              <Link to="/" className={`${btn} border`}>Back home</Link>
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
