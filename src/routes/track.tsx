import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { formatRwf } from "@/lib/fares";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track your booking — FAST DRIVE" },
      { name: "description", content: "Check your FAST DRIVE booking status, reference number and assigned driver details." },
      { property: "og:title", content: "Track your booking — FAST DRIVE" },
      { property: "og:description", content: "Enter your reference and phone number to see your booking status and driver." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackPage,
});

type Result = {
  reference: string; customer_name: string; service: string; pickup: string; destination: string;
  trip_at: string; status: string; driver_name: string | null; driver_phone: string | null;
  fare_rwf: number | null; payment_status: string;
};

const input = "w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary";
const statusStyle: Record<string, string> = {
  pending: "bg-muted text-foreground",
  confirmed: "bg-primary text-primary-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};
const statusText: Record<string, string> = {
  pending: "We've received your request and are arranging a driver. We'll call you to confirm.",
  confirmed: "Your trip is confirmed. Your driver will contact you before pickup.",
  cancelled: "This booking was cancelled. Contact us if you think this is a mistake.",
};

function TrackPage() {
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null); setResult(null);
    const { data, error } = await supabase.rpc("get_booking_status", { _ref: ref, _phone: phone });
    setLoading(false);
    if (error) return setError("Something went wrong. Please try again.");
    const row = (data as Result[] | null)?.[0];
    if (!row) return setError("No booking found. Check your reference number and the phone number you booked with.");
    setResult(row);
  }

  return (
    <SiteLayout>
      <PageHeader title="Track your booking" sub="Enter the reference number you received and the phone number you booked with." />
      <section className="mx-auto max-w-xl px-4 pb-20">
        <form onSubmit={submit} className="space-y-4 rounded-lg border bg-card p-6">
          <label className="block text-sm font-medium">Reference number
            <input className={`${input} mt-1 uppercase tracking-widest`} required maxLength={8} placeholder="e.g. 3F9A12BC" value={ref} onChange={(e) => setRef(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Phone number
            <input className={`${input} mt-1`} required type="tel" placeholder="07..." value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <button disabled={loading} className="w-full rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">
            {loading ? "Checking…" : "Check status"}
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>

        {result && (
          <div className="mt-8 rounded-lg border bg-card p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Reference</p>
                <p className="font-display text-2xl text-primary">{result.reference}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyle[result.status] ?? "bg-muted"}`}>{result.status}</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{statusText[result.status]}</p>
            <dl className="mt-6 grid grid-cols-1 gap-4 border-t pt-6 text-sm sm:grid-cols-2">
              <Item label="Passenger" value={result.customer_name} />
              <Item label="Service" value={result.service} />
              <Item label="Pickup" value={result.pickup} />
              <Item label="Destination" value={result.destination} />
              <Item label="Date & time" value={new Date(result.trip_at).toLocaleString()} />
              {result.fare_rwf != null && (
                <Item label="Fare" value={`${formatRwf(result.fare_rwf)} · ${result.payment_status === "paid" ? "Paid" : "Not paid yet"}`} />
              )}
            </dl>
            <div className="mt-6 rounded-md bg-muted p-4 text-sm">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Your driver</p>
              {result.driver_name ? (
                <>
                  <p className="mt-1 font-semibold">{result.driver_name}</p>
                  {result.driver_phone
                    ? <a href={`tel:${result.driver_phone}`} className="text-primary underline">{result.driver_phone}</a>
                    : <p className="text-muted-foreground">Phone shared once your trip is confirmed.</p>}
                </>
              ) : <p className="mt-1 text-muted-foreground">Not assigned yet.</p>}
            </div>
          </div>
        )}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          No booking yet? <Link to="/book" className="text-primary underline">Book a driver</Link>
        </p>
      </section>
    </SiteLayout>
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
