import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — FAST DRIVE" },
      { name: "description", content: "FAST DRIVE is a professional transportation and road-safety service." },
      { property: "og:title", content: "About — FAST DRIVE" },
      { property: "og:description", content: "FAST DRIVE is a professional transportation and road-safety service." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHeader title="About FAST DRIVE" sub="We connect people with qualified drivers so everyone gets home safely." />
      <section className="mx-auto max-w-3xl space-y-4 px-4 pb-20 text-lg text-muted-foreground">
        <p>FAST DRIVE started with one idea: no one should drive when they shouldn't. Tired, unwell, or after drinking — book a professional instead.</p>
        <p>Today we offer transport on land, water and in the air, plus event transport for groups, all with verified drivers.</p>
      </section>
    </SiteLayout>
  ),
});
