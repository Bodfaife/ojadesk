"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Button, Modal, PageHeader, Tabs } from "@/components/ui";
import { SitePreview } from "@/components/website-builder/SitePreview";
import { templates, type Template } from "@/components/website-builder/templates";

export default function Templates() {
  const { site, products, set, toast } = useStore();
  const router = useRouter();
  const [cat, setCat] = useState("All");
  const [view, setView] = useState<Template | null>(null);
  const as = (t: Template) => ({ ...site, template: t.id, accent: t.accent, font: t.font, layout: t.layout });
  const use = (t: Template) => { set("site", { ...as(t), status: "draft" }); toast(`${t.name} applied as a draft`); router.push("/dashboard/website/editor"); };
  return (
    <>
      <PageHeader title="Website templates" text="Choose a starting point for your kind of business." />
      <Tabs className="mb-5" value={cat} onChange={setCat} items={[["All", "All"], ...templates.map((t) => [t.category, t.category] as [string, string])]} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {templates.filter((t) => cat === "All" || t.category === cat).map((t) => (
          <article key={t.id} className="card group overflow-hidden">
            <button type="button" onClick={() => setView(t)} aria-label={`Preview ${t.name}`} className="block h-56 w-full overflow-hidden border-b border-line text-left"><div className="pointer-events-none w-[166%] origin-top-left scale-[.6] transition-transform duration-500 group-hover:-translate-y-6" inert><SitePreview site={{ ...as(t), heroTitle: t.title, heroText: t.text }} products={products.map((p, i) => ({ ...p, art: t.art[i % 3] }))} /></div></button>
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0"><h3 className="flex items-center gap-2">{t.name}{site.template === t.id && <Badge tone="info">In use</Badge>}</h3><p className="truncate text-sm text-muted">{t.category}</p></div>
              <div className="flex gap-1.5"><Button size="sm" variant="secondary" className="btn-icon" aria-label={`Preview ${t.name}`} onClick={() => setView(t)}><Eye size={15} /></Button><Button size="sm" onClick={() => use(t)}>Use</Button></div>
            </div>
          </article>
        ))}
      </div>
      <Modal open={!!view} onClose={() => setView(null)} title={`${view?.name} preview`}>
        {view && <><div className="max-h-[60dvh] overflow-y-auto rounded-lg border border-line"><SitePreview site={{ ...as(view), heroTitle: view.title, heroText: view.text }} products={products} /></div><Button className="mt-4 w-full" onClick={() => use(view)}>Use this template</Button></>}
      </Modal>
    </>
  );
}
