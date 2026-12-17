"use client";
import { useState } from "react";
import { subs as seed, type Sub } from "@/data/admin";
import { useStore } from "@/lib/store";
import { naira } from "@/lib/utils";
import { Badge, Button, Modal, PageHeader, SearchBox, Select } from "@/components/ui";

const tone = { Active: "ok", Suspended: "bad", Cancelled: "neutral" } as const;
export default function AdminCustomers() {
  const { toast } = useStore();
  const [rows, setRows] = useState(seed);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [open, setOpen] = useState<string | null>(null);
  const list = rows.filter((r) => (r.business + r.owner + r.city).toLowerCase().includes(q.toLowerCase()) && (status === "All statuses" || r.status === status));
  const c = rows.find((r) => r.id === open);
  const flip = (s: Sub) => { const next = s.status === "Suspended" ? "Active" : "Suspended"; setRows((l) => l.map((r) => r.id === s.id ? { ...r, status: next } : r)); toast(`${s.business} ${next === "Active" ? "reactivated" : "suspended"} (demo)`); };
  return (
    <>
      <PageHeader title="Customers" />
      <div className="mb-4 flex flex-wrap gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search business, owner or city" /><Select className="!w-auto" value={status} onChange={setStatus} options={["All statuses", "Active", "Suspended", "Cancelled"]} /></div>
      <div className="card overflow-hidden"><table className="table stack"><thead><tr><th>Business</th><th>City</th><th>Plan</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {list.map((r) => <tr key={r.id}><td><b className="block font-semibold">{r.business}</b><span className="ml-2 text-xs text-muted sm:ml-0">{r.owner}</span></td><td data-label="City">{r.city}</td><td data-label="Plan" className="capitalize">{r.plan}</td><td data-label="Status"><Badge tone={tone[r.status]}>{r.status}</Badge></td><td data-label="Actions"><Button size="sm" variant="secondary" onClick={() => setOpen(r.id)}>View profile</Button></td></tr>)}
        {!list.length && <tr><td colSpan={5} className="text-muted">No accounts match.</td></tr>}
      </tbody></table></div>
      <Modal open={!!c} onClose={() => setOpen(null)} title={c?.business ?? ""}>
        {c && <><dl className="grid grid-cols-2 gap-3 text-sm">{[["Owner", c.owner], ["City", c.city], ["Plan", `${c.plan}, ${naira(c.plan === "growth" ? 5000 : 3000)}`], ["Status", c.status], ["Joined", c.joined], ["Renews", c.renews], ["Storage", `${c.storage} MB`]].map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold capitalize">{v}</dd></div>)}</dl>
          {c.status !== "Cancelled" && <Button className="mt-5 w-full" variant={c.status === "Suspended" ? "primary" : "danger"} onClick={() => flip(c)}>{c.status === "Suspended" ? "Reactivate account" : "Suspend account"}</Button>}</>}
      </Modal>
    </>
  );
}
