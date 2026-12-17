"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { query } from "@/lib/utils";
import { Avatar, Button, EmptyState, Modal, PageHeader, SearchBox, Select } from "@/components/ui";
import { CustomerForm } from "@/components/customers/CustomerForm";

export default function Customers() {
  const { customers } = useStore();
  const [q, setQ] = useState("");
  const [source, setSource] = useState("All sources");
  const [due, setDue] = useState("all");
  const [add, setAdd] = useState(false);
  useEffect(() => { if (query().get("new")) setAdd(true); }, []);
  const list = customers.filter((c) => (c.name + c.phone + c.email).toLowerCase().includes(q.toLowerCase()) && (source === "All sources" || c.source === source) && (due === "all" || c.followUp));
  return (
    <>
      <PageHeader title="Customers" text={`${customers.length} people, ${customers.filter((c) => c.followUp).length} waiting for a follow-up`}><Button onClick={() => setAdd(true)}><Plus size={16} />Add customer</Button></PageHeader>
      <div className="mb-4 flex flex-wrap gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search name, phone or email" /><Select className="!w-auto" value={source} onChange={setSource} options={["All sources", "WhatsApp", "Instagram", "Facebook", "Website", "Walk-in", "Referral"]} /><Select className="!w-auto" value={due} onChange={setDue} options={[["all", "Everyone"], ["due", "With follow-up"]]} /></div>
      {list.length ? (
        <div className="card overflow-hidden"><table className="table stack"><thead><tr><th>Name</th><th>Phone</th><th>Source</th><th>Last interaction</th><th>Follow-up</th></tr></thead><tbody>
          {list.map((c) => <tr key={c.id}><td><Link href={`/dashboard/customers/${c.id}`} className="flex items-center gap-3"><Avatar name={c.name} /><span><b className="block font-semibold hover:text-primary">{c.name}</b><span className="text-xs text-muted">{c.email}</span></span></Link></td><td data-label="Phone" className="tabular-nums">{c.phone}</td><td data-label="Source">{c.source}</td><td data-label="Last interaction">{c.last}</td><td data-label="Follow-up">{c.followUp ? new Date(c.followUp).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : <span className="text-muted">None</span>}</td></tr>)}
        </tbody></table></div>
      ) : <EmptyState icon={Users} title={customers.length ? "No customers match" : "No customers yet"} text={customers.length ? "Change your search or filters." : "Add the people who buy from you so you can follow up."} action={<Button onClick={() => setAdd(true)}>Add customer</Button>} />}
      <Modal open={add} onClose={() => setAdd(false)} title="Add customer"><CustomerForm done={() => setAdd(false)} /></Modal>
    </>
  );
}
