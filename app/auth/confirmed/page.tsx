"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { AuthFrame } from "@/components/auth/Auth";
import { Button } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function ConfirmedPage() {
  const router = useRouter();
  const { refreshAuth } = useStore();
  const [status, setStatus] = useState<"checking" | "success" | "error">("checking");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function finishConfirmation() {
      try {
        const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const access_token = params.get("access_token");
        const refresh_token = params.get("refresh_token");
        const expires_in = params.get("expires_in");

        // Supabase's signup confirmation redirect returns the verified session
        // in the URL fragment. Store it in OjaDesk's httpOnly session cookies.
        if (access_token && refresh_token) {
          const response = await fetch("/api/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "set-session",
              access_token,
              refresh_token,
              expires_in: Number(expires_in || 3600),
            }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "We couldn't finish signing you in.");
          await refreshAuth();
        }

        if (active) setStatus("success");
      } catch (error) {
        if (active) {
          setMessage(error instanceof Error ? error.message : "We couldn't verify this link.");
          setStatus("error");
        }
      }
    }

    finishConfirmation();
    return () => { active = false; };
  }, [refreshAuth]);

  return (
    <AuthFrame
      title={status === "success" ? "Account confirmed successfully" : status === "error" ? "Confirmation couldn't be completed" : "Confirming your account"}
      text={status === "success" ? "Your email address has been verified and your OjaDesk account is ready." : "Please wait while we complete your email confirmation."}
    >
      <div className="grid justify-items-center gap-4 rounded-2xl border border-line p-6 text-center">
        {status === "checking" && <Loader2 className="size-10 animate-spin text-primary" />}
        {status === "success" && <div className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></div>}
        {status === "error" && <AlertCircle className="size-10 text-bad" />}
        <div>
          <h2 className="font-semibold">{status === "success" ? "Email verified!" : status === "error" ? "Link issue" : "Verifying email…"}</h2>
          <p className="mt-2 text-sm text-muted">
            {status === "success"
              ? "You can now return to the phone where you started creating your account and continue with onboarding."
              : status === "error"
                ? message
                : "This should only take a moment."}
          </p>
        </div>
        {status === "success" && <Button onClick={() => router.replace("/")}>Return to OjaDesk</Button>}
        {status === "error" && <Button onClick={() => router.replace("/login")}>Go to log in</Button>}
      </div>
    </AuthFrame>
  );
}
