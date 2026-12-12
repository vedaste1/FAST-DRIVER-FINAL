import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { getRecommendation } from "@/lib/advisor.functions";
import { useServices, categoryLabels, formatRwf } from "@/lib/catalogue";

export const Route = createFileRoute("/plan-trip")({
  head: () => ({
    meta: [
      { title: "AI Trip Advisor — FAST DRIVE" },
      { name: "description", content: "Describe your trip and get an AI-powered FAST DRIVE service recommendation." },
      { property: "og:title", content: "AI Trip Advisor — FAST DRIVE" },
      { property: "og:description", content: "Describe your trip and get the right FAST DRIVE service and next steps." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {},
  component: PlanTrip,
});

const examples = [
  "I'm at a party tonight and had a few drinks. I need someone to drive me and my car home.",
  "Wedding on Saturday, 40 guests need transport from the church to the venue.",
  "Two of us need to cross Lake Kivu tomorrow morning.",
];

function PlanTrip() {
  const ask = useServerFn(getRecommendation);
  const services = useServices();
  const catalog = services
    .map((s) => `- ${s.name} (${categoryLabels[s.category] ?? s.category}): ${s.base_price_rwf != null ? formatRwf(s.base_price_rwf) : "price on request"}`)
    .join("\n");
  const { q } = Route.useSearch();
  const [needs, setNeeds] = useState(q ?? "");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setResult("");
    try {
      const r = await ask({ data: { needs, catalog } });
      setResult(r.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteLayout>
      <PageHeader title="Plan your trip" sub="Tell us what you need. Our AI-powered advisor suggests the right service and next steps." />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-20 md:grid-cols-2">
        <form onSubmit={submit} className="space-y-4">
          <textarea value={needs} onChange={(e) => setNeeds(e.target.value)} rows={7} maxLength={1500}
            placeholder="Where are you going, when, how many people, and anything special?"
            className="w-full rounded-lg border bg-card p-4 text-foreground outline-none focus:border-primary" />
          <div className="flex flex-wrap gap-2">
            {examples.map((ex) => (
              <button type="button" key={ex} onClick={() => setNeeds(ex)}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
                {ex.slice(0, 40)}…
              </button>
            ))}
          </div>
          <button disabled={loading || needs.trim().length < 5}
            className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Thinking…" : "Get recommendation"}
          </button>
        </form>
        <div className="rounded-lg border bg-card p-6" aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Your recommendation</p>
          {error && (
            <div className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
              <Link to="/book" className="mt-2 block font-semibold underline">Continue with a normal booking instead →</Link>
            </div>
          )}
          {loading && <p className="mt-4 animate-pulse text-muted-foreground">Finding the best option for you…</p>}
          {result && (
            <>
              <p className="mt-4 whitespace-pre-wrap leading-relaxed">{result}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to="/book" className="rounded-md bg-primary px-5 py-2 font-semibold text-primary-foreground">Book now</Link>
                <Link to="/events/book" className="rounded-md border px-5 py-2 font-semibold">Planning an event?</Link>
              </div>
            </>
          )}
          {!result && !loading && !error && <p className="mt-4 text-muted-foreground">Your suggested service will appear here.</p>}
        </div>
      </section>
    </SiteLayout>
  );
}
