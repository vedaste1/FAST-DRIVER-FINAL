import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { fares, serviceNames, formatRwf } from "@/lib/fares";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Driver — FAST DRIVE" },
      { name: "description", content: "Request a safe, verified FAST DRIVE driver for your trip or event." },
      { property: "og:title", content: "Book a Driver — FAST DRIVE" },
      { property: "og:description", content: "Request a safe, verified FAST DRIVE driver for your trip or event." },
    ],
  }),
  component: BookPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";

function BookPage() {
  const [form, setForm] = useState({ customer_name: "", phone: "", customer_email: "", service: "Land Way", pickup: "", destination: "", trip_at: "", notes: "" });
  const [ref, setRef] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const id = crypto.randomUUID();
    const { error } = await supabase.from("bookings").insert({ ...form, id, trip_at: new Date(form.trip_at).toISOString(), notes: form.notes || null, fare_rwf: fares[form.service] ?? null });
    setBusy(false);
    if (error) return setErr("Sorry, we couldn't send your request. Please try again or call 0784 622 297.");
    setRef(id.slice(0, 8).toUpperCase());
  }

  return (
    <SiteLayout>
      <PageHeader title="Book a driver" sub="Tell us about your trip. We'll call you to confirm." />
      <section className="mx-auto max-w-xl px-4 pb-20">
        {ref ? (
          <div className="rounded-lg border bg-card p-8 text-center">
            <h2 className="text-2xl">Request received</h2>
            <p className="mt-3 text-muted-foreground">Thank you, {form.customer_name}. We'll call you on {form.phone} to confirm your driver.</p>
            {fares[form.service] != null && (
              <p className="mt-4 text-lg">Fare for {form.service}: <span className="font-semibold">{formatRwf(fares[form.service]!)}</span></p>
            )}
            <p className="mt-4 text-lg">Your reference: <span className="font-semibold text-primary">{ref}</span></p>
            <p className="mt-2 text-sm text-muted-foreground">Save this number to track your booking anytime.</p>
            <Link to="/track" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Track this booking</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <input className={input} required placeholder="Your name" value={form.customer_name} onChange={set("customer_name")} />
            <input className={input} required placeholder="Phone number" value={form.phone} onChange={set("phone")} />
            <input className={input} required type="email" placeholder="Email (for your confirmation)" value={form.customer_email} onChange={set("customer_email")} />
            <select className={input} value={form.service} onChange={set("service")}>
              {serviceNames.map((s) => <option key={s}>{s}</option>)}
            </select>
            {fares[form.service] != null && (
              <p className="rounded-md border bg-card px-3 py-2 text-sm">
                Fixed fare for this trip: <span className="font-semibold text-primary">{formatRwf(fares[form.service]!)}</span>
              </p>
            )}
            <input className={input} required placeholder="Pickup location" value={form.pickup} onChange={set("pickup")} />
            <input className={input} required placeholder="Destination" value={form.destination} onChange={set("destination")} />
            <input className={input} required type="datetime-local" value={form.trip_at} onChange={set("trip_at")} />
            <textarea className={input} rows={3} placeholder="Anything else? (passengers, luggage, event details)" value={form.notes} onChange={set("notes")} />
            <button disabled={busy} className="w-full rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">
              {busy ? "Sending…" : "Request a driver"}
            </button>
            {err && <p className="text-sm text-destructive">{err}</p>}
          </form>
        )}
      </section>
    </SiteLayout>
  );
}
