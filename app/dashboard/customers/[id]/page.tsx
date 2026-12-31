"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Bell, Phone, UserX, ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
import { db } from "@/lib/supabase";
import { uid } from "@/lib/utils";
import type { Customer } from "@/types";
import { Avatar, Badge, Button, Card, EmptyState, Input, PageHeader, Textarea } from "@/components/ui";

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { customers, updateCustomer, toast, businessId } = useStore();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [purchasesLoading, setPurchasesLoading] = useState(true);
  const [note, setNote] = useState("");
  const c = customers.find((x) => x.id === id);
  const patch = (p: Partial<Customer>) => updateCustomer(id, p).catch(e => toast(e instanceof Error ? e.message : "Could not update customer"));
  useEffect(() => {
    let active = true;
    if (!businessId || !c) return;
    setPurchasesLoading(true);
    const filter = c.email ? `customer_email=eq.${encodeURIComponent(c.email)}` : `customer_phone=eq.${encodeURIComponent(c.phone)}`;
    db<any[]>("orders", "GET", undefined, `business_id=eq.${businessId}&${filter}&select=id,reference,subtotal_kobo,payment_status,paid_at,created_at,order_items(product_name,quantity,unit_price_kobo,line_total_kobo)&order=created_at.desc`)
      .then(rows => { if (active) setPurchases(rows); })
      .catch(() => { if (active) setPurchases([]); })
      .finally(() => { if (active) setPurchasesLoading(false); });
    return () => { active = false; };
  }, [businessId, c?.id, c?.email, c?.phone]);
  if (!c) return <EmptyState icon={UserX} title="Customer not found" text="They may have been removed." action={<Button href="/dashboard/customers">Back to customers</Button>} />;
  return (
    <>
      <PageHeader title={c.name} text={`From ${c.source}. Last interaction ${c.last}.`}>
        <a className="btn btn-primary" href={`tel:${c.phone}`}><Phone size={16} />Call</a>
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
        <div className="grid content-start gap-4">
          <Card><div className="flex items-center gap-4"><Avatar name={c.name} size={56} /><div className="min-w-0 text-sm"><p className="font-semibold">{c.phone}</p><p className="break-all text-muted">{c.email || "No email"}</p></div></div></Card>
          <Card title="Follow-up reminder" action={c.followUp && <Badge tone="warn"><Bell size={12} />Set</Badge>}>
            <Input label="Remind me on" type="date" value={c.followUp ?? ""} min={new Date().toISOString().slice(0,10)} onChange={(e) => { patch({ followUp: e.target.value || undefined }); if (e.target.value) toast("Reminder saved"); }} />
            {c.followUp && <Button variant="secondary" size="sm" className="mt-3" onClick={() => { patch({ followUp: undefined }); toast("Follow-up marked done"); }}>Mark as done</Button>}
          </Card>
        </div>
        <div className="grid content-start gap-4">
          <Card title="Purchase history" action={<ShoppingBag size={16} className="text-muted"/>}>
            {purchasesLoading ? <p className="text-sm text-muted">Loading purchases…</p> : purchases.length ? purchases.map((order) => <div key={order.id} className="border-b border-line py-3 last:border-0"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{order.reference}</p><Badge tone={order.payment_status === "success" ? "ok" : order.payment_status === "pending" ? "warn" : "neutral"}>{order.payment_status}</Badge></div><p className="mt-1 text-xs text-muted">{new Date(order.paid_at || order.created_at).toLocaleString("en-NG", {dateStyle:"medium",timeStyle:"short"})}</p><div className="mt-2 space-y-1">{(order.order_items || []).map((item:any,i:number) => <p key={`${order.id}-${i}`} className="text-xs">{item.quantity} × {item.product_name} · ₦{(Number(item.line_total_kobo || item.unit_price_kobo * item.quantity)/100).toLocaleString("en-NG")}</p>)}</div><p className="mt-2 text-sm font-bold">Total: ₦{(Number(order.subtotal_kobo)/100).toLocaleString("en-NG")}</p></div>) : <p className="text-sm text-muted">No website purchases recorded for this customer yet.</p>}
          </Card>
          <Card title="Enquiry history">
            {c.enquiries.length ? c.enquiries.map((e) => <div key={e.id} className="flex items-start justify-between gap-3 border-b border-line py-3 last:border-0"><div><p className="text-sm">{e.text}</p><p className="text-xs text-muted">{e.date}</p></div><button type="button" title="Change status" onClick={() => patch({ enquiries: c.enquiries.map((x) => x.id === e.id ? { ...x, status: ({ Open: "Replied", Replied: "Closed", Closed: "Open" } as const)[x.status] } : x) })}><Badge tone={e.status === "Open" ? "info" : e.status === "Replied" ? "ok" : "neutral"}>{e.status}</Badge></button></div>) : <p className="text-sm text-muted">No enquiries recorded yet.</p>}
          </Card>
          <Card title="Notes">
            <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; patch({ notes: [{ id: uid(), text: note.trim(), date: "13 Dec" }, ...c.notes] }); setNote(""); toast("Note added"); }}>
              <Textarea label="New note" value={note} onChange={setNote} placeholder="What should you remember about them?" /><Button type="submit" size="sm" className="justify-self-start" disabled={!note.trim()}>Add note</Button>
            </form>
            {c.notes.map((n) => <div key={n.id} className="mt-3 rounded-lg bg-subtle p-3"><p className="text-sm">{n.text}</p><p className="mt-1 text-xs text-muted">{n.date}</p></div>)}
          </Card>
        </div>
      </div>
    </>
  );
}
