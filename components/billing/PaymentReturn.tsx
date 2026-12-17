"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { Card, Button } from "@/components/ui";
import { readSession } from "@/lib/supabase";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function PaymentReturn() {
  const params = useSearchParams();
  const [status, setStatus] = useState<"checking" | "success" | "pending" | "error">("checking");
  const [message, setMessage] = useState("Confirming your payment securely with Paystack…");

  useEffect(() => {
    let active = true;
    const reference = params.get("reference") || params.get("trxref") || "";
    const run = async () => {
      if (!reference) {
        setStatus("error");
        setMessage("We couldn't find a payment reference. Check your billing history.");
        return;
      }
      const session = readSession();
      if (!session) {
        setStatus("error");
        setMessage("Your session has expired. Sign in again, then return to Billing to check your payment.");
        return;
      }
      try {
        const response = await fetch(SUPABASE_URL + "/functions/v1/paystack-billing", {
          method: "POST",
          headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
          body: JSON.stringify({ action: "verify", reference }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not verify your payment.");
        if (result.status === "success") {
          if (active) { setStatus("success"); setMessage("Your payment is confirmed. Your OjaDesk Starter subscription is active."); }
        } else if (["pending", "ongoing", "processing"].includes(result.status)) {
          if (active) { setStatus("pending"); setMessage("Paystack is still processing this payment. Your workspace will not be marked as paid until confirmation arrives."); }
        } else {
          if (active) { setStatus("error"); setMessage("We couldn't confirm this payment. No paid access has been activated. You can try again from Billing."); }
        }
      } catch (error) {
        if (active) { setStatus("error"); setMessage(error instanceof Error ? error.message : "Payment verification failed."); }
      }
    };
    run();
    return () => { active = false; };
  }, [params]);

  return <div className="mx-auto grid min-h-[55vh] max-w-xl place-items-center">
    <Card title="Payment confirmation" className="w-full text-center">
      {status === "checking" && <Loader2 className="mx-auto mb-4 animate-spin text-primary" size={36} />}
      {status === "success" && <CheckCircle2 className="mx-auto mb-4 text-ok" size={36} />}
      {(status === "pending" || status === "error") && <CircleAlert className="mx-auto mb-4 text-warn" size={36} />}
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-5 flex justify-center gap-2">
        <Button href="/dashboard/billing">Back to billing</Button>
        {status === "success" && <Button variant="secondary" href="/dashboard">Open dashboard</Button>}
      </div>
    </Card>
  </div>;
}
