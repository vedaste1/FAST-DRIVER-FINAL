import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { formatRwf } from "@/lib/catalogue";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track your booking - FAST DRIVE" },
      { name: "description", content: "Check your FAST DRIVE trip or event status, quotation and assigned driver details." },
      { property: "og:title", content: "Track your booking - FAST DRIVE" },
      { property: "og:description", content: "Enter your reference and phone number to see your booking status." },
    ],
  }),
  component: TrackPage,
});

type TripResult = {
  reference: string; customer_name: string; service: string; pickup: string; destination: string;
  trip_at: string; status: string; driver_name: string | null; driver_phone: string | null;
  fare_rwf: number | null; payment_status: string; amount_paid_rwf: number;
  created_at: string; completed_at: string | null;
};

type EventResult = {
  reference: string; event_name: string; event_category: string; event_date: string;
  venue: string; location: string; participants: number; status: string;
  quote_vehicle_total_rwf: number | null; quote_extra_rwf: number; quote_total_rwf: number | null;
  quote_notes: string | null; amount_paid_rwf: number; created_at: string;
  requirements: { vehicle_type: string; quantity: number; pickup: string | null; route: string | null; schedule: string | null; quote_rwf: number | null }[];
};

const input = "w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary";
const statusStyle: Record<string, string> = {
  pending: "bg-muted text-foreground",
  confirmed: "bg-primary text-primary-foreground",
  in_progress: "bg-primary text-primary-foreground",
  completed: "bg-green-700 text-white",
  cancelled: "bg-destructive text-destructive-foreground",
};
const eventStatusLabels: Record<string, string> = {
  pending_review: "Pending review",
  quotation_prepared: "Quotation ready - your approval needed",
  awaiting_customer: "Awaiting your approval",
  accepted: "Quotation accepted",
  rejected: "Quotation rejected",
  confirmed: "Event confirmed",
  cancelled: "Cancelled",
};

