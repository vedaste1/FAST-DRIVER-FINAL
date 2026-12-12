import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/_authenticated/driver")({
  head: () => ({ meta: [{ title: "My Driver Profile — FAST DRIVE" }, { name: "description", content: "Manage your FAST DRIVE driver application." }] }),
  component: DriverPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";

type Trip = { id: string; customer_name: string; phone: string; service: string; pickup: string; destination: string; trip_at: string; status: string; notes: string | null };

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
      {!trips ? <p className="mt-3 text-sm text-muted-foreground">Loading…</p> : trips.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No trips assigned to you yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {trips.map((t) => (
            <div key={t.id} className="rounded-lg border bg-card p-4 text-sm">
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{new Date(t.trip_at).toLocaleString()}</p>
                <span className="text-xs capitalize text-primary">{t.status}</span>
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

function DriverPage() {
  const { user } = Route.useRouteContext();
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", licence_number: "", licence_categories: "" });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: d }, { data: r }] = await Promise.all([
        supabase.from("drivers").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      if (d) { setStatus(d.status); setForm({ full_name: d.full_name, phone: d.phone, licence_number: d.licence_number, licence_categories: d.licence_categories }); }
      setIsAdmin(!!r?.some((x) => x.role === "admin"));
      setLoading(false);
    })();
  }, [user.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const { error } = status
      ? await supabase.from("drivers").update(form).eq("user_id", user.id)
      : await supabase.from("drivers").insert({ ...form, user_id: user.id });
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
      <section className="mx-auto max-w-lg px-4 py-16">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl">My driver profile</h1>
          <button onClick={signOut} className="text-sm text-muted-foreground underline">Sign out</button>
        </div>
        {isAdmin && (
          <Link to="/admin" className="mt-4 inline-block rounded-md bg-secondary px-4 py-2 text-sm">Open admin area →</Link>
        )}
        {loading ? <p className="mt-6 text-muted-foreground">Loading…</p> : (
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
              <button className="w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">
                {status ? "Update details" : "Submit application"}
              </button>
            </form>
            {msg && <p className="mt-4 text-sm text-primary">{msg}</p>}
            {status === "approved" && <MyTrips userId={user.id} />}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
