"use client";
import { useState } from "react";
import Link from "next/link";
import { ImagePlus, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { PLANS } from "@/lib/utils";
import { Button, EmptyState, PageHeader, Tabs } from "@/components/ui";
import { Poster } from "@/components/graphics-studio/Poster";
import { graphicTemplates } from "@/components/graphics-studio/templates";

export default function Studio() {
  const { account, designs } = useStore();
  const [tab, setTab] = useState<"recent" | "saved" | "downloaded">("recent");
  const [cat, setCat] = useState("all");
  const credits = PLANS.find((p) => p.id === account.plan)!.credits;
  const used = designs.filter((d) => d.downloaded).length + 7;
  const mine = designs.filter((d) => (tab === "recent" ? true : tab === "saved" ? d.saved : d.downloaded));
  return (
    <>
      <PageHeader title="Graphics Studio" text="Promotional graphics for your status, feed and flyers."><Button href="/dashboard/graphics/editor?t=sale"><Plus size={16} />Create new graphic</Button></PageHeader>
      <div className="card mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
        <div><p className="text-sm text-muted">Design credits left this month</p><p className="font-display text-3xl font-extrabold">{Math.max(credits - used, 0)} <span className="text-base font-medium text-muted">of {credits}</span></p></div>
        <div className="min-w-48 flex-1"><div className="h-2 rounded-full bg-subtle"><div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(0, 100 - (used / credits) * 100)}%` }} /></div><p className="mt-2 text-xs text-muted">One credit per downloaded design. Resets 1 January.</p></div>
      </div>
      <Tabs value={tab} onChange={setTab} items={[["recent", "Recent designs"], ["saved", "Saved templates"], ["downloaded", "Downloaded"]]} />
      <div className="mt-4">
        {mine.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{mine.slice(0, 8).map((d) => <Link key={d.id} href={`/dashboard/graphics/editor?d=${d.id}`} className="group"><Poster d={d} business={account.business} className="w-full rounded-xl shadow-sm transition-transform group-hover:-translate-y-1" /><p className="mt-2 truncate text-sm font-semibold">{d.name}</p></Link>)}</div>
          : <EmptyState icon={ImagePlus} title={tab === "saved" ? "No saved templates" : "Nothing here yet"} text={tab === "saved" ? "Save a design from the editor to reuse its layout and colours." : "Designs you download will be listed here."} action={<Button href="/dashboard/graphics/editor?t=sale">Create a graphic</Button>} />}
      </div>
      <h2 className="mb-3 mt-10">Start from a template</h2>
      <Tabs className="mb-4" value={cat} onChange={setCat} items={[["all", "All"], ...graphicTemplates.map((t) => [t.template, t.name] as [string, string])]} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {graphicTemplates.filter((t) => cat === "all" || t.template === cat).map((t) => <Link key={t.id} href={`/dashboard/graphics/editor?t=${t.template}`} className="group"><Poster d={t} business={account.business} className="w-full rounded-xl shadow-sm transition-transform group-hover:-translate-y-1" /><p className="mt-2 text-sm font-semibold">{t.name}</p></Link>)}
      </div>
    </>
  );
}
