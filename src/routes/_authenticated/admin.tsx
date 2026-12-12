import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import type { Tables } from "@/integrations/supabase/types";
import { formatRwf } from "@/lib/fares";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — FAST DRIVE" }, { name: "description", content: "Manage FAST DRIVE drivers and bookings." }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"drivers" | "bookings" | "reports" | "reviews">("bookings");
  const [drivers, setDrivers] = useState<Tables<"drivers">[]>([]);
  const [bookings, setBookings] = useState<Tables<"bookings">[]>([]);
  const [showAll, setShowAll] = useState(false);

  async function load() {
    const [{ data: d }, { data: b }] = await Promise.all([
      supabase.from("drivers").select("*").order("created_at", { ascending: false }),
      supabase.from("bookings").select("*").order("trip_at"),
    ]);
    setDrivers(d ?? []);
    setBookings(b ?? []);
  }

  useEffect(() => {
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => {
      const ok = !!data?.some((r) => r.role === "admin");
      setIsAdmin(ok);
      if (ok) load();
    });
  }, [user.id]);

  async function setDriver(id: string, status: string) {
    await supabase.from("drivers").update({ status }).eq("user_id", id);
    load();
  }
  async function removeDriver(id: string) {
    if (!confirm("Remove this driver?")) return;
    await supabase.from("drivers").delete().eq("user_id", id);
    load();
  }
  async function setBooking(id: string, status: string) {
    await supabase.from("bookings").update({ status }).eq("id", id);
    load();
  }

  if (isAdmin === null) return <SiteLayout><p className="p-16 text-center text-muted-foreground">Loading…</p></SiteLayout>;
  if (!isAdmin) return <SiteLayout><p className="p-16 text-center">This area is for FAST DRIVE admins only.</p></SiteLayout>;

  const shownBookings = showAll ? bookings : bookings.filter((b) => b.status === "pending");
  const btn = "rounded-md px-3 py-1 text-sm";

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl">Admin</h1>
        <div className="mt-6 flex gap-2">
          {(["bookings", "drivers", "reports", "reviews"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              {t === "bookings" ? `Bookings (${bookings.filter((b) => b.status === "pending").length} pending)` : t === "drivers" ? `Drivers (${drivers.filter((d) => d.status === "pending").length} waiting)` : t === "reports" ? "Reports" : "Reviews"}
            </button>
          ))}
        </div>

        {tab === "reports" ? <Reports bookings={bookings} drivers={drivers} /> : tab === "reviews" ? <ReviewsAdmin /> : tab === "bookings" ? (
          <div className="mt-6 space-y-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show confirmed and cancelled too
            </label>
            {shownBookings.length === 0 && <p className="text-muted-foreground">No bookings here.</p>}
            {shownBookings.map((b) => (
              <BookingCard key={b.id} b={b} drivers={drivers.filter((d) => d.status === "approved")} onSaved={load} onStatus={setBooking} />
            ))}
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {drivers.length === 0 && <p className="text-muted-foreground">No driver sign-ups yet.</p>}
            {drivers.map((d) => (
              <div key={d.user_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-4">
                <div>
                  <p className="font-semibold">{d.full_name} · {d.phone}</p>
                  <p className="text-sm text-muted-foreground">Licence {d.licence_number} {d.licence_categories && `(${d.licence_categories})`}</p>
                  <p className="text-xs text-primary">{d.status}</p>
                </div>
                <div className="flex gap-2">
                  {d.status !== "approved" && <button onClick={() => setDriver(d.user_id, "approved")} className={`${btn} bg-primary text-primary-foreground`}>Approve</button>}
                  {d.status !== "rejected" && <button onClick={() => setDriver(d.user_id, "rejected")} className={`${btn} bg-secondary`}>Reject</button>}
                  <button onClick={() => removeDriver(d.user_id)} className={`${btn} border`}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

function Reports({ bookings, drivers }: { bookings: Tables<"bookings">[]; drivers: Tables<"drivers">[] }) {
  const count = (s: string) => bookings.filter((b) => b.status === s).length;
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const services = Object.entries(bookings.reduce<Record<string, number>>((a, b) => ({ ...a, [b.service]: (a[b.service] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const stats = [
    ["Total bookings", bookings.length], ["Pending", count("pending")], ["Confirmed", count("confirmed")], ["Cancelled", count("cancelled")],
    ["This month", bookings.filter((b) => new Date(b.created_at) >= month).length],
    ["Unassigned", bookings.filter((b) => b.status !== "cancelled" && !b.driver_id).length],
    ["Approved drivers", drivers.filter((d) => d.status === "approved").length], ["Drivers waiting", drivers.filter((d) => d.status === "pending").length],
  ] as const;
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([l, v]) => (
          <div key={l} className="rounded-lg border bg-card p-4"><p className="text-xs uppercase text-muted-foreground">{l}</p><p className="mt-1 text-3xl font-display">{v}</p></div>
        ))}
      </div>
      <div className="rounded-lg border bg-card p-4">
        <h2 className="text-lg">Bookings by service</h2>
        {services.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No data yet.</p>}
        {services.map(([s, n]) => (
          <div key={s} className="mt-3 text-sm">
            <div className="flex justify-between"><span>{s}</span><span>{n}</span></div>
            <div className="mt-1 h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${(n / bookings.length) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewsAdmin() {
  const [list, setList] = useState<Tables<"reviews">[]>([]);
  const load = () => supabase.from("reviews").select("*").order("created_at", { ascending: false }).then(({ data }) => setList(data ?? []));
  useEffect(() => { load(); }, []);
  async function remove(id: string) {
    if (!confirm("Remove this review?")) return;
    await supabase.from("reviews").delete().eq("id", id);
    load();
  }
  return (
    <div className="mt-6 space-y-3">
      {list.length === 0 && <p className="text-muted-foreground">No reviews yet.</p>}
      {list.map((r) => (
        <div key={r.id} className="flex items-start justify-between gap-3 rounded-lg border bg-card p-4 text-sm">
          <div><p className="font-semibold">{r.customer_name} · {"★".repeat(r.rating)}</p><p className="text-muted-foreground">{r.service}</p><p className="mt-1">{r.comment}</p></div>
          <button onClick={() => remove(r.id)} className="rounded-md border px-3 py-1">Remove</button>
        </div>
      ))}
    </div>
  );
}

function pad(n: number) { return String(n).padStart(2, "0"); }

function BookingCard({ b, drivers, onSaved, onStatus }: {
  b: Tables<"bookings">; drivers: Tables<"drivers">[]; onSaved: () => void; onStatus: (id: string, s: string) => void;
}) {
  const d = new Date(b.trip_at);
  const [f, setF] = useState({
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    pickup: b.pickup, destination: b.destination, driver_id: b.driver_id ?? "",
  });
  const [msg, setMsg] = useState<string | null>(null);
  const inp = "w-full rounded-md border bg-background px-2 py-1 text-sm";
  const btn = "rounded-md px-3 py-1 text-sm";

  async function save() {
    if (f.driver_id && b.payment_status !== "paid") {
      setMsg("The fare must be marked as paid before a driver can be assigned.");
      return;
    }
    const { error } = await supabase.from("bookings").update({
      trip_at: new Date(`${f.date}T${f.time}`).toISOString(),
      pickup: f.pickup, destination: f.destination, driver_id: f.driver_id || null,
    }).eq("id", b.id);
    setMsg(error ? error.message : "Saved");
    if (!error) onSaved();
  }

  async function markPaid() {
    const { error } = await supabase.from("bookings").update({ payment_status: "paid" }).eq("id", b.id);
    setMsg(error ? error.message : "Marked as paid");
    if (!error) onSaved();
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{b.customer_name} · {b.phone}{b.customer_email && ` · ${b.customer_email}`}</p>
          <p className="text-sm text-primary">{b.service}</p>
          <p className="text-xs text-muted-foreground">Ref {b.id.slice(0, 8).toUpperCase()} · {b.status}</p>
          <p className="mt-1 text-sm">
            {b.fare_rwf != null ? <span className="font-semibold">{formatRwf(b.fare_rwf)}</span> : <span className="text-muted-foreground">No fare set</span>}
            {" · "}
            {b.payment_status === "paid"
              ? <span className="font-semibold text-primary">Paid</span>
              : <span className="text-muted-foreground">Unpaid</span>}
          </p>
        </div>
        {b.status === "pending" && (
          <div className="flex gap-2">
            <button onClick={() => onStatus(b.id, "confirmed")} className={`${btn} bg-primary text-primary-foreground`}>Confirm</button>
            <button onClick={() => onStatus(b.id, "cancelled")} className={`${btn} bg-secondary`}>Cancel</button>
          </div>
        )}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-xs text-muted-foreground">Pickup date<input type="date" className={inp} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Pickup time<input type="time" className={inp} value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Pickup location<input className={inp} value={f.pickup} onChange={(e) => setF({ ...f, pickup: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Destination<input className={inp} value={f.destination} onChange={(e) => setF({ ...f, destination: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">Driver
          <select className={inp} value={f.driver_id} onChange={(e) => setF({ ...f, driver_id: e.target.value })} disabled={b.payment_status !== "paid" && !f.driver_id}>
            <option value="">Not assigned</option>
            {drivers.map((x) => <option key={x.user_id} value={x.user_id}>{x.full_name}</option>)}
          </select>
          {b.payment_status !== "paid" && !f.driver_id && <span className="text-[11px]">Available once the fare is paid</span>}
        </label>
      </div>
      {b.notes && <p className="mt-2 text-sm">{b.notes}</p>}
      <div className="mt-3 flex items-center gap-3">
        <button onClick={save} className={`${btn} border`}>Save changes</button>
        {b.payment_status !== "paid" && b.status !== "cancelled" && (
          <button onClick={markPaid} className={`${btn} bg-primary text-primary-foreground`}>Mark fare as paid</button>
        )}
        {msg && <span className="text-xs text-primary">{msg}</span>}
      </div>
    </div>
  );
}
