import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services - FAST DRIVE" },
      { name: "description", content: "Land, water, air and special event transportation with qualified drivers in Rwanda." },
      { property: "og:title", content: "Services - FAST DRIVE" },
      { property: "og:description", content: "Land, water, air and event transportation with qualified drivers." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  ),
});
