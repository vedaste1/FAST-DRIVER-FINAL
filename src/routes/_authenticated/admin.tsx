import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import type { Tables } from "@/integrations/supabase/types";
import { categoryLabels, formatRwf } from "@/lib/catalogue";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin - FAST DRIVE" }, { name: "description", content: "Manage FAST DRIVE bookings, events, drivers, fleet, services and payments." }] }),
  component: AdminPage,
});

type Booking = Tables<"bookings">;
type Driver = Tables<"drivers">;
type EventRow = Tables<"event_bookings">;
type ReqRow = Tables<"event_requirements">;
type Vehicle = Tables<"vehicles">;
type Service = Tables<"services">;
type Review = Tables<"reviews">;
type Notification = Tables<"notifications">;
type Setting = Tables<"app_settings">;

const TABS = ["overview", "bookings", "events", "drivers", "fleet", "services", "pricing", "payments", "customers", "reviews", "reports", "settings"] as const;
type Tab = (typeof TABS)[number];

const btn = "rounded-md px-3 py-1 text-sm";
const inp = "w-full rounded-md border bg-background px-2 py-1 text-sm";
const card = "rounded-lg border bg-card p-4";

function AdminPage() {
  const { user } = Route.useRouteContext();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [reqs, setReqs] = useState<ReqRow[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);

  async function load() {
    const [b, d, ev, rq, v, s, rv, nt, st] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("drivers").select("*").order("created_at", { ascending: false }),
      supabase.from("event_bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("event_requirements").select("*").order("sort_order"),
      supabase.from("vehicles").select("*").order("created_at", { ascending: false }),
      supabase.from("services").select("*").order("sort_order"),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
      supabase.from("app_settings").select("*").order("key"),
    ]);
    setBookings(b.data ?? []); setDrivers(d.data ?? []); setEvents(ev.data ?? []); setReqs(rq.data ?? []);
    setVehicles(v.data ?? []); setServices(s.data ?? []); setReviews(rv.data ?? []); setNotifications(nt.data ?? []); setSettings(st.data ?? []);
  }

  useEffect(() => {
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => {
      const ok = !!data?.some((r) => r.role === "admin");
      setIsAdmin(ok);
      if (ok) load();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const approvedDrivers = drivers.filter((d) => d.status === "approved");

  if (isAdmin === null) return <SiteLayout><p className="p-16 text-center text-muted-foreground">Loading...</p></SiteLayout>;
  if (!isAdmin) return <SiteLayout><p className="p-16 text-center">This area is for FAST DRIVE admins only.</p></SiteLayout>;

  const pendingBookings = bookings.filter((b) => b.status === "pending").length;
  const pendingEvents = events.filter((e) => e.status === "pending_review").length;

  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl">Admin dashboard</h1>
          <span className="text-sm text-muted-foreground">{user.email}</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`${btn} capitalize ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              {t}
              {t === "bookings" && pendingBookings > 0 && ` (${pendingBookings})`}
              {t === "events" && pendingEvents > 0 && ` (${pendingEvents})`}
              {t === "drivers" && drivers.filter((d) => d.status === "pending").length > 0 && ` (${drivers.filter((d) => d.status === "pending").length})`}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "overview" && <Overview bookings={bookings} events={events} drivers={drivers} vehicles={vehicles} notifications={notifications} reload={load} />}
          {tab === "bookings" && <Bookings bookings={bookings} drivers={approvedDrivers} reload={load} />}
          {tab === "events" && <Events events={events} reqs={reqs} drivers={approvedDrivers} reload={load} />}
          {tab === "drivers" && <Drivers drivers={drivers} bookings={bookings} reload={load} />}
          {tab === "fleet" && <Fleet vehicles={vehicles} drivers={approvedDrivers} reload={load} />}
          {tab === "services" && <Services services={services} reload={load} />}
          {tab === "pricing" && <Pricing services={services} reload={load} />}
          {tab === "payments" && <Payments bookings={bookings} events={events} reload={load} />}
          {tab === "customers" && <Customers bookings={bookings} />}
          {tab === "reviews" && <ReviewsAdmin reviews={reviews} reload={load} />}
          {tab === "reports" && <Reports bookings={bookings} drivers={drivers} events={events} services={services} />}
          {tab === "settings" && <Settings settings={settings} reload={load} />}
        </div>
      </section>
    </SiteLayout>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return <div className={card}><p className="text-xs uppercase text-muted-foreground">{label}</p><p className="mt-1 font-display text-3xl">{value}</p></div>;
}

function Overview({ bookings, events, drivers, vehicles, notifications, reload }: { bookings: Booking[]; events: EventRow[]; drivers: Driver[]; vehicles: Vehicle[]; notifications: Notification[]; reload: () => void }) {
  const count = (s: string) => bookings.filter((b) => b.status === s).length;
  const collected = bookings.reduce((sum, b) => sum + b.amount_paid_rwf, 0) + events.reduce((sum, e) => sum + e.amount_paid_rwf, 0);
  const confirmedValue = bookings.filter((b) => !["cancelled"].includes(b.status)).reduce((sum, b) => sum + (b.fare_rwf ?? 0), 0);
  const eventValue = events.filter((e) => !["cancelled", "rejected"].includes(e.status)).reduce((sum, e) => sum + (e.quote_total_rwf ?? 0), 0);
  const outstanding = Math.max(confirmedValue + eventValue - collected, 0);

  async function markRead(id: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    reload();
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total bookings" value={bookings.length} />
        <Stat label="Pending bookings" value={count("pending")} />
        <Stat label="Confirmed" value={count("confirmed")} />
        <Stat label="In progress" value={count("in_progress")} />
        <Stat label="Completed" value={count("completed")} />
        <Stat label="Cancelled" value={count("cancelled")} />
        <Stat label="Event requests" value={events.length} />
        <Stat label="Drivers registered" value={drivers.length} />
        <Stat label="Approved drivers" value={drivers.filter((d) => d.status === "approved").length} />
        <Stat label="Vehicles available" value={vehicles.filter((v) => v.status === "available").length} />
        <Stat label="Collected (recorded)" value={formatRwf(collected)} />
        <Stat label="Outstanding (estimated)" value={formatRwf(outstanding)} />
      </div>
      <div className={card}>
        <h2 className="text-lg">Your notifications</h2>
        {notifications.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Nothing new.</p>}
        <div className="mt-3 space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className={`flex items-start justify-between gap-3 rounded-md border p-3 text-sm ${n.read ? "" : "border-primary/50 bg-primary/5"}`}>
              <div><p className="font-semibold">{n.title}</p><p className="text-muted-foreground">{n.body}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p></div>
              {!n.read && <button onClick={() => markRead(n.id)} className="text-xs text-primary underline">Mark read</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Bookings({ bookings, drivers, reload }: { bookings: Booking[]; drivers: Driver[]; reload: () => void }) {
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const shown = bookings
    .filter((b) => filter === "all" || b.status === filter)
    .filter((b) => !search || `${b.customer_name} ${b.phone} ${b.pickup} ${b.destination} ${b.id}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select className={inp} style={{ maxWidth: 180 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          {["pending", "confirmed", "in_progress", "completed", "cancelled", "all"].map((s) => <option key={s} value={s}>{s === "all" ? "All bookings" : s.replace("_", " ")}</option>)}
        </select>
        <input className={inp} style={{ maxWidth: 320 }} placeholder="Search name, phone, route or reference" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span className="text-sm text-muted-foreground">{shown.length} booking(s)</span>
      </div>
      {shown.length === 0 && <p className="text-muted-foreground">No bookings here.</p>}
      {shown.map((b) => <BookingCard key={b.id} b={b} drivers={drivers} onSaved={reload} />)}
    </div>
  );
}

function BookingCard({ b, drivers, onSaved }: { b: Booking; drivers: Driver[]; onSaved: () => void }) {
  const d = new Date(b.trip_at);
  const pad = (n: number) => String(n).padStart(2, "0");
  const [f, setF] = useState({
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    pickup: b.pickup, destination: b.destination, driver_id: b.driver_id ?? "", passengers: b.passengers,
  });
  const [paid, setPaid] = useState(String(b.amount_paid_rwf));
  const [msg, setMsg] = useState<string | null>(null);

  async function update(patch: Partial<Booking>) {
    const { error } = await supabase.from("bookings").update(patch).eq("id", b.id);
    setMsg(error ? error.message : "Saved");
    if (!error) onSaved();
  }

  async function save() {
    if (f.driver_id && b.payment_status !== "paid") { setMsg("Mark the fare as paid before assigning a driver."); return; }
    await update({
      trip_at: new Date(`${f.date}T${f.time}`).toISOString(),
      pickup: f.pickup, destination: f.destination,
      driver_id: f.driver_id || null,
      passengers: f.passengers,
    });
  }

  async function recordPayment() {
    const amount = Number(paid) || 0;
    const patch: Partial<Booking> = { amount_paid_rwf: amount };
    if (b.fare_rwf != null && amount >= b.fare_rwf) patch.payment_status = "paid";
    await update(patch);
  }

  return (
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{b.customer_name} · {b.phone}{b.customer_email && ` · ${b.customer_email}`}</p>
          <p className="text-sm text-primary">{b.service}</p>
          <p className="text-xs text-muted-foreground">Ref {b.id.slice(0, 8).toUpperCase()} · {b.status.replace("_", " ")} · {b.passengers} passenger(s)</p>
          <p className="mt-1 text-sm">
            {b.fare_rwf != null ? <span className="font-semibold">{formatRwf(b.fare_rwf)}</span> : <span className="text-muted-foreground">No fare set</span>}
            {" · "}{b.payment_status === "paid" ? <span className="font-semibold text-primary">Paid</span> : <span className="text-muted-foreground">{formatRwf(b.amount_paid_rwf)} paid</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {b.status === "pending" && <button onClick={() => update({ status: "confirmed" })} className={`${btn} bg-primary text-primary-foreground`}>Confirm</button>}
          {b.status === "confirmed" && <button onClick={() => update({ status: "in_progress" })} className={`${btn} bg-primary text-primary-foreground`}>Start trip</button>}
          {b.status === "in_progress" && <button onClick={() => update({ status: "completed" })} className={`${btn} bg-primary text-primary-foreground`}>Complete</button>}
          {!["cancelled", "completed"].includes(b.status) && <button onClick={() => update({ status: "cancelled" })} className={`${btn} bg-secondary`}>Cancel</button>}
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <label className="text-xs text-muted-foreground">Date<input type="date" className={inp} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Time<input type="time" className={inp} value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Pickup<input className={inp} value={f.pickup} onChange={(e) => setF({ ...f, pickup: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Destination<input className={inp} value={f.destination} onChange={(e) => setF({ ...f, destination: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Passengers<input type="number" min={1} className={inp} value={f.passengers} onChange={(e) => setF({ ...f, passengers: Number(e.target.value) })} /></label>
        <label className="text-xs text-muted-foreground">Driver
          <select className={inp} value={f.driver_id} onChange={(e) => setF({ ...f, driver_id: e.target.value })} disabled={b.payment_status !== "paid" && !f.driver_id}>
            <option value="">Not assigned</option>
            {drivers.map((x) => <option key={x.user_id} value={x.user_id}>{x.full_name}</option>)}
          </select>
        </label>
      </div>
      {b.notes && <p className="mt-2 text-sm">{b.notes}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button onClick={save} className={`${btn} border`}>Save changes</button>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">Paid:
          <input className={inp} style={{ width: 120 }} type="number" min={0} value={paid} onChange={(e) => setPaid(e.target.value)} />
          <button onClick={recordPayment} className={`${btn} border`}>Record payment</button>
        </span>
        {b.payment_status !== "paid" && b.status !== "cancelled" && (
          <button onClick={() => update({ payment_status: "paid", amount_paid_rwf: b.fare_rwf ?? b.amount_paid_rwf })} className={`${btn} bg-primary text-primary-foreground`}>Mark fully paid</button>
        )}
        {msg && <span className="text-xs text-primary">{msg}</span>}
      </div>
    </div>
  );
}

function Events({ events, reqs, drivers, reload }: { events: EventRow[]; reqs: ReqRow[]; drivers: Driver[]; reload: () => void }) {
  const [filter, setFilter] = useState("all");
  const shown = events.filter((e) => filter === "all" || e.status === filter);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select className={inp} style={{ maxWidth: 220 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          {["all", "pending_review", "quotation_prepared", "awaiting_customer", "accepted", "rejected", "confirmed", "cancelled"].map((s) => <option key={s} value={s}>{s === "all" ? "All event requests" : s.replace(/_/g, " ")}</option>)}
        </select>
        <span className="text-sm text-muted-foreground">{shown.length} event(s)</span>
      </div>
      {shown.length === 0 && <p className="text-muted-foreground">No event requests here.</p>}
      {shown.map((e) => <EventCard key={e.id} e={e} reqs={reqs.filter((r) => r.event_id === e.id)} drivers={drivers} reload={reload} />)}
    </div>
  );
}

function EventCard({ e, reqs, drivers, reload }: { e: EventRow; reqs: ReqRow[]; drivers: Driver[]; reload: () => void }) {
  const [open, setOpen] = useState(true);
  const [quote, setQuote] = useState<Record<string, string>>(() => Object.fromEntries(reqs.map((r) => [r.id, r.quote_rwf != null ? String(r.quote_rwf) : ""])));
  const [driverOf, setDriverOf] = useState<Record<string, string>>(() => Object.fromEntries(reqs.map((r) => [r.id, r.driver_id ?? ""])));
  const [extra, setExtra] = useState(String(e.quote_extra_rwf));
  const [notes, setNotes] = useState(e.quote_notes ?? "");
  const [adminNotes, setAdminNotes] = useState(e.admin_notes ?? "");
  const [paid, setPaid] = useState(String(e.amount_paid_rwf));
  const [msg, setMsg] = useState<string | null>(null);

  const vehicleTotal = reqs.reduce((sum, r) => sum + (Number(quote[r.id]) || 0), 0);
  const total = vehicleTotal + (Number(extra) || 0);
  const ref = e.id.slice(0, 8).toUpperCase();

  async function saveQuotation(prepare: boolean) {
    const { error: reqError } = await Promise.all(reqs.map((r) =>
      supabase.from("event_requirements").update({ quote_rwf: quote[r.id] ? Number(quote[r.id]) : null, driver_id: driverOf[r.id] || null }).eq("id", r.id)
    )).then(() => ({ error: null as null | Error }));
    if (reqError) { setMsg(reqError.message); return; }
    const { error } = await supabase.from("event_bookings").update({
      quote_vehicle_total_rwf: vehicleTotal,
      quote_extra_rwf: Number(extra) || 0,
      quote_total_rwf: total,
      quote_notes: notes || null,
      admin_notes: adminNotes || null,
      ...(prepare ? { status: "quotation_prepared" } : {}),
    }).eq("id", e.id);
    setMsg(error ? error.message : prepare ? "Quotation prepared" : "Quotation saved");
    if (!error) reload();
  }

  async function setStatus(status: string) {
    const { error } = await supabase.from("event_bookings").update({ status }).eq("id", e.id);
    setMsg(error ? error.message : `Status: ${status}`);
    if (!error) reload();
  }

  async function recordPayment() {
    const { error } = await supabase.from("event_bookings").update({ amount_paid_rwf: Number(paid) || 0 }).eq("id", e.id);
    setMsg(error ? error.message : "Payment recorded");
    if (!error) reload();
  }

  function exportQuotation() {
    const rows = reqs.map((r) => `<tr><td>${r.quantity} x ${escapeHtml(r.vehicle_type)}</td><td>${escapeHtml(r.pickup ?? "")}</td><td>${escapeHtml(r.schedule ?? "")}</td><td style="text-align:right">${formatRwf(Number(quote[r.id]) || 0)}</td></tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Quotation ${ref}</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;color:#111}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border-bottom:1px solid #ccc;padding:8px;text-align:left}h1{font-size:22px}</style></head><body>
<h1>FAST DRIVE - Event quotation</h1>
<p><b>Reference:</b> ${ref} &nbsp; <b>Date:</b> ${new Date().toLocaleDateString()}</p>
<p><b>Event:</b> ${escapeHtml(e.event_name)} (${escapeHtml(e.event_category)})<br/>
<b>Event date:</b> ${e.event_date} &nbsp; <b>Venue:</b> ${escapeHtml(e.venue)}, ${escapeHtml(e.location)}<br/>
<b>Organizer:</b> ${escapeHtml(e.organizer_name)} - ${escapeHtml(e.phone)}${e.email ? ` - ${escapeHtml(e.email)}` : ""} &nbsp; <b>Participants:</b> ${e.participants}</p>
<table><tr><th>Transport</th><th>Pickup</th><th>Schedule</th><th style="text-align:right">Price (RWF)</th></tr>${rows}</table>
<p>Vehicles subtotal: <b>${formatRwf(vehicleTotal)}</b><br/>Additional charges: <b>${formatRwf(Number(extra) || 0)}</b><br/>Total: <b>${formatRwf(total)}</b><br/>Recorded payments: ${formatRwf(e.amount_paid_rwf)} &nbsp; Balance: <b>${formatRwf(total - e.amount_paid_rwf)}</b></p>
${notes ? `<p><b>Notes:</b> ${escapeHtml(notes)}</p>` : ""}
<p style="color:#666;font-size:12px">FAST DRIVE - Kigali, Rwanda - 0784 622 297 - muhirevedaste@gmail.com</p>
</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `quotation-${ref}.html`; a.click(); URL.revokeObjectURL(url);
  }

  const statusColor = e.status === "confirmed" ? "text-primary" : e.status === "rejected" || e.status === "cancelled" ? "text-destructive" : "text-muted-foreground";

  return (
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{e.event_name} · {e.event_category}</p>
          <p className="text-sm text-muted-foreground">{e.event_date} · {e.venue}, {e.location} · {e.participants} participants</p>
          <p className="text-xs">Ref {ref} · <span className={`font-semibold ${statusColor}`}>{e.status.replace(/_/g, " ")}</span></p>
          <p className="text-xs text-muted-foreground">{e.organizer_name} · {e.phone}{e.email && ` · ${e.email}`}</p>
        </div>
        <button onClick={() => setOpen(!open)} className={`${btn} border`}>{open ? "Collapse" : "Open"}</button>
      </div>

      {open && (
        <div className="mt-4 space-y-4 border-t pt-4">
          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <p><span className="text-muted-foreground">Return:</span> {e.return_required ? (e.return_at ? new Date(e.return_at).toLocaleString() : "yes") : "no"}</p>
            <p><span className="text-muted-foreground">VIP:</span> {e.vip ? "yes" : "no"}</p>
            <p><span className="text-muted-foreground">Budget:</span> {e.budget_rwf ? formatRwf(e.budget_rwf) : "-"}</p>
            <p><span className="text-muted-foreground">Payment:</span> {e.payment_preference ?? "-"}</p>
            {e.pickup_points.length > 0 && <p className="sm:col-span-2"><span className="text-muted-foreground">Pickup points:</span> {e.pickup_points.join(", ")}</p>}
            {e.accessibility && <p className="sm:col-span-2"><span className="text-muted-foreground">Accessibility:</span> {e.accessibility}</p>}
            {e.instructions && <p className="sm:col-span-2"><span className="text-muted-foreground">Instructions:</span> {e.instructions}</p>}
            {e.description && <p className="sm:col-span-2"><span className="text-muted-foreground">Description:</span> {e.description}</p>}
          </div>

          <div>
            <p className="font-semibold">Vehicles requested</p>
            <div className="mt-2 space-y-2">
              {reqs.length === 0 && <p className="text-sm text-muted-foreground">No vehicle lines were submitted.</p>}
              {reqs.map((r) => (
                <div key={r.id} className="grid gap-2 rounded-md border p-2 sm:grid-cols-5">
                  <p className="text-sm sm:col-span-2">{r.quantity} x {r.vehicle_type}{r.capacity ? ` (cap ${r.capacity})` : ""}{r.pickup ? ` · ${r.pickup}` : ""}{r.route ? ` · ${r.route}` : ""}</p>
                  <input className={inp} type="number" min={0} placeholder="Quote RWF" value={quote[r.id] ?? ""} onChange={(ev) => setQuote({ ...quote, [r.id]: ev.target.value })} />
                  <select className={inp} value={driverOf[r.id] ?? ""} onChange={(ev) => setDriverOf({ ...driverOf, [r.id]: ev.target.value })}>
                    <option value="">No driver</option>
                    {drivers.map((d) => <option key={d.user_id} value={d.user_id}>{d.full_name}</option>)}
                  </select>
                  <p className="text-xs text-muted-foreground">{r.schedule}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <label className="text-xs text-muted-foreground">Additional charges (RWF)<input className={inp} type="number" min={0} value={extra} onChange={(ev) => setExtra(ev.target.value)} /></label>
            <label className="text-xs text-muted-foreground">Quotation notes<input className={inp} value={notes} onChange={(ev) => setNotes(ev.target.value)} /></label>
            <label className="text-xs text-muted-foreground">Internal admin notes<input className={inp} value={adminNotes} onChange={(ev) => setAdminNotes(ev.target.value)} /></label>
          </div>
          <p className="text-sm">Vehicles: <b>{formatRwf(vehicleTotal)}</b> · Extra: <b>{formatRwf(Number(extra) || 0)}</b> · Total: <b className="text-primary">{formatRwf(total)}</b></p>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => saveQuotation(true)} className={`${btn} bg-primary text-primary-foreground`}>Prepare quotation</button>
            <button onClick={() => saveQuotation(false)} className={`${btn} border`}>Save quotation</button>
            <button onClick={exportQuotation} className={`${btn} border`}>Export quotation</button>
            {e.status !== "confirmed" && <button onClick={() => setStatus("confirmed")} className={`${btn} bg-primary text-primary-foreground`}>Confirm event</button>}
            {e.status !== "cancelled" && <button onClick={() => setStatus("cancelled")} className={`${btn} bg-secondary`}>Cancel</button>}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
            Paid:
            <input className={inp} style={{ width: 140 }} type="number" min={0} value={paid} onChange={(ev) => setPaid(ev.target.value)} />
            <button onClick={recordPayment} className={`${btn} border`}>Record payment</button>
            <span>Total quoted: {formatRwf(e.quote_total_rwf)} · Paid: {formatRwf(e.amount_paid_rwf)}</span>
          </div>
          {msg && <p className="text-xs text-primary">{msg}</p>}
        </div>
      )}
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
}

function Drivers({ drivers, bookings, reload }: { drivers: Driver[]; bookings: Booking[]; reload: () => void }) {
  async function setStatus(id: string, status: string) {
    await supabase.from("drivers").update({ status }).eq("user_id", id);
    reload();
  }
  async function remove(id: string) {
    if (!confirm("Remove this driver?")) return;
    await supabase.from("drivers").delete().eq("user_id", id);
    reload();
  }
  return (
    <div className="space-y-3">
      {drivers.length === 0 && <p className="text-muted-foreground">No driver sign-ups yet.</p>}
      {drivers.map((d) => {
        const trips = bookings.filter((b) => b.driver_id === d.user_id);
        return (
          <div key={d.user_id} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{d.full_name} · {d.phone}</p>
                <p className="text-sm text-muted-foreground">Licence {d.licence_number} {d.licence_categories && `(${d.licence_categories})`} {d.licence_expiry && `· expires ${d.licence_expiry}`}</p>
                <p className="text-sm text-muted-foreground">{d.experience_years != null ? `${d.experience_years} years experience` : "Experience not provided"} · {trips.length} trip(s) assigned</p>
                <p className="text-xs font-semibold capitalize text-primary">{d.status}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {d.status !== "approved" && <button onClick={() => setStatus(d.user_id, "approved")} className={`${btn} bg-primary text-primary-foreground`}>Approve</button>}
                {d.status !== "rejected" && <button onClick={() => setStatus(d.user_id, "rejected")} className={`${btn} bg-secondary`}>Reject</button>}
                <button onClick={() => remove(d.user_id)} className={`${btn} border`}>Remove</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Fleet({ vehicles, drivers, reload }: { vehicles: Vehicle[]; drivers: Driver[]; reload: () => void }) {
  const empty = { name: "", registration: "", category: "land", transport_type: "", capacity: 4, description: "", image_url: "", features: "", driver_id: "", status: "available" };
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const { error } = await supabase.from("vehicles").insert({
      name: form.name, registration: form.registration || null, category: form.category as Vehicle["category"],
      transport_type: form.transport_type, capacity: Number(form.capacity) || 1, description: form.description,
      image_url: form.image_url || null, features: form.features.split(",").map((s) => s.trim()).filter(Boolean),
      driver_id: form.driver_id || null, status: form.status,
    });
    if (error) return setMsg(error.message);
    setForm(empty); setMsg("Vehicle added."); reload();
  }
  async function setStatus(id: string, status: string) {
    await supabase.from("vehicles").update({ status }).eq("id", id); reload();
  }
  async function remove(id: string) {
    if (!confirm("Delete this vehicle?")) return;
    await supabase.from("vehicles").delete().eq("id", id); reload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={add} className={`${card} grid gap-2 sm:grid-cols-2 lg:grid-cols-4`}>
        <p className="font-semibold sm:col-span-2 lg:col-span-4">Add a vehicle / transport resource</p>
        <input required className={inp} placeholder="Name (e.g. Toyota Hiace)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={inp} placeholder="Registration plate" value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} />
        <select className={inp} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="land">Land</option><option value="water">Water</option><option value="air">Air</option>
        </select>
        <input className={inp} placeholder="Type (bus, boat, helicopter...)" value={form.transport_type} onChange={(e) => setForm({ ...form, transport_type: e.target.value })} />
        <input className={inp} type="number" min={1} placeholder="Passenger capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
        <input className={inp} placeholder="Image URL (optional)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
        <input className={inp} placeholder="Features, comma separated" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
        <select className={inp} value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })}>
          <option value="">No driver assigned</option>
          {drivers.map((d) => <option key={d.user_id} value={d.user_id}>{d.full_name}</option>)}
        </select>
        <textarea className={`${inp} sm:col-span-2 lg:col-span-4`} rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:col-span-2 lg:col-span-1">Add vehicle</button>
        {msg && <span className="text-xs text-primary sm:col-span-2 lg:col-span-3">{msg}</span>}
      </form>

      {vehicles.length === 0 && <p className="text-muted-foreground">No vehicles registered yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {vehicles.map((v) => (
          <div key={v.id} className={card}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{v.name} {v.registration && <span className="text-xs text-muted-foreground">({v.registration})</span>}</p>
                <p className="text-sm text-muted-foreground">{v.category} · {v.transport_type || "-"} · {v.capacity} seats</p>
                <p className="text-xs text-muted-foreground">Driver: {drivers.find((d) => d.user_id === v.driver_id)?.full_name ?? "none"}</p>
              </div>
              <button onClick={() => remove(v.id)} className="text-xs text-destructive underline">Delete</button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <select className={inp} value={v.status} onChange={(e) => setStatus(v.id, e.target.value)}>
                {["available", "reserved", "assigned", "in_service", "maintenance", "inactive"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Services({ services, reload }: { services: Service[]; reload: () => void }) {
  const empty = { name: "", category: "land", description: "", capacity: "", base_price_rwf: "", price_note: "", features: "" };
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `service-${Date.now()}`;
    const { error } = await supabase.from("services").insert({
      name: form.name, slug, category: form.category as Service["category"],
      description: form.description, capacity: form.capacity ? Number(form.capacity) : null,
      base_price_rwf: form.base_price_rwf ? Number(form.base_price_rwf) : null,
      price_note: form.price_note || null,
      features: form.features.split(",").map((s) => s.trim()).filter(Boolean),
    });
    if (error) return setMsg(error.message);
    setForm(empty); setMsg("Service added."); reload();
  }
  async function toggle(s: Service) {
    await supabase.from("services").update({ active: !s.active }).eq("id", s.id); reload();
  }
  async function toggleFeatured(s: Service) {
    await supabase.from("services").update({ featured: !s.featured }).eq("id", s.id); reload();
  }
  async function remove(id: string) {
    if (!confirm("Delete this service? Existing bookings keep their record.")) return;
    await supabase.from("services").delete().eq("id", id); reload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={add} className={`${card} grid gap-2 sm:grid-cols-2 lg:grid-cols-4`}>
        <p className="font-semibold sm:col-span-2 lg:col-span-4">Add a service</p>
        <input required className={inp} placeholder="Service name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className={inp} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {["land", "water", "air", "special", "event"].map((c) => <option key={c} value={c}>{categoryLabels[c] ?? c}</option>)}
        </select>
        <input className={inp} type="number" min={0} placeholder="Base price RWF (empty = on request)" value={form.base_price_rwf} onChange={(e) => setForm({ ...form, base_price_rwf: e.target.value })} />
        <input className={inp} type="number" min={1} placeholder="Passenger capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
        <input className={`${inp} sm:col-span-2`} placeholder="Price note (e.g. per day)" value={form.price_note} onChange={(e) => setForm({ ...form, price_note: e.target.value })} />
        <input className={`${inp} sm:col-span-2`} placeholder="Features, comma separated" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
        <textarea className={`${inp} sm:col-span-2 lg:col-span-4`} rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Add service</button>
        {msg && <span className="text-xs text-primary sm:col-span-2">{msg}</span>}
      </form>

      <div className="space-y-2">
        {services.map((s) => (
          <div key={s.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <p className={`font-semibold ${s.active ? "" : "text-muted-foreground line-through"}`}>{s.name}</p>
              <p className="text-xs text-muted-foreground">{categoryLabels[s.category] ?? s.category} · {s.slug} · {s.base_price_rwf != null ? formatRwf(s.base_price_rwf) : "on request"}{s.capacity ? ` · ${s.capacity} seats` : ""}{s.featured ? " · featured on homepage" : ""}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toggleFeatured(s)} className={`${btn} border`}>{s.featured ? "Unfeature" : "Feature"}</button>
              <button onClick={() => toggle(s)} className={`${btn} border`}>{s.active ? "Deactivate" : "Activate"}</button>
              <button onClick={() => remove(s.id)} className="text-xs text-destructive underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pricing({ services, reload }: { services: Service[]; reload: () => void }) {
  const [prices, setPrices] = useState<Record<string, { price: string; note: string }>>(() =>
    Object.fromEntries(services.map((s) => [s.id, { price: s.base_price_rwf != null ? String(s.base_price_rwf) : "", note: s.price_note ?? "" }])));
  const [saved, setSaved] = useState<string | null>(null);

  async function save(id: string) {
    const p = prices[id];
    if (!p) return;
    const { error } = await supabase.from("services").update({
      base_price_rwf: p.price ? Number(p.price) : null, price_note: p.note || null,
    }).eq("id", id);
    setSaved(error ? error.message : "Saved");
    if (!error) reload();
  }

  return (
    <div className="space-y-4">
      <div className={card}>
        <h2 className="text-lg">Service pricing</h2>
        <p className="mt-1 text-sm text-muted-foreground">Set the starting fare for each service in RWF. Leave empty when the price is quoted per trip. Event pricing is handled in the Events tab with a full quotation.</p>
      </div>
      <div className="space-y-2">
        {services.map((s) => (
          <div key={s.id} className={`${card} grid items-end gap-2 sm:grid-cols-[1fr_140px_1fr_100px]`}>
            <p className="text-sm font-semibold">{s.name}<span className="block text-xs font-normal text-muted-foreground">{categoryLabels[s.category] ?? s.category}</span></p>
            <label className="text-xs text-muted-foreground">Base price RWF<input type="number" min={0} className={inp} value={prices[s.id]?.price ?? ""} onChange={(e) => setPrices({ ...prices, [s.id]: { price: e.target.value, note: prices[s.id]?.note ?? "" } })} /></label>
            <label className="text-xs text-muted-foreground">Price note<input className={inp} value={prices[s.id]?.note ?? ""} onChange={(e) => setPrices({ ...prices, [s.id]: { price: prices[s.id]?.price ?? "", note: e.target.value } })} /></label>
            <button onClick={() => save(s.id)} className={`${btn} border`}>Save</button>
          </div>
        ))}
      </div>
      {saved && <p className="text-sm text-primary">{saved}</p>}
    </div>
  );
}

function Payments({ bookings, events, reload }: { bookings: Booking[]; events: EventRow[]; reload: () => void }) {
  return (
    <div className="space-y-6">
      <div className={card}>
        <h2 className="text-lg">Trip payments</h2>
        <p className="text-sm text-muted-foreground">Administrator-recorded payments. Treat them as unverified until confirmed with the customer.</p>
      </div>
      <div className="space-y-2">
        {bookings.filter((b) => b.status !== "cancelled" && b.fare_rwf != null).map((b) => (
          <PaymentRow key={b.id} label={`${b.id.slice(0, 8).toUpperCase()} · ${b.customer_name} · ${b.service}`} total={b.fare_rwf ?? 0} paid={b.amount_paid_rwf} status={b.payment_status}
            onSave={async (amount) => { await supabase.from("bookings").update({ amount_paid_rwf: amount, payment_status: b.fare_rwf != null && amount >= b.fare_rwf ? "paid" : "unpaid" }).eq("id", b.id); reload(); }} />
        ))}
      </div>
      <div className={card}>
        <h2 className="text-lg">Event payments</h2>
      </div>
      <div className="space-y-2">
        {events.filter((e) => e.status !== "cancelled" && e.quote_total_rwf != null).map((e) => (
          <PaymentRow key={e.id} label={`${e.id.slice(0, 8).toUpperCase()} · ${e.event_name}`} total={e.quote_total_rwf ?? 0} paid={e.amount_paid_rwf} status={e.amount_paid_rwf >= (e.quote_total_rwf ?? 0) ? "paid" : "unpaid"}
            onSave={async (amount) => { await supabase.from("event_bookings").update({ amount_paid_rwf: amount }).eq("id", e.id); reload(); }} />
        ))}
        {events.filter((e) => e.status !== "cancelled" && e.quote_total_rwf != null).length === 0 && <p className="text-sm text-muted-foreground">No quoted events yet.</p>}
      </div>
    </div>
  );
}

function PaymentRow({ label, total, paid, status, onSave }: { label: string; total: number; paid: number; status: string; onSave: (amount: number) => Promise<void> }) {
  const [value, setValue] = useState(String(paid));
  const [saved, setSaved] = useState(false);
  return (
    <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-muted-foreground">Total {formatRwf(total)} · paid {formatRwf(paid)} · balance {formatRwf(Math.max(total - paid, 0))} · <span className="capitalize">{status}</span></p>
      </div>
      <div className="flex items-center gap-2">
        <input className={inp} style={{ width: 130 }} type="number" min={0} value={value} onChange={(e) => setValue(e.target.value)} />
        <button onClick={async () => { await onSave(Number(value) || 0); setSaved(true); }} className={`${btn} border`}>Record</button>
        {saved && <span className="text-xs text-primary">Saved</span>}
      </div>
    </div>
  );
}

function Customers({ bookings }: { bookings: Booking[] }) {
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string | null; count: number; last: string; fares: number }>();
    for (const b of bookings) {
      const key = b.phone.replace(/\D/g, "");
      const prev = map.get(key);
      const last = prev && prev.last > b.created_at ? prev.last : b.created_at;
      map.set(key, { name: b.customer_name, phone: b.phone, email: b.customer_email ?? prev?.email ?? null, count: (prev?.count ?? 0) + 1, last, fares: (prev?.fares ?? 0) + (b.fare_rwf ?? 0) });
    }
    return [...map.values()].sort((a, b) => (a.last < b.last ? 1 : -1));
  }, [bookings]);

  return (
    <div className="space-y-2">
      {customers.length === 0 && <p className="text-muted-foreground">No customers yet.</p>}
      {customers.map((c) => (
        <div key={c.phone} className={`${card} flex flex-wrap items-center justify-between gap-2 text-sm`}>
          <div>
            <p className="font-semibold">{c.name} · {c.phone}</p>
            <p className="text-muted-foreground">{c.email ?? "no email"} · last booking {new Date(c.last).toLocaleString()}</p>
          </div>
          <p className="text-muted-foreground">{c.count} booking(s) · {formatRwf(c.fares)} total fares</p>
        </div>
      ))}
    </div>
  );
}

function ReviewsAdmin({ reviews, reload }: { reviews: Review[]; reload: () => void }) {
  async function remove(id: string) {
    if (!confirm("Remove this review?")) return;
    await supabase.from("reviews").delete().eq("id", id);
    reload();
  }
  return (
    <div className="space-y-3">
      {reviews.length === 0 && <p className="text-muted-foreground">No reviews yet.</p>}
      {reviews.map((r) => (
        <div key={r.id} className={`${card} flex items-start justify-between gap-3 text-sm`}>
          <div>
            <p className="font-semibold">{r.customer_name} · {"★".repeat(r.rating)}</p>
            <p className="text-muted-foreground">{r.service} · {new Date(r.created_at).toLocaleDateString()}</p>
            <p className="mt-1">{r.comment}</p>
          </div>
          <button onClick={() => remove(r.id)} className="rounded-md border px-3 py-1">Remove</button>
        </div>
      ))}
    </div>
  );
}

function Reports({ bookings, drivers, events, services }: { bookings: Booking[]; drivers: Driver[]; events: EventRow[]; services: Service[] }) {
  const count = (s: string) => bookings.filter((b) => b.status === s).length;
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const byService = Object.entries(bookings.reduce<Record<string, number>>((a, b) => ({ ...a, [b.service]: (a[b.service] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const eventByCategory = Object.entries(events.reduce<Record<string, number>>((a, e) => ({ ...a, [e.event_category]: (a[e.event_category] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const stats = [
    ["Total bookings", bookings.length], ["Pending", count("pending")], ["Confirmed", count("confirmed")], ["In progress", count("in_progress")],
    ["Completed", count("completed")], ["Cancelled", count("cancelled")],
    ["This month", bookings.filter((b) => new Date(b.created_at) >= month).length],
    ["Unassigned", bookings.filter((b) => b.status !== "cancelled" && !b.driver_id).length],
    ["Approved drivers", drivers.filter((d) => d.status === "approved").length], ["Drivers waiting", drivers.filter((d) => d.status === "pending").length],
    ["Event requests", events.length], ["Services active", services.filter((s) => s.active).length],
  ] as const;
  const tripRevenue = bookings.filter((b) => b.payment_status === "paid").reduce((sum, b) => sum + (b.fare_rwf ?? 0), 0);
  const eventRevenue = events.reduce((sum, e) => sum + e.amount_paid_rwf, 0);

  function bar(title: string, data: [string, number][], total: number) {
    return (
      <div className={card}>
        <h2 className="text-lg">{title}</h2>
        {data.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No data yet.</p>}
        {data.map(([label, n]) => (
          <div key={label} className="mt-3 text-sm">
            <div className="flex justify-between"><span>{label}</span><span>{n}</span></div>
            <div className="mt-1 h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([l, v]) => <Stat key={l} label={l} value={v} />)}
        <Stat label="Trip revenue (paid)" value={formatRwf(tripRevenue)} />
        <Stat label="Event payments recorded" value={formatRwf(eventRevenue)} />
      </div>
      {bar("Bookings by service", byService, bookings.length)}
      {bar("Events by category", eventByCategory, events.length)}
    </div>
  );
}

function Settings({ settings, reload }: { settings: Setting[]; reload: () => void }) {
  const companySetting = settings.find((s) => s.key === "company");
  const notifSetting = settings.find((s) => s.key === "notifications");
  const company = (companySetting?.value ?? {}) as Record<string, string>;
  const notif = (notifSetting?.value ?? {}) as Record<string, boolean>;
  const [f, setF] = useState({ name: company["name"] ?? "FAST DRIVE", phone: company["phone"] ?? "", email: company["email"] ?? "", location: company["location"] ?? "", tagline: company["tagline"] ?? "" });
  const [emailEnabled, setEmailEnabled] = useState(!!notif["email_enabled"]);
  const [smsEnabled, setSmsEnabled] = useState(!!notif["sms_enabled"]);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase.from("app_settings").upsert({ key: "company", value: f, updated_at: new Date().toISOString() }),
      supabase.from("app_settings").upsert({ key: "notifications", value: { email_enabled: emailEnabled, sms_enabled: smsEnabled }, updated_at: new Date().toISOString() }),
    ]);
    setMsg(e1?.message ?? e2?.message ?? "Settings saved.");
    reload();
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-4">
      <div className={`${card} space-y-3`}>
        <h2 className="text-lg">Company information</h2>
        <input className={inp} placeholder="Company name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={inp} placeholder="Tagline" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} />
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={inp} placeholder="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <input className={inp} placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        <input className={inp} placeholder="Location" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
      </div>
      <div className={`${card} space-y-3`}>
        <h2 className="text-lg">Notifications</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} /> Email notifications (provider not configured)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={smsEnabled} onChange={(e) => setSmsEnabled(e.target.checked)} /> SMS notifications (provider not configured)</label>
        <p className="text-xs text-muted-foreground">No email or SMS provider is connected. These switches only prepare the configuration; nothing is sent until a provider is integrated and confirmed.</p>
      </div>
      <button className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save settings</button>
      {msg && <p className="text-sm text-primary">{msg}</p>}
    </form>
  );
}
