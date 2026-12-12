import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from } }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
}));
vi.mock("@/components/SiteLayout", () => ({
  SiteLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PageHeader: ({ title, sub }: { title: string; sub: string }) => <header>{title} {sub}</header>,
}));

import { Route } from "@/routes/reviews";

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Public review access", () => {
  it("loads only the safe public projection, not complete review records", async () => {
    rpc.mockResolvedValue({ data: [{
      id: "review-id", customer_name: "Test customer", service: "Land Way",
      rating: 5, comment: "A safe trip.", created_at: "2026-11-21T10:00:00Z",
    }], error: null });
    const Page = (Route as unknown as { component: React.ComponentType }).component;
    render(<Page />);
    expect(await screen.findByText("A safe trip.")).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith("get_public_reviews");
    expect(from).not.toHaveBeenCalled();
  });

  it("continues to display the empty state without reading private rows", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const Page = (Route as unknown as { component: React.ComponentType }).component;
    render(<Page />);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("get_public_reviews"));
    expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
    expect(from).not.toHaveBeenCalled();
  });
});