"use client";
import { useState } from "react";
import { CalendarDays, Copy, History, Lightbulb, Sparkles, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import { Badge, Button, Card, DemoNote, EmptyState, Input, PageHeader, Select, Tabs, Textarea } from "@/components/ui";

type Post = { id: string; text: string; date: string; channel: string; campaign?: string };
const ideas: [string, string][] = [["Payday weekend", "Bundle two fast sellers and announce it on the 25th."], ["Behind the counter", "Show how you pack an order before delivery."], ["Customer favourite", "Post your most asked-about item with its price."], ["Festive opening hours", "Tell customers when you close over Christmas and New Year."], ["Restock alert", "Announce items that are back and how many are left."]];
const write = (what: string, tone: string, name: string) => ({
  Friendly: [`Hello, neighbour! ${what} is waiting for you at ${name}. Send us a message and we'll sort you out.`, `Good news from ${name}: ${what}. Come see us or order on WhatsApp.`, `We picked this one with you in mind: ${what}. Message us to reserve yours.`],
  Professional: [`${name} is pleased to offer ${what}. Contact us today to place your order.`, `Now available: ${what}. Delivery can be arranged.`, `For quality you can rely on, consider ${what} from ${name}.`],
  Urgent: [`Don't wait: ${what}. Limited stock at ${name}. Order today.`, `Last call for ${what}. Send us a message before it's gone.`, `This week only at ${name}: ${what}.`],
  Playful: [`Your sign to treat yourself: ${what}. ${name} has you covered.`, `We could keep ${what} to ourselves, but that's bad for business. Come get it.`, `Plot twist: ${what}. You're welcome.`],
}[tone]!);

export default function Marketing() {
  const { account, toast } = useStore();
  const [tab, setTab] = useState<"captions" | "planner" | "ideas" | "history">("captions");
  const [what, setWhat] = useState("");
  const [tone, setTone] = useState("Friendly");
  const [out, setOut] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<Post[]>([{ id: "a", text: "Festive opening hours announcement", date: "2026-12-18", channel: "WhatsApp Status", campaign: "December sale" }, { id: "b", text: "Payday weekend: blender offer", date: "2026-12-24", channel: "Instagram", campaign: "December sale" }]);
  const [past, setPast] = useState<string[]>(["Our December sale is on. Up to 20% off kitchen items."]);
  const [p, setP] = useState({ text: "", date: "", channel: "Instagram", campaign: "" });
  const copy = (t: string) => { navigator.clipboard?.writeText(t).then(() => toast("Caption copied"), () => toast("Couldn't copy. Select the text instead.")); setPast((h) => h.includes(t) ? h : [t, ...h]); };
  const generate = (text = what) => {
    if (!text.trim()) return setError("Describe what you're promoting.");
    setError(""); setBusy(true);
    setTimeout(() => { setOut(write(text.trim().replace(/\.$/, ""), tone, account.business)); setBusy(false); }, 700);
  };
  return (
    <>
      <PageHeader title="Marketing" text="Plan promotions and write captions for them." />
      <Tabs className="mb-5" value={tab} onChange={setTab} items={[["captions", "Caption assistant"], ["planner", "Campaign planner"], ["ideas", "Content ideas"], ["history", "History"]]} />
      {tab === "captions" && <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <Card title="What are you promoting?">
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); generate(); }}>
            <Textarea label="Describe the offer" rows={4} value={what} onChange={setWhat} error={error} placeholder="20% off all pots until Sunday" />
            <Select label="Tone" value={tone} onChange={setTone} options={["Friendly", "Professional", "Urgent", "Playful"]} />
            <Button type="submit" loading={busy}><Sparkles size={16} />Write captions</Button>
            <DemoNote>Demonstration: captions come from built-in patterns. No AI service is connected yet.</DemoNote>
          </form>
        </Card>
        <div className="grid content-start gap-3">
          {out.length ? out.map((t, i) => <article key={t} className="card rise p-4" style={{ animationDelay: `${i * 70}ms` }}><Badge tone="info">Sample {i + 1}, {tone.toLowerCase()}</Badge><p className="mt-3 text-sm">{t}</p><div className="mt-3 flex gap-2"><Button size="sm" variant="secondary" onClick={() => copy(t)}><Copy size={14} />Copy</Button><Button size="sm" variant="ghost" onClick={() => { setP({ ...p, text: t }); setTab("planner"); }}><CalendarDays size={14} />Schedule</Button></div></article>)
            : <EmptyState icon={Sparkles} title="Captions appear here" text="Describe your offer, choose a tone and you'll get three options to copy." />}
        </div>
      </div>}
      {tab === "planner" && <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <Card title="Schedule a post">
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (!p.text.trim() || !p.date) return toast("Add the post text and a date"); setPosts((l) => [...l, { id: uid(), ...p }]); setP({ ...p, text: "", date: "" }); toast("Added to your plan"); }}>
            <Textarea label="Post" value={p.text} onChange={(v) => setP({ ...p, text: v })} />
            <Input label="Date" type="date" min="2026-12-13" value={p.date} onChange={(e) => setP({ ...p, date: e.target.value })} />
            <Select label="Channel" value={p.channel} onChange={(v) => setP({ ...p, channel: v })} options={["Instagram", "WhatsApp Status", "Facebook"]} />
            <Input label="Campaign (optional)" value={p.campaign} placeholder="December sale" onChange={(e) => setP({ ...p, campaign: e.target.value })} />
            <Button type="submit">Add to plan</Button>
            <DemoNote>This is a planner. Posts are not published automatically.</DemoNote>
          </form>
        </Card>
        <Card title="Coming up">
          {posts.length ? [...posts].sort((a, b) => a.date.localeCompare(b.date)).map((x) => <div key={x.id} className="flex items-start gap-3 border-b border-line py-3 last:border-0"><span className="grid w-12 shrink-0 place-items-center rounded-lg bg-primary-soft py-1 text-primary"><b className="font-display text-lg leading-none">{x.date.slice(8)}</b><span className="text-[11px]">{new Date(x.date).toLocaleDateString("en-GB", { month: "short" })}</span></span><div className="min-w-0 flex-1"><p className="text-sm">{x.text}</p><p className="text-xs text-muted">{x.channel}{x.campaign && `, ${x.campaign}`}</p></div><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Remove post" onClick={() => setPosts((l) => l.filter((y) => y.id !== x.id))}><Trash2 size={15} /></button></div>) : <p className="text-sm text-muted">Nothing planned yet.</p>}
        </Card>
      </div>}
      {tab === "ideas" && <div className="card divide-y divide-line">{ideas.map(([t, d]) => <div key={t} className="flex flex-wrap items-center gap-3 p-4"><Lightbulb size={18} className="text-primary" /><div className="min-w-48 flex-1"><h3>{t}</h3><p className="text-sm text-muted">{d}</p></div><Button size="sm" variant="secondary" onClick={() => { setWhat(d); setTab("captions"); }}>Write a caption</Button></div>)}</div>}
      {tab === "history" && (past.length ? <div className="card divide-y divide-line">{past.map((t) => <div key={t} className="flex items-center gap-3 p-4"><History size={16} className="shrink-0 text-muted" /><p className="flex-1 text-sm">{t}</p><Button size="sm" variant="ghost" aria-label="Copy" onClick={() => copy(t)}><Copy size={15} /></Button></div>)}</div> : <EmptyState icon={History} title="No history yet" text="Captions you copy are kept here." />)}
    </>
  );
}
