"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button, DemoNote, Input } from "@/components/ui";

export default function AdminLogin() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form className="card grid w-full max-w-sm gap-4 p-7" onSubmit={(e) => { e.preventDefault(); if (code !== "demo-admin") return setError("That access code isn't right."); try { sessionStorage.setItem("hub-admin", "1"); } catch {} (window as unknown as { hubAdmin?: boolean }).hubAdmin = true; router.push("/admin"); }}>
        <ShieldCheck size={28} className="text-primary" /><h1>Admin access</h1>
        <Input label="Access code" type="password" value={code} error={error} onChange={(e) => { setCode(e.target.value); setError(""); }} />
        <Button type="submit">Enter admin</Button>
        <DemoNote>Demo code: demo-admin. This screen is not real security. Protect /admin on the server before launch (see README).</DemoNote>
      </form>
    </main>
  );
}
