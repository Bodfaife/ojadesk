"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Building2, CreditCard, Package, RefreshCw, ShoppingBag, Users, Wallet } from "lucide-react";
import { BarList } from "@/components/analytics/charts";
import { Button, PageHeader } from "@/components/ui";
import { adminRequest } from "@/lib/admin";

type Stats = {
  users: number;
  businesses: number;
  onboarded_businesses: number;
  new_businesses_30d: number;
  products: number;
  customers: number;
  active_subscriptions: number;
  past_due_subscriptions: number;
  cancelled_subscriptions: number;
  expired_subscriptions: number;
  mrr_ngn: number;
  successful_payments: number;
  pending_payments: number;
  failed_payments: number;
  lifetime_revenue_kobo: number;
  month_revenue_kobo: number;
  registration_trend: { month: string; users: number }[];
  recent_businesses: { name: string; email: string; city: string; created_at: string }[];
  recent_payments: { business: string | null; amount_kobo: number; status: string; paid_at: string | null; reference: string }[];
};

const money = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
const date = (value: string | null) => value ? new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—";

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: React.ElementType }) {
  return <div className="card p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><p className="text-sm text-muted">{label}</p><span className="rounded-xl bg-subtle p-2"><Icon size={17} /></span></div><p className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{value}</p><p className="mt-1 text-xs text-muted">{detail}</p></div>;
}

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const load = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const result = await adminRequest("dashboard");
      setStats(result.stats as Stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load platform statistics.");
    } finally { setBusy(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Platform overview" text="Live figures from OjaDesk's production database and verified billing records." />
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={busy}><RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Refresh</Button>
      </div>
      <div className="mb-4 rounded-xl border border-warn/30 bg-warn-soft p-3 text-sm text-warn">Paystack is currently in Test Mode. Payment totals shown here are test transactions, not live customer revenue.</div>\n      {error && <div className="card mb-4 border border-bad/30 p-4 text-sm" role="alert">{error}</div>}
      {busy && !stats ? <div className="card p-8 text-sm text-muted">Loading live platform data…</div> : stats && <>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric label="Registered users" value={stats.users.toLocaleString()} detail="All Supabase Auth accounts" icon={Users} />
          <Metric label="Businesses" value={stats.businesses.toLocaleString()} detail={`${stats.onboarded_businesses} completed onboarding`} icon={Building2} />
          <Metric label="Active subscriptions" value={stats.active_subscriptions.toLocaleString()} detail={`${stats.past_due_subscriptions} past due · ${stats.cancelled_subscriptions} cancelled`} icon={CreditCard} />
          <Metric label="Monthly recurring revenue" value={money(Number(stats.mrr_ngn || 0))} detail="Based on active ₦3,000 subscriptions" icon={Wallet} />
          <Metric label="Revenue this month" value={money(stats.month_revenue_kobo / 100)} detail="Successful test-mode records only" icon={Activity} />
          <Metric label="Lifetime revenue" value={money(stats.lifetime_revenue_kobo / 100)} detail={`${stats.successful_payments} successful test payments`} icon={Wallet} />
          <Metric label="Products listed" value={stats.products.toLocaleString()} detail="Across all businesses" icon={Package} />
          <Metric label="Business customers" value={stats.customers.toLocaleString()} detail="Customer records in workspaces" icon={ShoppingBag} />
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="card p-4 sm:p-5"><h2 className="mb-4 font-semibold">New user registrations</h2><BarList rows={(stats.registration_trend ?? []).map((r) => [r.month, r.users])} /></section>
          <section className="card p-4 sm:p-5"><h2 className="mb-4 font-semibold">Payment health</h2><div className="grid grid-cols-3 gap-2"><div className="rounded-xl bg-subtle p-3"><p className="text-xs text-muted">Successful</p><p className="mt-1 text-xl font-bold">{stats.successful_payments}</p></div><div className="rounded-xl bg-subtle p-3"><p className="text-xs text-muted">Pending</p><p className="mt-1 text-xl font-bold">{stats.pending_payments}</p></div><div className="rounded-xl bg-subtle p-3"><p className="text-xs text-muted">Failed</p><p className="mt-1 text-xl font-bold">{stats.failed_payments}</p></div></div><p className="mt-4 text-sm text-muted">{stats.new_businesses_30d} new businesses in the last 30 days. {stats.expired_subscriptions} expired subscriptions.</p></section>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="card overflow-hidden"><div className="border-b border-line p-4"><h2 className="font-semibold">Recently created businesses</h2></div><div className="overflow-x-auto"><table className="table stack"><thead><tr><th>Business</th><th>Location</th><th>Joined</th></tr></thead><tbody>{stats.recent_businesses?.length ? stats.recent_businesses.map((b, i) => <tr key={b.name + i}><td><b>{b.name}</b><span className="block text-xs text-muted">{b.email || "No email listed"}</span></td><td data-label="Location">{b.city || "—"}</td><td data-label="Joined">{date(b.created_at)}</td></tr>) : <tr><td colSpan={3} className="text-muted">No businesses registered yet.</td></tr>}</tbody></table></div></section>
          <section className="card overflow-hidden"><div className="border-b border-line p-4"><h2 className="font-semibold">Recent payment activity</h2></div><div className="overflow-x-auto"><table className="table stack"><thead><tr><th>Business</th><th>Amount</th><th>Status</th></tr></thead><tbody>{stats.recent_payments?.length ? stats.recent_payments.map((p) => <tr key={p.reference}><td><b>{p.business || "Unknown business"}</b><span className="block text-xs text-muted">{p.reference}</span></td><td data-label="Amount">{money(p.amount_kobo / 100)}</td><td data-label="Status"><span className="capitalize">{p.status}</span><span className="block text-xs text-muted">{date(p.paid_at)}</span></td></tr>) : <tr><td colSpan={3} className="text-muted">No payment records yet.</td></tr>}</tbody></table></div></section>
        </div>
        <p className="mt-5 text-xs text-muted">Statistics are fetched on demand from Supabase. Paystack is in Test Mode, so payment totals and recurring revenue are test figures, not collected income.</p>
      </>}
    </>
  );
}
