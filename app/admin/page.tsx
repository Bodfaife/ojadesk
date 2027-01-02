"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Building2, CreditCard, Package, RefreshCw, ShoppingBag, Users, Wallet } from "lucide-react";
import { BarList } from "@/components/analytics/charts";
import { Button, Modal, PageHeader } from "@/components/ui";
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

type Detail = { title: string; description: string; rows: [string, string][]; note?: string };

const money = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
const date = (value: string | null) => value ? new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—";

function Metric({ label, value, detail, icon: Icon, onClick }: { label: string; value: string; detail: string; icon: React.ElementType; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`View details for ${label}`} className="card group w-full cursor-pointer p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:p-5">
      <div className="flex items-center justify-between gap-2"><p className="text-sm text-muted">{label}</p><span className="rounded-xl bg-subtle p-2 transition group-hover:bg-primary-soft group-hover:text-primary"><Icon size={17} /></span></div>
      <p className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted">{detail}</p>
      <p className="mt-3 text-[11px] font-semibold text-primary">View breakdown</p>
    </button>
  );
}

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [detail, setDetail] = useState<Detail | null>(null);
  const show = (next: Detail) => setDetail(next);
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

  const businessDetail = (b: Stats["recent_businesses"][number]) => show({
    title: b.name || "Business record",
    description: "Business registration details available in the live platform overview.",
    rows: [["Business name", b.name || "—"], ["Email", b.email || "Not provided"], ["City", b.city || "Not provided"], ["Registered", date(b.created_at)]],
    note: "This preview shows the fields currently returned by the admin dashboard. No business settings or owner credentials are exposed here.",
  });
  const paymentDetail = (p: Stats["recent_payments"][number]) => show({
    title: "Payment record",
    description: "Transaction information recorded by OjaDesk billing.",
    rows: [["Business", p.business || "Unknown business"], ["Amount", money(p.amount_kobo / 100)], ["Status", p.status], ["Payment date", date(p.paid_at)], ["Reference", p.reference]],
    note: "Payment status and amount are read from OjaDesk's verified billing records.",
  });

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Platform overview" text="Live figures from OjaDesk's production database and verified billing records." />
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={busy}><RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Refresh</Button>
      </div>
      {error && <div className="card mb-4 border border-bad/30 p-4 text-sm" role="alert">{error}</div>}
      {busy && !stats ? <div className="card p-8 text-sm text-muted">Loading live platform data…</div> : stats && <>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric label="Registered users" value={stats.users.toLocaleString()} detail="All Supabase Auth accounts" icon={Users} onClick={() => show({ title: "Registered users", description: "Total accounts in OjaDesk authentication.", rows: [["Total registered accounts", stats.users.toLocaleString()], ["Data source", "Supabase Auth"], ["Includes", "All registered accounts"]], note: "This is a platform-wide count, not a count of currently active sessions." })} />
          <Metric label="Businesses" value={stats.businesses.toLocaleString()} detail={`${stats.onboarded_businesses} completed onboarding`} icon={Building2} onClick={() => show({ title: "Business accounts", description: "Breakdown of business workspaces registered on OjaDesk.", rows: [["Total businesses", stats.businesses.toLocaleString()], ["Completed onboarding", stats.onboarded_businesses.toLocaleString()], ["Onboarding incomplete", Math.max(0, stats.businesses - stats.onboarded_businesses).toLocaleString()], ["New in the last 30 days", stats.new_businesses_30d.toLocaleString()]] })} />
          <Metric label="Active subscriptions" value={stats.active_subscriptions.toLocaleString()} detail={`${stats.past_due_subscriptions} past due · ${stats.cancelled_subscriptions} cancelled`} icon={CreditCard} onClick={() => show({ title: "Subscription status", description: "Current subscription counts by billing status.", rows: [["Active", stats.active_subscriptions.toLocaleString()], ["Past due", stats.past_due_subscriptions.toLocaleString()], ["Cancelled", stats.cancelled_subscriptions.toLocaleString()], ["Expired", stats.expired_subscriptions.toLocaleString()]] })} />
          <Metric label="Monthly recurring revenue" value={money(Number(stats.mrr_ngn || 0))} detail="Based on active ₦3,000 subscriptions" icon={Wallet} onClick={() => show({ title: "Monthly recurring revenue", description: "The current estimated recurring subscription revenue.", rows: [["Estimated MRR", money(Number(stats.mrr_ngn || 0))], ["Active subscriptions", stats.active_subscriptions.toLocaleString()], ["Rate used", "₦3,000 per active subscription"]], note: "This is a subscription-based estimate, not a payout or cash balance." })} />
          <Metric label="Revenue this month" value={money(stats.month_revenue_kobo / 100)} detail="Verified successful payments" icon={Activity} onClick={() => show({ title: "Revenue this month", description: "Successful billing payments received during the current calendar month.", rows: [["Revenue", money(stats.month_revenue_kobo / 100)], ["Successful payments (all time)", stats.successful_payments.toLocaleString()], ["Period", "Current calendar month"], ["Source", "Verified OjaDesk billing payments"]] })} />
          <Metric label="Lifetime revenue" value={money(stats.lifetime_revenue_kobo / 100)} detail={`${stats.successful_payments} successful payments`} icon={Wallet} onClick={() => show({ title: "Lifetime revenue", description: "Total value of successful OjaDesk billing payments recorded to date.", rows: [["Lifetime revenue", money(stats.lifetime_revenue_kobo / 100)], ["Successful payments", stats.successful_payments.toLocaleString()], ["Pending payments", stats.pending_payments.toLocaleString()], ["Failed payments", stats.failed_payments.toLocaleString()]], note: "Pending and failed transactions are excluded from revenue totals." })} />
          <Metric label="Products listed" value={stats.products.toLocaleString()} detail="Across all businesses" icon={Package} onClick={() => show({ title: "Products listed", description: "Catalogue items stored across OjaDesk business workspaces.", rows: [["Total products and services", stats.products.toLocaleString()], ["Scope", "All businesses"], ["Data source", "Products catalogue"]] })} />
          <Metric label="Business customers" value={stats.customers.toLocaleString()} detail="Customer records in workspaces" icon={ShoppingBag} onClick={() => show({ title: "Business customers", description: "Customer records created by businesses inside their workspaces.", rows: [["Total customer records", stats.customers.toLocaleString()], ["Scope", "All business workspaces"], ["Data source", "Customers records"]] })} />
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="card p-4 sm:p-5"><h2 className="mb-1 font-semibold">New user registrations</h2><p className="mb-4 text-xs text-muted">Select a month to inspect its registration count.</p><BarList rows={(stats.registration_trend ?? []).map((r) => [r.month, r.users])} onSelect={(month, count) => show({ title: `Registrations · ${month}`, description: "New OjaDesk accounts created during this month.", rows: [["Month", month], ["New accounts", count.toLocaleString()], ["Data source", "Supabase Auth user creation dates"]] })} /></section>
          <section className="card p-4 sm:p-5"><h2 className="mb-1 font-semibold">Payment health</h2><p className="mb-4 text-xs text-muted">Select a status to inspect its count.</p><div className="grid grid-cols-3 gap-2">
            {([{ label: "Successful", count: stats.successful_payments, note: "Completed billing transactions." }, { label: "Pending", count: stats.pending_payments, note: "Transactions awaiting confirmation." }, { label: "Failed", count: stats.failed_payments, note: "Transactions recorded as failed." }] as const).map((item) => <button key={item.label} type="button" onClick={() => show({ title: `${item.label} payments`, description: item.note, rows: [["Status", item.label], ["Recorded transactions", item.count.toLocaleString()], ["Data source", "OjaDesk billing payments"]] })} className="rounded-xl bg-subtle p-3 text-left transition hover:bg-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><p className="text-xs text-muted">{item.label}</p><p className="mt-1 text-xl font-bold">{item.count.toLocaleString()}</p><p className="mt-2 text-[10px] font-semibold text-primary">View details</p></button>)}
          </div><p className="mt-4 text-sm text-muted">{stats.new_businesses_30d} new businesses in the last 30 days. {stats.expired_subscriptions} expired subscriptions.</p></section>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="card overflow-hidden"><div className="border-b border-line p-4"><h2 className="font-semibold">Recently created businesses</h2><p className="mt-1 text-xs text-muted">Select a record to inspect its details.</p></div><div className="overflow-x-auto"><table className="table stack"><thead><tr><th>Business</th><th>Location</th><th>Joined</th></tr></thead><tbody>{stats.recent_businesses?.length ? stats.recent_businesses.map((b, i) => <tr key={b.name + i} role="button" tabIndex={0} aria-label={`View ${b.name} business details`} onClick={() => businessDetail(b)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); businessDetail(b); } }} className="cursor-pointer transition hover:bg-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><td><b>{b.name}</b><span className="block text-xs text-muted">{b.email || "No email listed"}</span></td><td data-label="Location">{b.city || "—"}</td><td data-label="Joined">{date(b.created_at)}</td></tr>) : <tr><td colSpan={3} className="text-muted">No businesses registered yet.</td></tr>}</tbody></table></div></section>
          <section className="card overflow-hidden"><div className="border-b border-line p-4"><h2 className="font-semibold">Recent payment activity</h2><p className="mt-1 text-xs text-muted">Select a transaction to inspect its details.</p></div><div className="overflow-x-auto"><table className="table stack"><thead><tr><th>Business</th><th>Amount</th><th>Status</th></tr></thead><tbody>{stats.recent_payments?.length ? stats.recent_payments.map((p) => <tr key={p.reference} role="button" tabIndex={0} aria-label={`View payment ${p.reference}`} onClick={() => paymentDetail(p)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); paymentDetail(p); } }} className="cursor-pointer transition hover:bg-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><td><b>{p.business || "Unknown business"}</b><span className="block text-xs text-muted">{p.reference}</span></td><td data-label="Amount">{money(p.amount_kobo / 100)}</td><td data-label="Status"><span className="capitalize">{p.status}</span><span className="block text-xs text-muted">{date(p.paid_at)}</span></td></tr>) : <tr><td colSpan={3} className="text-muted">No payment records yet.</td></tr>}</tbody></table></div></section>
        </div>
        <p className="mt-5 text-xs text-muted">Statistics are fetched on demand from Supabase. Payment totals reflect successful transactions recorded and verified by OjaDesk.</p>
      </>}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.title ?? "Details"}>
        {detail && <div className="grid gap-4"><p className="text-sm text-muted">{detail.description}</p><dl className="grid gap-3 sm:grid-cols-2">{detail.rows.map(([label, value]) => <div key={label} className="rounded-xl bg-subtle p-3"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 break-words text-sm font-semibold">{value}</dd></div>)}</dl>{detail.note && <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">{detail.note}</p>}</div>}
      </Modal>
    </>
  );
}
