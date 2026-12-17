"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { subs } from "@/data/admin";
import { useStore } from "@/lib/store";
import { PLANS, uid } from "@/lib/utils";
import { templates } from "@/components/website-builder/templates";
import { graphicTemplates } from "@/components/graphics-studio/templates";
import { BarList } from "@/components/analytics/charts";
import { Button, Card, Input, PageHeader, Switch, Tabs, Textarea } from "@/components/ui";

export default function Platform() {
  const { toast } = useStore();
  const [tab, setTab] = useState<"web" | "graphics" | "announce" | "limits" | "storage">("web");
  const [off, setOff] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [posts, setPosts] = useState([{ id: "a", text: "Payments are coming soon. No action needed." }]);
  const [limits, setLimits] = useState(PLANS.map((p) => ({ name: p.name, products: String(p.products), credits: String(p.credits) })));
  const toggles = (list: { id: string; name: string; category?: string }[], prefix: string) => <div className="max-w-xl divide-y divide-line">{list.map((t) => { const k = prefix + t.id; return <Switch key={k} label={t.name} hint={t.category} checked={!off.includes(k)} onChange={(v) => { setOff(v ? off.filter((x) => x !== k) : [...off, k]); toast(`${t.name} ${v ? "shown" : "hidden"} (demo)`); }} />; })}</div>;
  return (
    <>
      <PageHeader title="Platform management" />
      <Tabs className="mb-4" value={tab} onChange={setTab} items={[["web", "Website templates"], ["graphics", "Graphics templates"], ["announce", "Announcements"], ["limits", "Feature limits"], ["storage", "Storage"]]} />
      <Card>
        {tab === "web" && toggles(templates, "w-")}
        {tab === "graphics" && toggles(graphicTemplates, "g-")}
        {tab === "announce" && <div className="grid max-w-xl gap-3"><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; setPosts([{ id: uid(), text: msg.trim() }, ...posts]); setMsg(""); toast("Announcement added (demo)"); }}><Textarea label="New announcement" value={msg} onChange={setMsg} /><Button type="submit" className="justify-self-start" disabled={!msg.trim()}>Publish announcement</Button></form>{posts.map((p) => <div key={p.id} className="flex items-center gap-3 rounded-lg bg-subtle p-3 text-sm"><span className="flex-1">{p.text}</span><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Delete announcement" onClick={() => setPosts(posts.filter((x) => x.id !== p.id))}><Trash2 size={15} /></button></div>)}</div>}
        {tab === "limits" && <form className="grid max-w-xl gap-4" onSubmit={(e) => { e.preventDefault(); toast("Limits saved (demo)"); }}>{limits.map((l, i) => <fieldset key={l.name} className="grid grid-cols-2 gap-3"><legend className="mb-2 font-semibold">{l.name}</legend>{(["products", "credits"] as const).map((k) => <Input key={k} label={k === "products" ? "Products" : "Design credits"} inputMode="numeric" value={l[k]} onChange={(e) => setLimits(limits.map((x, j) => j === i ? { ...x, [k]: e.target.value.replace(/\D/g, "") } : x))} />)}</fieldset>)}<Button type="submit" className="justify-self-start">Save limits</Button></form>}
        {tab === "storage" && <><p className="mb-4 text-sm text-muted">{subs.reduce((a, s) => a + s.storage, 0).toLocaleString()} MB used across sample accounts</p><BarList rows={[...subs].sort((a, b) => b.storage - a.storage).map((s) => [s.business, s.storage])} format={(v) => `${v} MB`} /></>}
      </Card>
    </>
  );
}
