import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Driver & Admin Sign In — FAST DRIVE" },
      { name: "description", content: "Sign in or create a FAST DRIVE driver account." },
      { property: "og:title", content: "Driver & Admin Sign In — FAST DRIVE" },
      { property: "og:description", content: "Sign in or create a FAST DRIVE driver account." },
    ],
  }),
  component: AuthPage,
});

const input = "w-full rounded-md border bg-background px-3 py-2";

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({
        email, password, options: { emailRedirectTo: `${window.location.origin}/driver` },
      });
      setMsg(error ? error.message : "Check your email and click the link to confirm your account.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else nav({ to: "/driver" });
    }
    setBusy(false);
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-3xl">{mode === "in" ? "Sign in" : "Become a driver"}</h1>
        <p className="mt-2 text-muted-foreground">
          {mode === "in" ? "Drivers and admins sign in here." : "Create your account, then fill in your licence details."}
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input className={input} type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={input} type="password" required minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={busy} className="w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60">
            {mode === "in" ? "Sign in" : "Create account"}
          </button>
        </form>
        {msg && <p className="mt-4 text-sm text-primary">{msg}</p>}
        <button className="mt-6 text-sm text-muted-foreground underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }}>
          {mode === "in" ? "New driver? Create an account" : "Already have an account? Sign in"}
        </button>
      </section>
    </SiteLayout>
  );
}
