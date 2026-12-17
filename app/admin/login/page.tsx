"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { signIn } from "@/lib/supabase";
import { adminRequest } from "@/lib/admin";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("faithbode9@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      await adminRequest("authorize");
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form className="card grid w-full max-w-sm gap-4 p-7" onSubmit={submit}>
        <ShieldCheck size={30} className="text-primary" />
        <div><h1 className="font-display text-2xl font-extrabold">OjaDesk owner access</h1><p className="mt-1 text-sm text-muted">Sign in with your authorised owner account.</p></div>
        <Input label="Email address" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <Button type="submit" disabled={busy || !email.trim() || !password}>{busy ? "Checking access…" : "Sign in to command centre"}</Button>
        <p className="text-xs text-muted">Access is restricted to accounts authorised by OjaDesk. A normal customer account cannot enter.</p>
      </form>
    </main>
  );
}
