import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews — FAST DRIVE" },
      { name: "description", content: "Read what FAST DRIVE customers say about their trips, and share your own review." },
      { property: "og:title", content: "Customer Reviews — FAST DRIVE" },
      { property: "og:description", content: "Real reviews from customers who travelled with FAST DRIVE drivers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewsPage,
});

type Review = { id: string; customer_name: string; service: string; rating: number; comment: string; created_at: string };
const input = "w-full rounded-md border bg-background px-3 py-2.5 text-sm";
const msgs: Record<string, string> = {
  ok: "Thank you! Your review is now live.",
  not_found: "No booking matches that reference and phone number.",
  not_confirmed: "You can review once your trip has been confirmed.",
  already: "A review has already been left for this booking.",
};

function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [f, setF] = useState({ ref: "", phone: "", rating: 5, comment: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => supabase.rpc("get_public_reviews")
    .then(({ data }) => setReviews(data ?? []));
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.rpc("submit_review", { _ref: f.ref, _phone: f.phone, _rating: f.rating, _comment: f.comment });
    setBusy(false);
    setMsg(error ? "Something went wrong. Please try again." : msgs[data as string] ?? "Something went wrong.");
    if (data === "ok") { setF({ ref: "", phone: "", rating: 5, comment: "" }); load(); }
  }

  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <SiteLayout>
      <PageHeader title="Customer reviews" sub={avg ? `★ ${avg} average from ${reviews.length} review${reviews.length > 1 ? "s" : ""}.` : "Be the first to share your experience."} />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {reviews.length === 0 && <p className="text-muted-foreground">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="rounded-lg border bg-card p-5">
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{r.customer_name}</p>
                <p className="text-primary">{"★".repeat(r.rating)}<span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span></p>
              </div>
              <p className="text-xs text-muted-foreground">{r.service} · {new Date(r.created_at).toLocaleDateString()}</p>
              <p className="mt-3 text-sm">{r.comment}</p>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="h-fit space-y-3 rounded-lg border bg-card p-6">
          <h2 className="text-xl">Leave a review</h2>
          <p className="text-sm text-muted-foreground">Use the reference number and phone from your confirmed booking.</p>
          <input className={`${input} uppercase`} required maxLength={8} placeholder="Reference number" value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} />
          <input className={input} required type="tel" placeholder="Phone number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setF({ ...f, rating: n })}
                className={`text-2xl ${n <= f.rating ? "text-primary" : "text-muted-foreground"}`}>★</button>
            ))}
          </div>
          <textarea className={input} required minLength={3} maxLength={1000} rows={4} placeholder="How was your trip?" value={f.comment} onChange={(e) => setF({ ...f, comment: e.target.value })} />
          <button disabled={busy} className="w-full rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Sending…" : "Submit review"}</button>
          {msg && <p className="text-sm text-primary">{msg}</p>}
        </form>
      </section>
    </SiteLayout>
  );
}
