import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import type { ReactNode } from "react";

export type Section = { h: string; p: ReactNode };

export function InfoPage({ title, sub, sections }: { title: string; sub: string; sections: Section[] }) {
  return (
    <SiteLayout>
      <PageHeader title={title} sub={sub} />
      <section className="mx-auto max-w-3xl space-y-6 px-4 pb-20">
        {sections.map((s) => (
          <div key={s.h} className="rounded-lg border bg-card p-6">
            <h2 className="text-xl">{s.h}</h2>
            <p className="mt-2 text-muted-foreground">{s.p}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}

export function meta(title: string, description: string) {
  return {
    meta: [
      { title: `${title} — FAST DRIVE` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — FAST DRIVE` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
