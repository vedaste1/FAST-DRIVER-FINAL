import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/driver")({
  head: () => ({ meta: [{ title: "My Driver Profile - FAST DRIVE" }, { name: "description", content: "Manage your FAST DRIVE driver application, trips and event assignments." }] }),
  component: DriverPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";

type Trip = { id: string; customer_name: string; phone: string; service: string; pickup: string; destination: string; trip_at: string; status: string; notes: string | null };
type EventAssignment = { event_name: string; event_date: string; venue: string; status: string; vehicle_type: string; quantity: number; schedule: string | null };

function MyTrips({ userId }: { userId: string }) {
  const [trips, setTrips] = useState<Trip[] | null>(null);
  useEffect(() => {
    supabase.from("bookings").select("id,customer_name,phone,service,pickup,destination,trip_at,status,notes")
      .eq("driver_id", userId).neq("status", "cancelled").order("trip_at")
      .then(({ data }) => setTrips(data ?? []));
  }, [userId]);
  return (
    <div className="mt-10">
      <h2 className="text-2xl">My trips</h2>
      {!trips ? <p className="mt-3 text-sm text-muted-foreground">Loading...</p> : trips.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No trips assigned to you yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {trips.map((t) => (
            <div key={t.id} className="rounded-lg border bg-card p-4 text-sm">
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{new Date(t.trip_at).toLocaleString()}</p>
                <span className="text-xs capitalize text-primary">{t.status.replace("_", " ")}</span>
              </div>
              <p className="mt-1">{t.pickup} → {t.destination}</p>
              <p className="text-muted-foreground">{t.service} · {t.customer_name} · <a href={`tel:${t.phone}`} className="underline">{t.phone}</a></p>
              {t.notes && <p className="mt-1 text-muted-foreground">{t.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MyEvents({ userId }: { userId: string }) {
  const [items, setItems] = useState<EventAssignment[] | null>(null);
  useEffect(() => {
    (async () => {
      const { data: reqs } = await supabase.from("event_requirements").select("event_id,vehicle_type,quantity,schedule").eq("driver_id", userId);
      if (!reqs || reqs.length === 0) return setItems([]);
      const ids = [...new Set(reqs.map((r) => r.event_id))];
      const { data: events } = await supabase.from("event_bookings").select("id,event_name,event_date,venue,status").in("id", ids);
      const byId = new Map((events ?? []).map((e) => [e.id, e]));
      setItems(reqs.map((r) => {
        const e = byId.get(r.event_id);
        return { event_name: e?.event_name ?? "Event", event_date: e?.event_date ?? "", venue: e?.venue ?? "", status: e?.status ?? "", vehicle_type: r.vehicle_type, quantity: r.quantity, schedule: r.schedule };
      }));
    })();
  }, [userId]);
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-10">
      <h2 className="text-2xl">My event assignments</h2>
      <div className="mt-4 space-y-3">
        {items.map((e, i) => (
          <div key={i} className="rounded-lg border bg-card p-4 text-sm">
            <p className="font-semibold">{e.event_name}</p>
            <p className="text-muted-foreground">{e.event_date} · {e.venue} · {e.status.replace("_", " ")}</p>
            <p className="mt-1">{e.quantity} x {e.vehicle_type}{e.schedule ? ` · ${e.schedule}` : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Notifications({ userId }: { userId: string }) {
  const [items, setItems] = useState<Tables<"notifications">[]>([]);
  const load = () => supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20).then(({ data }) => setItems(data ?? []));
  useEffect(() => { load(); }, [userId]);
  async function markRead(id: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    load();
  }
  if (items.length === 0) return null;
  const unread = items.filter((n) => !n.read).length;
  return (
    <div className="mt-10">
      <h2 className="text-2xl">Notifications {unread > 0 && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{unread} new</span>}</h2>
      <div className="mt-4 space-y-2">
        {items.map((n) => (
          <div key={n.id} className={`rounded-lg border p-4 text-sm ${n.read ? "bg-card" : "border-primary/50 bg-primary/5"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{n.title}</p>
                <p className="text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.read && <button onClick={() => markRead(n.id)} className="whitespace-nowrap text-xs text-primary underline">Mark read</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DriverPage() {
  const { user } = Route.useRouteContext();
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", licence_number: "", licence_categories: "", licence_expiry: "", experience_years: "" });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: d }, { data: r }] = await Promise.all([
        supabase.from("drivers").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      if (d) {
        setStatus(d.status);
        setForm({
          full_name: d.full_name, phone: d.phone, licence_number: d.licence_number, licence_categories: d.licence_categories,
          licence_expiry: d.licence_expiry ?? "", experience_years: d.experience_years != null ? String(d.experience_years) : "",
        });
      }
      setIsAdmin(!!r?.some((x) => x.role === "admin"));
      setLoading(false);
    })();
  }, [user.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const payload = {
      full_name: form.full_name, phone: form.phone, licence_number: form.licence_number, licence_categories: form.licence_categories,
      licence_expiry: form.licence_expiry || null,
      experience_years: form.experience_years ? Number(form.experience_years) : null,
    };
    const { error } = status
      ? await supabase.from("drivers").update(payload).eq("user_id", user.id)
      : await supabase.from("drivers").insert({ ...payload, user_id: user.id });
    if (error) return setMsg(error.message);
    if (!status) setStatus("pending");
    setMsg("Saved.");
  }

  async function signOut() {
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-2xl px-4 py-16">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl">My driver profile</h1>
          <button onClick={signOut} className="text-sm text-muted-foreground underline">Sign out</button>
        </div>
        {isAdmin && (
          <Link to="/admin" className="mt-4 inline-block rounded-md bg-secondary px-4 py-2 text-sm">Open admin area →</Link>
        )}
        {loading ? <p className="mt-6 text-muted-foreground">Loading...</p> : (
          <>
            {status && (
              <p className="mt-4 rounded-md border p-3 text-sm">
                Status: <span className="font-semibold text-primary">{status === "pending" ? "Waiting for approval" : status === "approved" ? "Approved" : "Not approved"}</span>
              </p>
            )}
            <form onSubmit={save} className="mt-6 space-y-4">
              <input className={input} required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              <input className={input} required placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className={input} required placeholder="Driving licence number" value={form.licence_number} onChange={(e) => setForm({ ...form, licence_number: e.target.value })} />
              <input className={input} placeholder="Licence categories (e.g. B, C, D)" value={form.licence_categories} onChange={(e) => setForm({ ...form, licence_categories: e.target.value })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm">Licence expiry<input type="date" className={`${input} mt-1`} value={form.licence_expiry} onChange={(e) => setForm({ ...form, licence_expiry: e.target.value })} /></label>
                <label className="text-sm">Years of experience<input type="number" min={0} max={60} className={`${input} mt-1`} value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })} /></label>
              </div>
              <button className="w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">
                {status ? "Update details" : "Submit application"}
              </button>
            </form>
            {msg && <p className="mt-4 text-sm text-primary">{msg}</p>}
            <Notifications userId={user.id} />
            {status === "approved" && <MyTrips userId={user.id} />}
            {status === "approved" && <MyEvents userId={user.id} />}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
