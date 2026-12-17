import { Suspense } from "react";
import { PaymentReturn } from "@/components/billing/PaymentReturn";
export default function VerifyPaymentPage() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted">Checking payment…</p>}><PaymentReturn /></Suspense>;
}
