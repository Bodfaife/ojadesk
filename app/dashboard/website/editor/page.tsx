"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowLeft, Eye, Layers, Monitor, Palette, Rocket, SlidersHorizontal, Smartphone, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cx, naira, slug, uid } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import type { Site } from "@/types";
import { Badge, Button, FileButton, Input, Select, Switch, Tabs, Textarea } from "@/components/ui";
import { SitePreview, type SectionId } from "@/components/website-builder/SitePreview";

const sections: [SectionId, string][] = [["header", "Header and logo"], ["hero", "Top banner"], ["products", "Products"], ["services", "Services"], ["about", "About"], ["contact", "Contact and location"], ["footer", "Footer"]];

export default function Editor() {
  const { site, products, set, toast, saveProduct, publishSite } = useStore();
  const [selected, setSelected] = useState<SectionId>("hero");
  const [left, setLeft] = useState<"sections" | "design" | "pages">("sections");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [mobile, setMobile] = useState<"add" | "preview" | "edit">("preview");
  const [clean, setClean] = useState(false);
  const [newPage, setNewPage] = useState("");
  const [newItem, setNewItem] = useState({ name: "", price: "" });
  const put = (p: Partial<Site>) => set("site", (s) => ({ ...s, ...p, status: "draft", updated: "13 Dec 2026" }));
  const field = (k: "name" | "heroTitle" | "heroText" | "cta" | "phone" | "whatsapp" | "email" | "address" | "footer", label: string) => <Input label={label} value={site[k]} onChange={(e) => put({ [k]: e.target.value })} />;
  const pick = (s: SectionId) => { setSelected(s); setMobile("edit"); };
  const move = (i: number, by: number) => { const nav = [...site.nav]; [nav[i], nav[i + by]] = [nav[i + by], nav[i]]; put({ nav }); };
  const toggle = (k: keyof Site["sections"], label: string) => <Switch label={label} checked={site.sections[k]} onChange={(v) => put({ sections: { ...site.sections, [k]: v } })} />;
  const items = (kind: "product" | "service") => (
    <div className="grid gap-2">
      {products.filter((p) => p.kind === kind).map((p) => <div key={p.id} className="flex justify-between gap-2 rounded-lg bg-subtle px-3 py-2 text-sm"><span className="truncate">{p.name}</span><span className="text-muted">{naira(p.price)}</span></div>)}
      {kind === "product" && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
        <p className="font-semibold">Remember: OjaDesk charges 12% commission per successful sale.</p>
        <p className="mt-1">You receive 88% of the listed price before any applicable Paystack processing fees. Set your price to cover your costs and desired profit after this deduction.</p>
        <p className="mt-2 font-semibold">Pricing example</p>
        <p>If you want to receive ₦10,000 after OjaDesk commission, list the product at about ₦11,364 (before processing fees).</p>
      </div>}
      <form className="grid grid-cols-[1fr_6rem_auto] gap-2" onSubmit={async (e) => { e.preventDefault(); if (!newItem.name.trim() || !(+newItem.price > 0)) return toast("Add a name and a price first"); try { await saveProduct({ id: uid(), name: newItem.name.trim(), price: +newItem.price, kind, category: kind === "service" ? "Services" : "General", description: "", stock: "in", art: kind === "service" ? "tool" : "basket" }, true); setNewItem({ name: "", price: "" }); toast(`${kind === "service" ? "Service" : "Product"} added`); } catch (err) { toast(err instanceof Error ? err.message : "Could not save this item"); } }}>
        <input className="input" aria-label="Name" placeholder="Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
        <input className="input" aria-label="Price in naira" placeholder="₦" inputMode="numeric" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value.replace(/\D/g, "") })} />
        <button className="btn btn-secondary btn-icon" aria-label={`Add ${kind}`}><Plus size={16} /></button>
      </form>
      <Link href="/dashboard/products" className="text-sm font-semibold text-primary">Manage all with photos</Link>
    </div>
  );
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-2 py-2 sm:px-4">
        <Button href="/dashboard/website" variant="ghost" className="btn-icon"><ArrowLeft size={18} /><span className="sr-only">Back to My Website</span></Button>
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{site.name}</p><Badge tone={site.status === "published" ? "ok" : "warn"}>{site.status === "published" ? "Published" : "Draft saved"}</Badge></div>
        <div className="ml-auto hidden gap-1 rounded-lg bg-subtle p-1 md:flex">
          {([["desktop", Monitor], ["mobile", Smartphone]] as const).map(([d, I]) => <button type="button" key={d} aria-label={`${d} preview`} aria-pressed={device === d} onClick={() => setDevice(d)} className={cx("grid h-8 w-10 place-items-center rounded-md", device === d ? "bg-surface shadow-sm" : "text-muted")}><I size={16} /></button>)}
        </div>
        <Button variant="secondary" size="sm" className="ml-auto md:ml-2" onClick={() => { setClean(!clean); setMobile("preview"); }}><Eye size={15} />{clean ? "Edit" : "Preview"}</Button>
        <Button size="sm" disabled={site.status === "published"} onClick={async () => { try { await publishSite(site, true); toast("Your website is now published."); } catch (e) { toast(e instanceof Error ? e.message : "Could not publish website."); } }}><Rocket size={15} />Publish</Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className={cx("min-h-0 w-full shrink-0 overflow-y-auto border-r border-line bg-surface p-3 md:block md:w-60", mobile !== "add" && "hidden", clean && "md:!hidden")}>
          <Tabs value={left} onChange={setLeft} items={[["sections", "Sections"], ["design", "Design"], ["pages", "Pages"]]} className="mb-3 w-full [&>button]:flex-1" />
          {left === "sections" && <div className="grid gap-1">{sections.map(([id, l]) => <button type="button" key={id} onClick={() => pick(id)} className={cx("rounded-lg px-3 py-2.5 text-left text-sm font-medium", selected === id ? "bg-primary-soft text-primary" : "hover:bg-subtle")}>{l}</button>)}</div>}
          {left === "design" && <div className="grid gap-4">
            <div><p className="mb-2 text-sm font-medium">Colour</p><div className="flex flex-wrap gap-2">{["#1F6F54", "#1E3A8A", "#A63D1F", "#9D3C6B", "#7A4B25", "#C2410C", "#1C1917"].map((c) => <button type="button" key={c} aria-label={`Colour ${c}`} aria-pressed={site.accent === c} onClick={() => put({ accent: c })} className={cx("size-8 rounded-full border-2 border-surface", site.accent === c && "ring-2 ring-primary")} style={{ background: c }} />)}<input type="color" aria-label="Custom colour" value={site.accent} onChange={(e) => put({ accent: e.target.value })} className="size-8 rounded" /></div></div>
            <Select label="Typography" value={site.font} onChange={(v) => put({ font: v as Site["font"] })} options={[["modern", "Modern"], ["classic", "Classic serif"], ["friendly", "Friendly"]]} />
            <Button href="/dashboard/website/templates" variant="secondary">Change template</Button>
          </div>}
          {left === "pages" && <div>
            <p className="mb-2 text-sm text-muted">Navigation menu</p>
            {site.nav.map((n, i) => <div key={i} className="flex items-center gap-1 border-b border-line py-1"><span className="flex-1 truncate text-sm">{n}</span>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Move ${n} up`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Move ${n} down`} disabled={i === site.nav.length - 1} onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Remove ${n}`} onClick={() => put({ nav: site.nav.filter((_, j) => j !== i) })}><Trash2 size={14} /></button></div>)}
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newPage.trim() && site.nav.length < 6) { put({ nav: [...site.nav, newPage.trim()] }); setNewPage(""); } }}><input className="input" aria-label="New page name" placeholder="New page" value={newPage} onChange={(e) => setNewPage(e.target.value)} /><button className="btn btn-secondary">Add</button></form>
          </div>}
        </aside>
        <main className={cx("min-h-0 min-w-0 flex-1 overflow-auto bg-subtle p-3 md:block md:p-6", mobile !== "preview" && "hidden")}>
          <div className={cx("mx-auto overflow-hidden rounded-xl border border-line-2 shadow-lg transition-[max-width]", device === "mobile" ? "max-w-[375px]" : "max-w-4xl")}>
            <div className="truncate border-b border-black/10 bg-white px-4 py-2 text-xs text-gray-500">{BRAND.domain}/{slug(site.name)}</div>
            <SitePreview site={site} products={products} selected={clean ? undefined : selected} onSelect={clean ? undefined : pick} />
          </div>
        </main>
        <aside className={cx("min-h-0 w-full shrink-0 overflow-y-auto border-l border-line bg-surface p-4 md:block md:w-72", mobile !== "edit" && "hidden", clean && "md:!hidden")}>
          <h2 className="mb-4">{sections.find((s) => s[0] === selected)![1]}</h2>
          <div className="grid gap-4">
            {selected === "header" && <>{field("name", "Business name")}<FileButton label="Upload logo" onFile={(v) => put({ logo: v })} />{site.logo && <Button variant="ghost" onClick={() => put({ logo: undefined })}>Remove logo</Button>}</>}
            {selected === "hero" && <>{field("heroTitle", "Heading")}<Textarea label="Description" value={site.heroText} onChange={(v) => put({ heroText: v })} />{field("cta", "Button text")}<FileButton label="Upload banner image" onFile={(v) => put({ heroImage: v })} />{site.heroImage && <Button variant="ghost" onClick={() => put({ heroImage: undefined })}>Remove image</Button>}<Select label="Layout" value={site.layout} onChange={(v) => put({ layout: v as Site["layout"] })} options={[["split", "Text beside image"], ["centered", "Centred"]]} /></>}
            {selected === "products" && <>{toggle("products", "Show products")}<Select label="Products per row on desktop" value={String(site.columns)} onChange={(v) => put({ columns: Number(v) as 2 | 3 })} options={["2", "3"]} />{items("product")}</>}
            {selected === "services" && <>{toggle("services", "Show services")}{items("service")}</>}
            {selected === "about" && <>{toggle("about", "Show about section")}<Textarea label="About your business" rows={5} value={site.about} onChange={(v) => put({ about: v })} /></>}
            {selected === "contact" && <>{field("phone", "Phone")}{field("email", "Email")}{toggle("location", "Show location")}{field("address", "Address")}{toggle("whatsapp", "WhatsApp button")}{field("whatsapp", "WhatsApp number")}</>}
            {selected === "footer" && field("footer", "Footer text")}
          </div>
        </aside>
      </div>
      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-surface md:hidden" aria-label="Editor panels">
        {([["add", "Sections", Layers], ["preview", "Preview", Palette], ["edit", "Edit", SlidersHorizontal]] as const).map(([id, l, I]) => <button type="button" key={id} aria-pressed={mobile === id} onClick={() => { setMobile(id); if (id !== "preview") setClean(false); }} className={cx("grid justify-items-center gap-1 py-2.5 text-xs font-medium", mobile === id ? "text-primary" : "text-muted")}><I size={18} />{l}</button>)}
      </nav>
    </div>
  );
}
