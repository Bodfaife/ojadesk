"use client";
import { BarList } from "@/components/analytics/charts";
import { Card, PageHeader } from "@/components/ui";
import { naira } from "@/lib/utils";
import { subs } from "@/data/admin";

export default function Admin() {
  const active = subs.filter((s) => s.status === "Active");
  const starter = active.filter((s) => s.plan === "starter").length, growth = active.length - starter;
  const stats: [string, string][] = [["Registered users", String(subs.length)], ["Active subscribers", String(active.length)], ["Starter subscribers", String(starter)], ["Growth subscribers", String(growth)], ["Monthly recurring revenue", naira(starter * 3000 + growth * 5000)], ["Cancellations", String(subs.filter((s) => s.status === "Cancelled").length)], ["New in December", String(subs.filter((s) => s.joined.endsWith("Dec")).length)], ["Suspended", String(subs.filter((s) => s.status === "Suspended").length)]];
  return (
    <>
      <PageHeader title="Platform overview" text="Calculated from the sample accounts." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([l, v]) => <div key={l} className="card p-4"><p className="text-sm text-muted">{l}</p><p className="mt-1 font-display text-2xl font-extrabold">{v}</p></div>)}</div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="New registrations by month"><BarList rows={["Oct", "Nov", "Dec"].map((m) => [m, subs.filter((s) => s.joined.endsWith(m)).length])} /></Card>
        <Card title="Active accounts by plan"><BarList rows={[["Starter", starter], ["Growth", growth]]} /></Card>
      </div>
    </>
  );
}
