"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { Nav, ThemeButton, type NavGroup } from "./AppShell";
import { Logo } from "./Logo";
import { signOut } from "@/lib/supabase";
import { adminRequest } from "@/lib/admin";

const groups: NavGroup[] = [{
  label: "OjaDesk command centre",
  items: [["/admin", "Overview", LayoutDashboard]],
}];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const login = path === "/admin/login";
  const [ok, setOk] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let live = true;
    if (login) { setChecking(false); return; }
    setChecking(true);
    adminRequest("authorize")
      .then(() => { if (live) { setOk(true); setChecking(false); } })
      .catch(() => { if (live) { setOk(false); setChecking(false); router.replace("/admin/login"); } });
    return () => { live = false; };
  }, [path, login, router]);

  if (login) return <>{children}</>;
  if (checking || !ok) return <p className="p-8 text-sm text-muted" role="status">Verifying owner access…</p>;

  const out = async () => { await signOut(); router.replace("/admin/login"); };
  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface md:flex">
        <div className="flex h-16 items-center border-b border-line px-4"><Logo href="/admin" /></div>
        <Nav groups={groups} root="/admin" />
        <div className="mt-auto border-t border-line p-4 text-xs text-muted">Private owner area</div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
          <span className="rounded-full bg-[#14205c] px-3 py-1 text-xs font-bold text-white">Owner · Super Admin</span>
          <div className="ml-auto flex gap-1"><ThemeButton /><button type="button" className="btn btn-ghost" onClick={out}><LogOut size={16} /><span className="hidden sm:inline">Sign out</span></button></div>
        </header>
        <main className="mx-auto max-w-[1200px] p-4 pb-16 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
