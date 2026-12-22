"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

type BillingAccess = "checking" | "active" | "required";

export function AuthGate({ children, mode = "business" }: { children: React.ReactNode; mode?: "business" | "onboarding" }) {
  const { authStatus, hasBusiness } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const isBillingRoute = pathname.startsWith("/dashboard/billing");
  const [billingAccess, setBillingAccess] = useState<BillingAccess>("checking");

  useEffect(() => {
    if (authStatus !== "authenticated" || !hasBusiness) {
      setBillingAccess("checking");
      return;
    }
    let cancelled = false;
    setBillingAccess("checking");
    fetch("/api/data/billing_subscriptions?select=status,current_period_end&limit=1", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not verify subscription.");
        const rows = await response.json();
        const sub = rows[0];
        const active = sub?.status === "active" && (!sub.current_period_end || new Date(sub.current_period_end).getTime() > Date.now());
        if (!cancelled) setBillingAccess(active ? "active" : "required");
      })
      .catch(() => { if (!cancelled) setBillingAccess("required"); });
    return () => { cancelled = true; };
  }, [authStatus, hasBusiness, pathname]);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.replace("/login");
    else if (authStatus === "authenticated" && mode === "business" && !hasBusiness) router.replace("/onboarding");
    else if (authStatus === "authenticated" && mode === "onboarding" && hasBusiness) router.replace("/dashboard/billing");
    else if (authStatus === "authenticated" && mode === "business" && billingAccess === "required" && !isBillingRoute) router.replace("/dashboard/billing");
  }, [authStatus, hasBusiness, mode, billingAccess, isBillingRoute, router]);

  if (authStatus !== "authenticated" || (mode === "business" && !hasBusiness) || (mode === "onboarding" && hasBusiness) || (mode === "business" && billingAccess === "checking" && !isBillingRoute)) {
    return <div className="grid min-h-dvh place-items-center bg-surface p-6 text-sm text-muted">Loading your OjaDesk workspace…</div>;
  }
  return <>{children}</>;
}
