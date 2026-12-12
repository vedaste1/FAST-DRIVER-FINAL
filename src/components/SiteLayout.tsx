import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

const nav = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/events/book", label: "Special Events" },
  { to: "/fleet", label: "Fleet" },
  { to: "/plan-trip", label: "AI Advisor" },
  { to: "/drivers", label: "Drivers" },
  { to: "/reviews", label: "Reviews" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
  { to: "/track", label: "Track Booking" },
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
            <ThemeToggle />
          </div>
          <button className="rounded-md border px-3 py-1.5 text-sm lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? "Close" : "Menu"}
          </button>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t px-4 py-3 lg:hidden">
            <div className="flex items-center justify-between px-2 py-2">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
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
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-lg">FAST<span className="text-primary">DRIVE</span></p>
            <p className="mt-3 text-muted-foreground">
              Professional transportation on land, water and air across Rwanda - everyday journeys, group travel and full event coordination.
            </p>
            <div className="mt-4 flex flex-col gap-1.5">
              <a href="tel:0784622297" className="text-muted-foreground hover:text-foreground">📞 0784 622 297</a>
              <a href="mailto:muhirevedaste@gmail.com" className="text-muted-foreground hover:text-foreground">✉️ muhirevedaste@gmail.com</a>
              <span className="text-muted-foreground">📍 Kigali, Rwanda</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold uppercase tracking-wider text-xs">Book & manage</p>
            <Link to="/book" className="text-muted-foreground hover:text-foreground">Book a driver</Link>
            <Link to="/events/book" className="text-muted-foreground hover:text-foreground">Book event transport</Link>
            <Link to="/track" className="text-muted-foreground hover:text-foreground">Track a booking</Link>
            <Link to="/plan-trip" className="text-muted-foreground hover:text-foreground">AI trip advisor</Link>
            <Link to="/reviews" className="text-muted-foreground hover:text-foreground">Customer reviews</Link>
            <Link to="/auth" className="text-muted-foreground hover:text-foreground">Driver login</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold uppercase tracking-wider text-xs">Transportation</p>
            <Link to="/services" hash="land" className="text-muted-foreground hover:text-foreground">Land transport</Link>
            <Link to="/services" hash="water" className="text-muted-foreground hover:text-foreground">Water transport</Link>
            <Link to="/services" hash="air" className="text-muted-foreground hover:text-foreground">Air transport</Link>
            <Link to="/services" hash="special" className="text-muted-foreground hover:text-foreground">Special transport</Link>
            <Link to="/events/book" className="text-muted-foreground hover:text-foreground">Events & groups</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold uppercase tracking-wider text-xs">Company</p>
            <Link to="/about" className="text-muted-foreground hover:text-foreground">About FAST DRIVE</Link>
            <Link to="/drivers" className="text-muted-foreground hover:text-foreground">Our drivers</Link>
            <Link to="/contact" className="text-muted-foreground hover:text-foreground">Contact us</Link>
            <Link to="/faq" className="text-muted-foreground hover:text-foreground">FAQ</Link>
            <Link to="/safety" className="text-muted-foreground hover:text-foreground">Safety</Link>
            <Link to="/terms" className="text-muted-foreground hover:text-foreground">Terms & conditions</Link>
            <Link to="/privacy" className="text-muted-foreground hover:text-foreground">Privacy policy</Link>
          </div>
        </div>
        <div className="border-t py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} FAST DRIVE · Kigali, Rwanda · Professional transport & road safety
        </div>
      </footer>
    </div>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* storage blocked - theme still applies for this page */
    }
  }

  const icon = "h-4.5 w-4.5";
  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to white theme" : "Switch to dark theme"}
      title={dark ? "Switch to white theme" : "Switch to dark theme"}
      className="rounded-md border p-2 text-muted-foreground transition hover:border-primary hover:text-foreground"
    >
      {dark ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={icon} aria-hidden="true">
          <path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={icon} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
        </svg>
      )}
    </button>
  );
}

export function PageHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-8 pt-14">
      <h1 className="text-section">{title}</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground md:text-lg">{sub}</p>
    </section>
  );
}
