import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

const nav = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/events/book", label: "Events" },
  { to: "/plan-trip", label: "AI Advisor" },
  { to: "/drivers", label: "Drivers" },
  { to: "/reviews", label: "Reviews" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/track", label: "Track booking" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground">
        If you have been drinking, don't drive. Book a safe driver instead.
      </div>
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="font-display text-xl">
            FAST<span className="text-primary">DRIVE</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm lg:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">Driver login</Link>
            <Link to="/book" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Book a driver</Link>
          </div>
          <button className="rounded-md border px-3 py-1.5 text-sm lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? "Close" : "Menu"}
          </button>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t px-4 py-3 lg:hidden">
            {[...nav, { to: "/auth", label: "Driver login" } as const, { to: "/book", label: "Book a driver" } as const].map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded px-2 py-2 text-sm text-muted-foreground hover:bg-muted"
                activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="road-stripe" />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
          <div>
            <p className="font-display text-lg">FAST<span className="text-primary">DRIVE</span></p>
            <p className="mt-2 text-muted-foreground">Professional drivers for land, water, air and event transport.</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Customers</p>
            <Link to="/book" className="text-muted-foreground hover:text-foreground">Book a driver</Link>
            <Link to="/track" className="text-muted-foreground hover:text-foreground">Track booking</Link>
            <Link to="/plan-trip" className="text-muted-foreground hover:text-foreground">AI Advisor</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Contact</p>
            <a href="tel:0784622297" className="text-muted-foreground hover:text-foreground">0784 622 297</a>
            <a href="mailto:muhirevedaste@gmail.com" className="text-muted-foreground hover:text-foreground">muhirevedaste@gmail.com</a>
            <span className="text-muted-foreground">Kigali, Rwanda</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-4 border-t py-4 text-xs text-muted-foreground">
          <Link to="/faq" className="hover:text-foreground">FAQ</Link>
          <Link to="/safety" className="hover:text-foreground">Safety</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
        </div>
        <div className="pb-4 text-center text-xs text-muted-foreground">
          © 2026 FAST DRIVE — Professional transport & road safety.
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-8 pt-16">
      <h1 className="text-4xl md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{sub}</p>
    </section>
  );
}
