"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, CreditCard, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { naira, PLANS } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui";

type RenewalMode = "manual" | "auto";
type BillingRecord = { status: string; plan?: string; renewal_mode: RenewalMode; current_period_end: string | null; paystack_subscription_code?: string | null };

export function PlanPanel() {
  const { products, customers, toast } = useStore();
  const plan = PLANS[0];
  const [renewalMode, setRenewalMode] = useState<RenewalMode>("manual");
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState<BillingRecord | null>(null);
  const [history, setHistory] = useState<{ reference: string; status: string; amount_kobo: number; created_at: string }[]>([]);
  const [billingError, setBillingError] = useState("");

  const loadBilling = useCallback(async () => {
    const [subRes, payRes] = await Promise.all([
      fetch("/api/data/billing_subscriptions?select=status,plan,renewal_mode,current_period_end,paystack_subscription_code&limit=1", { cache: "no-store" }),
      fetch("/api/data/billing_payments?select=reference,status,amount_kobo,created_at&order=created_at.desc&limit=5", { cache: "no-store" }),
    ]);
    if (subRes.ok) {
      const rows = await subRes.json();
      setSubscription(rows[0] ?? null);
      if (rows[0]?.renewal_mode) setRenewalMode(rows[0].renewal_mode);
    }
    if (payRes.ok) setHistory(await payRes.json());
  }, []);

  useEffect(() => { loadBilling().catch(() => setBillingError("Could not load billing details.")); }, [loadBilling]);

  const startPayment = async () => {
    setLoading(true);
    setBillingError("");
    try {
      let idempotencyKey = sessionStorage.getItem("oja-checkout-idempotency");
      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();
        sessionStorage.setItem("oja-checkout-idempotency", idempotencyKey);
      }
      const response = await fetch("/api/billing", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "initialize", renewalMode, idempotencyKey }),
      });
      const result = await response.json();
      if (!response.ok || !result.authorization_url) {
        if (response.status !== 429 && !String(result.error ?? "").includes("already being processed")) {
          sessionStorage.removeItem("oja-checkout-idempotency");
        }
        throw new Error(result.error || "Could not start checkout.");
      }
      sessionStorage.removeItem("oja-checkout-idempotency");
      window.location.assign(result.authorization_url);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not start checkout.";
      setBillingError(message);
      toast(message);
      setLoading(false);
    }
  };

  const manageSubscription = async () => {
    try {
      const response = await fetch("/api/billing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "manage" }) });
      const result = await response.json();
      if (!response.ok || !result.link) throw new Error(result.error || "Could not open subscription management.");
      window.location.assign(result.link);
    } catch (error) { toast(error instanceof Error ? error.message : "Could not manage subscription."); }
  };

  const hasActiveSubscription = subscription?.status === "active" && (!subscription.current_period_end || new Date(subscription.current_period_end).getTime() > Date.now());

  const usage: [string, number, number][] = [
    ["Products and services", products.length, plan.products],
    ["Customers saved", customers.length, 200],
  ];

  const premiumFeatures = [
    "Everything included in the Starter plan",
    "Higher product and service catalogue capacity",
    "More monthly Graphics Studio design credits",
    "Connect your own custom domain",
    "Inventory and stock-level tracking",
    "Advanced sales and business performance insights",
    "Priority customer support",
  ];

  return <div className="grid gap-4">
    <Card title="Your subscription" action={<Badge tone="info">Launch plan</Badge>}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="font-display text-3xl font-extrabold">{plan.name}</p><p className="mt-1 text-muted">{naira(plan.price)} per month</p></div>
        {subscription?.status === "active" ? <Badge tone="ok">Active</Badge> : <Badge tone="warn">Payment required</Badge>}
      </div>
      <p className="mt-4 text-sm text-muted">Your subscription includes your business website, product catalogue, customer records, Graphics Studio and basic business overview. Social inbox and connected social messaging will be introduced in a future version.</p>
      {subscription?.current_period_end && <p className="mt-3 text-sm">Paid through <strong>{new Date(subscription.current_period_end).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</strong>.</p>}
    </Card>

    <Card title="Choose how you want to pay">
      <div className="grid gap-3">
        <label className="flex cursor-pointer gap-3 rounded-xl border border-subtle p-3">
          <input type="radio" name="renewal" checked={renewalMode === "manual"} onChange={() => setRenewalMode("manual")} className="mt-1 accent-current" />
          <span className="min-w-0 flex-1"><strong className="block text-sm">Manual monthly payment</strong><span className="mt-1 block text-xs text-muted">Pay ₦3,000 yourself each month. No automatic charge.</span></span>
        </label>
        <label className="flex cursor-pointer gap-3 rounded-xl border border-subtle p-3">
          <input type="radio" name="renewal" checked={renewalMode === "auto"} onChange={() => setRenewalMode("auto")} className="mt-1 accent-current" />
          <span className="min-w-0 flex-1"><strong className="block text-sm">Automatic monthly renewal</strong><span className="mt-1 block text-xs text-muted">Explicitly authorise Paystack to charge your saved payment method ₦3,000 every month. You can manage or cancel it through Paystack.</span></span>
        </label>
      </div>
      <p className="mt-3 text-xs text-muted">Auto-renewal is optional. Your card details are handled by Paystack; OjaDesk does not store them.</p>
      {billingError && <p role="alert" className="mt-3 text-sm text-danger">{billingError}</p>}
      <Button className="mt-4 w-full" onClick={startPayment} disabled={loading}>
        <CreditCard size={16} />{loading ? "Connecting to Paystack…" : "Continue to secure payment"}
      </Button>
      {hasActiveSubscription && <p className="mt-2 text-center text-xs text-muted">Your {subscription?.plan === "premium" ? "Premium" : "Starter"} subscription is already active. You cannot pay for the same plan again while it is active.</p>}
      {subscription?.renewal_mode === "auto" && subscription.status === "active" && subscription.paystack_subscription_code && <Button variant="secondary" className="mt-3 w-full" onClick={manageSubscription}>Manage or cancel automatic renewal</Button>}
    </Card>

    <Card title="Included with your plan"><ul className="grid gap-2 text-sm">{plan.features.map(f => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-primary" />{f}</li>)}</ul></Card>
    <Card title="OjaDesk Premium" action={<Badge tone="warn">Coming soon</Badge>}>
      <div className="flex items-center gap-2"><Sparkles size={18} className="text-primary" /><strong>More room to grow</strong></div>
      <p className="mt-2 text-sm text-muted">Premium is being prepared for businesses that need more control, capacity and insight. Here is what we are planning:</p>
      <ul className="mt-4 grid gap-2 text-sm">{premiumFeatures.map(f => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-primary" />{f}</li>)}</ul>
      <p className="mt-3 text-xs text-muted">Premium is not available for purchase yet. Final limits and availability will be announced before launch.</p>
    </Card>
    <Card title="Workspace usage"><ul className="grid gap-4">{usage.map(([label, value, max]) => <li key={label}><div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="text-muted">{value} / {max}</span></div><div className="h-2 rounded-full bg-subtle"><div className="h-2 rounded-full bg-primary" style={{ width: Math.min(100, value / max * 100) + "%" }} /></div></li>)}</ul></Card>
    {history.length > 0 && <Card title="Recent payments"><div className="grid gap-3">{history.map(item => <div key={item.reference} className="flex items-center justify-between gap-3 border-b border-subtle pb-2 text-sm last:border-0"><div><p className="font-medium">{naira(item.amount_kobo / 100)}</p><p className="text-xs text-muted">{new Date(item.created_at).toLocaleDateString("en-NG")}</p></div><Badge tone={item.status === "success" ? "ok" : item.status === "pending" ? "warn" : "bad"}>{item.status}</Badge></div>)}</div></Card>}
  </div>;
}
