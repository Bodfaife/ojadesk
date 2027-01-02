"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Building2, CreditCard, LayoutDashboard, LogOut, Package, Receipt, ShoppingBag, Users } from "lucide-react";
import { Nav, ThemeButton, type NavGroup } from "./AppShell";
import { Logo } from "./Logo";
import { signOut } from "@/lib/supabase";
import { adminRequest } from "@/lib/admin";

const groups: NavGroup[] = [{
  label: "OjaDesk command centre",
  items: [
    ["/admin", "Overview", LayoutDashboard],
    ["/admin/records/users", "Registered users", Users],
    ["/admin/records/businesses", "Businesses", Building2],
    ["/admin/records/products", "Products listed", Package],
    ["/admin/records/customers", "Business customers", ShoppingBag],
    ["/admin/records/revenue-month", "Revenue this month", Activity],
    ["/admin/records/successful-payments", "Verified successful payments", Receipt],
    ["/admin/records/revenue-lifetime", "Lifetime revenue", CreditCard],
    ["/admin/records/recent-businesses", "Recently created", Building2],
    ["/admin/records/payments", "Payment activity", Receipt],
  ],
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
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface md:flex">
        <div className="flex h-16 items-center border-b border-line px-4"><Logo href="/admin" /></div>
        <Nav groups={groups} root="/admin" />
        <div className="mt-auto border-t border-line p-4 text-xs text-muted">Private owner area</div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
          <span className="rounded-full bg-[#14205c] px-3 py-1 text-xs font-bold text-white">Owner · Super Admin</span>
          <div className="ml-auto flex gap-1"><ThemeButton /><button type="button" className="btn btn-ghost" onClick={out}><LogOut size={16} /><span className="hidden sm:inline">Sign out</span></button></div>
        </header>
        <main className="mx-auto max-w-[1400px] p-4 pb-16 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
