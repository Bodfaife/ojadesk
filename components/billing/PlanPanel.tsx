"use client";
import { useEffect, useState } from "react";
import { Check, ReceiptText } from "lucide-react";
import { naira } from "@/lib/utils";
import { Badge, Card } from "@/components/ui";

type Payment = { reference: string; status: string; amount_kobo: number; created_at: string };

export function PlanPanel() {
  const [history, setHistory] = useState<Payment[]>([]);
  useEffect(() => {
    fetch("/api/data/billing_payments?select=reference,status,amount_kobo,created_at&order=created_at.desc&limit=5", { cache: "no-store" })
      .then(async response => { if (response.ok) setHistory(await response.json()); })
      .catch(() => undefined);
  }, []);

  const features = [
    "Business website on an OjaDesk subdomain",
    "Product and service catalogue",
    "Customer records and follow-up reminders",
    "Graphics Studio access",
    "WhatsApp button on your website",
    "Business overview and workspace tools",
  ];

  return <div className="grid gap-4">
    <Card title="OjaDesk Standard" action={<Badge tone="ok">Free</Badge>}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="font-display text-3xl font-extrabold">₦0</p><p className="mt-1 text-sm text-muted">No monthly subscription. No recurring plan payment.</p></div>
        <Badge tone="ok">Free to use</Badge>
      </div>
      <p className="mt-4 text-sm text-muted">Create your business workspace, manage your products and customers, and build your online presence without paying a monthly subscription.</p>
    </Card>

    <Card title="OjaDesk sales commission" action={<Badge tone="info">Flat rate</Badge>}>
      <div className="flex items-end gap-2"><p className="font-display text-4xl font-extrabold">12%</p><p className="pb-1 text-sm text-muted">per successful online sale</p></div>
      <p className="mt-2 text-sm text-muted">The same commission rate applies to every business category. The advertised 12% is inclusive of applicable VAT; it is not added again on top.</p>
      <p className="mt-3 text-sm text-muted">No commission is charged on failed or cancelled transactions. Payment processing and settlement details will be shown clearly when online checkout is enabled for your business.</p>
    </Card>

    <Card title="Included with Standard">
      <ul className="grid gap-2 text-sm">{features.map(feature => <li key={feature} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-primary" />{feature}</li>)}</ul>
    </Card>

    {history.length > 0 && <Card title="Previous subscription payments" action={<Badge tone="secondary">History</Badge>}>
      <p className="mb-3 text-xs text-muted">These records are retained for your reference. OjaDesk no longer charges a monthly subscription.</p>
      <div className="grid gap-3">{history.map(item => <div key={item.reference} className="flex items-center justify-between gap-3 border-b border-subtle pb-2 text-sm last:border-0"><div><p className="font-medium">{naira(item.amount_kobo / 100)}</p><p className="text-xs text-muted">{new Date(item.created_at).toLocaleDateString("en-NG")}</p></div><Badge tone={item.status === "success" ? "ok" : item.status === "pending" ? "warn" : "bad"}>{item.status}</Badge></div>)}</div>
    </Card>}
  </div>;
}
