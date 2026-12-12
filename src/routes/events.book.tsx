import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";

export const Route = createFileRoute("/events/book")({
  head: () => ({
    meta: [
      { title: "Book Event Transport - FAST DRIVE" },
      { name: "description", content: "Organize transport for weddings, conferences, school trips and more. Multiple vehicles, pickup points and a quotation from FAST DRIVE." },
      { property: "og:title", content: "Special Event Transport - FAST DRIVE" },
      { property: "og:description", content: "Multiple vehicles, multiple pickup points and a personal quotation for your event." },
    ],
  }),
  component: EventBookPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";
const label = "text-sm font-medium";
const btn = "rounded-md px-4 py-2 text-sm font-semibold";

const EVENT_CATEGORIES = ["Wedding", "Corporate event", "Conference / seminar", "School trip", "University event", "Religious gathering", "Funeral / memorial", "Concert / entertainment", "Sports event", "Tourism / excursion", "Family celebration", "VIP transport", "Government / institutional", "Other"];

type Req = { vehicle_type: string; quantity: number; capacity: string; pickup: string; route: string; schedule: string };

const emptyReq: Req = { vehicle_type: "", quantity: 1, capacity: "", pickup: "", route: "", schedule: "" };

type EventForm = {
  event_name: string; event_category: string; description: string;
  event_date: string; start_time: string; end_time: string; venue: string; location: string; participants: number;
  organizer_name: string; organization: string; phone: string; email: string;
  transport_category: string; destination: string; pickup_points: string;
  return_required: boolean; return_at: string; accessibility: string; vip: boolean; instructions: string;
  budget_rwf: string; payment_preference: string; extra_services: string;
};

const emptyEvent: EventForm = {
  event_name: "", event_category: "Wedding", description: "",
  event_date: "", start_time: "", end_time: "", venue: "", location: "", participants: 1,
  organizer_name: "", organization: "", phone: "", email: "",
  transport_category: "land", destination: "", pickup_points: "",
  return_required: false, return_at: "", accessibility: "", vip: false, instructions: "",
  budget_rwf: "", payment_preference: "", extra_services: "",
};

function EventBookPage() {
  const [f, setF] = useState<EventForm>(emptyEvent);
  const [reqs, setReqs] = useState<Req[]>([{ ...emptyReq }]);
  const [ref, setRef] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof EventForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const setReq = (i: number, k: keyof Req, v: string | number) =>
    setReqs(reqs.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const event = {
      ...f,
      participants: Number(f.participants) || 1,
      budget_rwf: f.budget_rwf ? Number(f.budget_rwf) : null,
      pickup_points: f.pickup_points.split(",").map((s) => s.trim()).filter(Boolean),
      return_at: f.return_required && f.return_at ? new Date(f.return_at).toISOString() : null,
    };
    const requirements = reqs.filter((r) => r.vehicle_type.trim()).map((r) => ({
      ...r, quantity: Number(r.quantity) || 1,
    }));
    const { data, error } = await supabase.rpc("submit_event_request", { _event: event, _requirements: requirements });
    setBusy(false);
    if (error) return setErr(error.message || "Sorry, we couldn't send your event request. Please try again.");
    setRef(data as string);
  }

  if (ref) {
    return (
      <SiteLayout>
        <PageHeader title="Event request received" sub="Our team will review your requirements and prepare a quotation." />
        <section className="mx-auto max-w-xl px-4 pb-20">
          <div className="rounded-lg border bg-card p-8 text-center">
            <p className="text-lg">Your event reference: <span className="font-semibold text-primary">{ref}</span></p>
            <p className="mt-3 text-sm text-muted-foreground">Keep this reference. We will contact you with a quotation. You can check the status and accept the quotation from the tracking page.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/track" className={`${btn} bg-primary text-primary-foreground`}>Track event request</Link>
              <Link to="/" className={`${btn} border`}>Back home</Link>
            </div>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHeader title="Special event transport" sub="Weddings, conferences, school trips, VIP guests - tell us what you need and we prepare a quotation for the whole event." />
      <form onSubmit={submit} className="mx-auto max-w-4xl space-y-10 px-4 pb-20">
        <fieldset className="space-y-4 rounded-lg border bg-card p-6">
          <legend className="px-2 font-display text-xl">1. Event information</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Event name<input required className={`${input} mt-1`} value={f.event_name} onChange={set("event_name")} placeholder="e.g. Muhire wedding" /></label>
            <label className={label}>Event category
              <select className={`${input} mt-1`} value={f.event_category} onChange={set("event_category")}>
                {EVENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <label className={label}>Event description<textarea className={`${input} mt-1`} rows={2} value={f.description} onChange={set("description")} placeholder="What is the occasion?" /></label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Event date<input required type="date" className={`${input} mt-1`} value={f.event_date} onChange={set("event_date")} /></label>
            <label className={label}>Start time<input type="time" className={`${input} mt-1`} value={f.start_time} onChange={set("start_time")} /></label>
            <label className={label}>End time<input type="time" className={`${input} mt-1`} value={f.end_time} onChange={set("end_time")} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Venue<input required className={`${input} mt-1`} value={f.venue} onChange={set("venue")} placeholder="Event venue" /></label>
            <label className={label}>Event location<input className={`${input} mt-1`} value={f.location} onChange={set("location")} placeholder="City / area" /></label>
          </div>
          <label className={`${label} block max-w-xs`}>Expected participants<input required type="number" min={1} className={`${input} mt-1`} value={f.participants} onChange={set("participants")} /></label>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-6">
          <legend className="px-2 font-display text-xl">2. Organizer</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Organizer full name<input required className={`${input} mt-1`} value={f.organizer_name} onChange={set("organizer_name")} /></label>
            <label className={label}>Organization (optional)<input className={`${input} mt-1`} value={f.organization} onChange={set("organization")} /></label>
            <label className={label}>Phone number<input required type="tel" className={`${input} mt-1`} value={f.phone} onChange={set("phone")} /></label>
            <label className={label}>Email<input type="email" className={`${input} mt-1`} value={f.email} onChange={set("email")} /></label>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-6">
          <legend className="px-2 font-display text-xl">3. Transportation requirements</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Transport category
              <select className={`${input} mt-1`} value={f.transport_category} onChange={set("transport_category")}>
                <option value="land">Land</option><option value="water">Water</option><option value="air">Air</option><option value="mixed">Mixed (land, water, air)</option>
              </select>
            </label>
            <label className={label}>Final destination<input className={`${input} mt-1`} value={f.destination} onChange={set("destination")} placeholder="Event venue or drop-off" /></label>
            <label className={label}>Pickup points (comma separated)<input className={`${input} mt-1`} value={f.pickup_points} onChange={set("pickup_points")} placeholder="Kigali, Musanze, Rubavu" /></label>
          </div>

          <div className="space-y-3">
            <p className="font-semibold">Vehicles needed</p>
            <p className="text-xs text-muted-foreground">Add one line per vehicle type, e.g. 2 luxury cars, 3 minibuses, 1 bus.</p>
            {reqs.map((r, i) => (
              <div key={i} className="grid gap-3 rounded-md border p-3 sm:grid-cols-6">
                <input className={`${input} sm:col-span-2`} placeholder="Vehicle / resource type (e.g. Minibus)" value={r.vehicle_type} onChange={(e) => setReq(i, "vehicle_type", e.target.value)} />
                <input className={input} type="number" min={1} placeholder="Qty" value={r.quantity} onChange={(e) => setReq(i, "quantity", Number(e.target.value))} />
                <input className={input} type="number" min={1} placeholder="Capacity" value={r.capacity} onChange={(e) => setReq(i, "capacity", e.target.value)} />
                <input className={input} placeholder="Pickup point" value={r.pickup} onChange={(e) => setReq(i, "pickup", e.target.value)} />
                <input className={input} placeholder="Route / schedule" value={r.schedule} onChange={(e) => setReq(i, "schedule", e.target.value)} />
                {reqs.length > 1 && (
                  <button type="button" onClick={() => setReqs(reqs.filter((_, j) => j !== i))} className="text-left text-xs text-destructive underline sm:col-span-6">Remove this vehicle line</button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => setReqs([...reqs, { ...emptyReq }])} className={`${btn} border`}>+ Add another vehicle type</button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.return_required} onChange={set("return_required")} /> Return transport needed
            </label>
            {f.return_required && (
              <label className={label}>Return date & time<input type="datetime-local" className={`${input} mt-1`} value={f.return_at} onChange={set("return_at")} /></label>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.vip} onChange={set("vip")} /> VIP / protocol transport
            </label>
            <label className={label}>Accessibility requirements<input className={`${input} mt-1`} value={f.accessibility} onChange={set("accessibility")} placeholder="Wheelchair access, elderly guests..." /></label>
          </div>
          <label className={label}>Additional instructions<textarea className={`${input} mt-1`} rows={3} value={f.instructions} onChange={set("instructions")} placeholder="Waiting time, multiple departures, decorations..." /></label>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-6">
          <legend className="px-2 font-display text-xl">4. Budget & payment</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Estimated budget (RWF)<input type="number" min={0} className={`${input} mt-1`} value={f.budget_rwf} onChange={set("budget_rwf")} placeholder="Optional" /></label>
            <label className={label}>Preferred payment
              <select className={`${input} mt-1`} value={f.payment_preference} onChange={set("payment_preference")}>
                <option value="">No preference</option>
                <option>Deposit then balance</option>
                <option>Full payment before event</option>
                <option>Invoice after event</option>
              </select>
            </label>
            <label className={label}>Additional services<input className={`${input} mt-1`} value={f.extra_services} onChange={set("extra_services")} placeholder="Decorations, guides..." /></label>
          </div>
        </fieldset>

        {err && <p className="text-sm text-destructive">{err}</p>}
        <button disabled={busy} className={`${btn} w-full bg-primary px-6 py-3 text-base text-primary-foreground disabled:opacity-60`}>
          {busy ? "Sending request..." : "Submit event request"}
        </button>
        <p className="text-center text-xs text-muted-foreground">Submitting does not confirm the event. FAST DRIVE reviews your requirements and sends a quotation for your approval.</p>
      </form>
    </SiteLayout>
  );
}
