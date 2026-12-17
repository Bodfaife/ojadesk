"use client";
import { useState } from "react";
import { subs } from "@/data/admin";
import { naira, PLANS } from "@/lib/utils";
import { Badge, PageHeader, Tabs } from "@/components/ui";

export default function Subscriptions() {
  const [tab, setTab] = useState<"plans" | "renewals" | "payments">("plans");
  const active = subs.filter((s) => s.status === "Active");
  return (
    <>
      <PageHeader title="Subscriptions" />
      <Tabs className="mb-4" value={tab} onChange={setTab} items={[["plans", "Plans"], ["renewals", "Renewals"], ["payments", "Payment records"]]} />
      {tab === "plans" && <div className="grid gap-4 md:grid-cols-2">{PLANS.map((p) => <div key={p.id} className="card p-5"><h2>{p.name}</h2><p className="mt-2 font-display text-3xl font-extrabold">{naira(p.price)}</p><p className="text-sm text-muted">{active.filter((s) => s.plan === p.id).length} active, {p.credits} design credits, {p.products} products</p></div>)}</div>}
      {tab !== "plans" && <div className="card overflow-hidden"><table className="table stack"><thead><tr><th>Business</th><th>{tab === "renewals" ? "Renews" : "Reference"}</th><th>Amount</th><th>Status</th></tr></thead><tbody>{active.map((s) => <tr key={s.id}><td><b className="font-semibold">{s.business}</b></td><td data-label={tab === "renewals" ? "Renews" : "Reference"}>{tab === "renewals" ? s.renews : `SAMPLE-00${s.id}`}</td><td data-label="Amount">{naira(s.plan === "growth" ? 5000 : 3000)}</td><td data-label="Status"><Badge tone={tab === "renewals" ? "info" : "neutral"}>{tab === "renewals" ? "Scheduled" : "Sample record"}</Badge></td></tr>)}</tbody></table></div>}
    </>
  );
}
