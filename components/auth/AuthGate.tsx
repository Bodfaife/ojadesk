"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export function AuthGate({ children, mode = "business" }: { children: React.ReactNode; mode?: "business" | "onboarding" }) {
  const { authStatus, hasBusiness } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (authStatus === "unauthenticated") router.replace("/login");
    else if (authStatus === "authenticated" && mode === "business" && !hasBusiness) router.replace("/onboarding");
    else if (authStatus === "authenticated" && mode === "onboarding" && hasBusiness) router.replace("/dashboard");
  }, [authStatus, hasBusiness, mode, pathname, router]);

  if (authStatus !== "authenticated" || (mode === "business" && !hasBusiness) || (mode === "onboarding" && hasBusiness)) {
    return <div className="grid min-h-dvh place-items-center bg-surface p-6 text-sm text-muted">Loading your OjaDesk workspace…</div>;
  }
  return <>{children}</>;
}