function TrackPage() {
  const [mode, setMode] = useState<"trip" | "event">("trip");
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState<TripResult | null>(null);
  const [event, setEvent] = useState<EventResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadEvent() {
    const { data, error } = await supabase.rpc("get_event_status", { _ref: ref, _phone: phone });
    if (error) return setError("Something went wrong. Please try again.");
    if (!data) return setError("No event request found. Check your reference and the phone number you used.");
    setEvent(data as EventResult);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null); setTrip(null); setEvent(null); setMsg(null);
    if (mode === "trip") {
      const { data, error } = await supabase.rpc("get_booking_status", { _ref: ref, _phone: phone });
      setLoading(false);
      if (error) return setError("Something went wrong. Please try again.");
      const row = (data as TripResult[] | null)?.[0];
      if (!row) return setError("No booking found. Check your reference number and the phone number you booked with.");
      setTrip(row);
    } else {
      await loadEvent();
      setLoading(false);
    }
  }

  async function decide(accept: boolean) {
    setMsg(null); setLoading(true);
    const { data, error } = await supabase.rpc("event_customer_decision", { _ref: ref, _phone: phone, _accept: accept });
    setLoading(false);
    if (error || (data !== "ok" && data !== "not_found" && data !== "not_ready")) return setMsg("Something went wrong. Please try again.");
    if (data === "ok") { setMsg(accept ? "Quotation accepted. FAST DRIVE will confirm your event shortly." : "Quotation rejected. FAST DRIVE may contact you with a new offer."); await loadEvent(); }
    else if (data === "not_ready") setMsg("This quotation can no longer be changed. Please contact us.");
  }

  return (
    <SiteLayout>
      <PageHeader title="Track your booking" sub="Enter the reference you received and the phone number you booked with." />
      <section className="mx-auto max-w-2xl px-4 pb-20">
        <div className="mb-6 flex gap-2">
          {(["trip", "event"] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setTrip(null); setEvent(null); setError(null); }}
              className={`rounded-md px-4 py-2 text-sm font-semibold ${mode === m ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              {m === "trip" ? "Trip booking" : "Event booking"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-lg border bg-card p-6">
          <label className="block text-sm font-medium">Reference number
            <input className={`${input} mt-1 uppercase tracking-widest`} required maxLength={8} placeholder="e.g. 3F9A12BC" value={ref} onChange={(e) => setRef(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Phone number
            <input className={`${input} mt-1`} required type="tel" placeholder="07..." value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <button disabled={loading} className="w-full rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">
            {loading ? "Checking..." : "Check status"}
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {msg && <p className="text-sm text-primary">{msg}</p>}
        </form>

        {trip && <TripDetails t={trip} />}
        {event && <EventDetails e={event} onDecide={decide} busy={loading} />}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          No booking yet? <Link to="/book" className="text-primary underline">Book a driver</Link> or <Link to="/events/book" className="text-primary underline">plan an event</Link>.
        </p>
      </section>
    </SiteLayout>
  );
}

function TripDetails({ t }: { t: TripResult }) {
  const reached = (s: string) => ["confirmed", "in_progress", "completed"].includes(s);
  const steps = [
    { label: "Booking submitted", done: true, note: new Date(t.created_at).toLocaleString() },
    { label: "Booking reviewed", done: t.status !== "pending" },
    { label: "Booking confirmed", done: reached(t.status) },
    { label: "Driver assigned", done: !!t.driver_name },
    { label: "Journey in progress", done: ["in_progress", "completed"].includes(t.status) },
    { label: "Journey completed", done: t.status === "completed", note: t.completed_at ? new Date(t.completed_at).toLocaleString() : undefined },
  ];
  return (
    <div className="mt-8 rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Reference</p>
          <p className="font-display text-2xl text-primary">{t.reference}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyle[t.status] ?? "bg-muted"}`}>{t.status.replace("_", " ")}</span>
      </div>
      {t.status === "cancelled" && <p className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">This booking was cancelled. Contact us if you think this is a mistake.</p>}
      <ol className="mt-6 space-y-3 border-t pt-6">
        {steps.map((s, i) => (
          <li key={s.label} className="flex gap-3 text-sm">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.done ? "bg-primary text-primary-foreground" : "border text-muted-foreground"}`}>{s.done ? "✓" : i + 1}</span>
            <span className={s.done ? "font-medium" : "text-muted-foreground"}>{s.label}{s.note && <span className="block text-xs text-muted-foreground">{s.note}</span>}</span>
          </li>
        ))}
      </ol>
      <dl className="mt-6 grid grid-cols-1 gap-4 border-t pt-6 text-sm sm:grid-cols-2">
        <Item label="Passenger" value={t.customer_name} />
        <Item label="Service" value={t.service} />
        <Item label="Pickup" value={t.pickup} />
        <Item label="Destination" value={t.destination} />
        <Item label="Date & time" value={new Date(t.trip_at).toLocaleString()} />
        {t.fare_rwf != null && <Item label="Fare" value={`${formatRwf(t.fare_rwf)} - ${t.payment_status === "paid" ? "Paid" : `${formatRwf(t.amount_paid_rwf)} paid`}`} />}
      </dl>
      <div className="mt-6 rounded-md bg-muted p-4 text-sm">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Your driver</p>
        {t.driver_name ? (
          <>
            <p className="mt-1 font-semibold">{t.driver_name}</p>
            {t.driver_phone ? <a href={`tel:${t.driver_phone}`} className="text-primary underline">{t.driver_phone}</a> : <p className="text-muted-foreground">Phone shared once your trip is confirmed.</p>}
          </>
        ) : <p className="mt-1 text-muted-foreground">Not assigned yet.</p>}
      </div>
    </div>
  );
}

function EventDetails({ e, onDecide, busy }: { e: EventResult; onDecide: (accept: boolean) => void; busy: boolean }) {
  const canDecide = e.status === "quotation_prepared" || e.status === "awaiting_customer";
  const balance = (e.quote_total_rwf ?? 0) - e.amount_paid_rwf;
  return (
    <div className="mt-8 space-y-4 rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Event reference</p>
          <p className="font-display text-2xl text-primary">{e.reference}</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">{eventStatusLabels[e.status] ?? e.status}</span>
      </div>
      <dl className="grid grid-cols-1 gap-4 border-t pt-4 text-sm sm:grid-cols-2">
        <Item label="Event" value={e.event_name} />
        <Item label="Category" value={e.event_category} />
        <Item label="Date" value={new Date(e.event_date).toLocaleDateString()} />
        <Item label="Venue" value={`${e.venue}${e.location ? ` - ${e.location}` : ""}`} />
        <Item label="Participants" value={String(e.participants)} />
        <Item label="Requested" value={new Date(e.created_at).toLocaleString()} />
      </dl>
      {e.requirements.length > 0 && (
        <div className="border-t pt-4 text-sm">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Requested transport</p>
          <ul className="mt-2 space-y-1">
            {e.requirements.map((r, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2">
                <span>{r.quantity} x {r.vehicle_type}{r.pickup ? ` from ${r.pickup}` : ""}{r.schedule ? ` (${r.schedule})` : ""}</span>
                <span className="text-muted-foreground">{r.quote_rwf != null ? formatRwf(r.quote_rwf) : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {e.quote_total_rwf != null && (
        <div className="rounded-md border p-4 text-sm">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Quotation</p>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between"><span>Vehicles</span><span>{formatRwf(e.quote_vehicle_total_rwf ?? 0)}</span></div>
            {e.quote_extra_rwf > 0 && <div className="flex justify-between"><span>Additional charges</span><span>{formatRwf(e.quote_extra_rwf)}</span></div>}
            <div className="flex justify-between border-t pt-1 font-semibold"><span>Total</span><span>{formatRwf(e.quote_total_rwf)}</span></div>
            <div className="flex justify-between"><span>Recorded payments</span><span>{formatRwf(e.amount_paid_rwf)}</span></div>
            <div className="flex justify-between"><span>Balance</span><span>{formatRwf(balance)}</span></div>
          </div>
          {e.quote_notes && <p className="mt-2 text-muted-foreground">{e.quote_notes}</p>}
          {canDecide && (
            <div className="mt-4 flex gap-2">
              <button disabled={busy} onClick={() => onDecide(true)} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">Accept quotation</button>
              <button disabled={busy} onClick={() => onDecide(false)} className="rounded-md border px-4 py-2 text-sm font-semibold disabled:opacity-60">Reject</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}
