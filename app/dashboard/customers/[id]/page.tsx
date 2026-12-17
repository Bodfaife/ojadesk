"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Bell, Pencil, Phone, UserX } from "lucide-react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { Customer } from "@/types";
import { Avatar, Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Textarea } from "@/components/ui";
import { CustomerForm } from "@/components/customers/CustomerForm";

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { customers, updateCustomer, toast } = useStore();
  const [edit, setEdit] = useState(false);
  const [note, setNote] = useState("");
  const c = customers.find((x) => x.id === id);
  if (!c) return <EmptyState icon={UserX} title="Customer not found" text="They may have been removed." action={<Button href="/dashboard/customers">Back to customers</Button>} />;
  const patch = (p: Partial<Customer>) => updateCustomer(id, p).catch(e => toast(e instanceof Error ? e.message : "Could not update customer"));
  return (
    <>
      <PageHeader title={c.name} text={`From ${c.source}. Last interaction ${c.last}.`}>
        <Button variant="secondary" onClick={() => setEdit(true)}><Pencil size={16} />Edit</Button>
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
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit customer"><CustomerForm customer={c} done={() => setEdit(false)} /></Modal>
    </>
  );
}
