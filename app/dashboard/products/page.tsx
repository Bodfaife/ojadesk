"use client";
import { useEffect, useState } from "react";
import { LayoutGrid, List, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cx, naira, PLANS, uid, query } from "@/lib/utils";
import type { Product } from "@/types";
import { Badge, Button, EmptyState, FileButton, Input, Modal, PageHeader, SearchBox, Select, Textarea } from "@/components/ui";
import { artKeys, ProductArt } from "@/components/ui/art";
import { Info } from "lucide-react";

const stock = { in: ["ok", "In stock"], low: ["warn", "Low stock"], out: ["bad", "Out of stock"] } as const;
const blank = { name: "", description: "", price: "", discount: "", category: "", stock: "in", kind: "product", image: "" };

export default function Products() {
  const { products, account, saveProduct, deleteProduct, toast } = useStore();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All categories");
  const [avail, setAvail] = useState("all");
  const [editing, setEditing] = useState<string | null>(null); // "new" or product id
  const [removing, setRemoving] = useState<Product | null>(null);
  const [f, setF] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const limit = PLANS.find((p) => p.id === account.plan)!.products;
  const open = (p?: Product) => { setErrors({}); setF(p ? { name: p.name, description: p.description, price: String(p.price), discount: p.discount ? String(p.discount) : "", category: p.category, stock: p.stock, kind: p.kind, image: p.image ?? "" } : blank); setEditing(p?.id ?? "new"); };
  useEffect(() => { if (query().get("new")) open(); }, []);
  const up = (k: keyof typeof blank) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const list = products.filter((p) => (p.name + p.category).toLowerCase().includes(q.toLowerCase()) && (cat === "All categories" || p.category === cat) && (avail === "all" || p.stock === avail));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Enter a name.";
    if (!(+f.price > 0)) x.price = "Enter a price above ₦0.";
    if (f.discount && +f.discount >= +f.price) x.discount = "Must be lower than the price.";
    if (!f.category.trim()) x.category = "Enter a category.";
    if (editing === "new" && products.length >= limit) x.name = `Your plan allows ${limit} items.`;
    setErrors(x);
    if (Object.keys(x).length) return;
    const item: Product = { id: editing === "new" ? uid() : editing!, name: f.name.trim(), description: f.description, price: +f.price, discount: +f.discount || undefined, category: f.category.trim(), stock: f.stock as Product["stock"], kind: f.kind as Product["kind"], image: f.image || undefined, art: products.find((p) => p.id === editing)?.art ?? (f.kind === "service" ? "tool" : artKeys[products.length % 6]) };
    try { await saveProduct(item, editing === "new"); toast(editing === "new" ? "Product added" : "Changes saved"); setEditing(null); }
    catch (e) { setErrors({ name: e instanceof Error ? e.message : "Could not save this item." }); }
  }
  const actions = (p: Product) => (<span className="flex justify-end gap-1"><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Edit ${p.name}`} onClick={() => open(p)}><Pencil size={15} /></button><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)}><Trash2 size={15} /></button></span>);
  const price = (p: Product) => <span><b>{naira(p.discount || p.price)}</b>{!!p.discount && <s className="ml-1.5 text-xs text-muted">{naira(p.price)}</s>}</span>;
  const state = (p: Product) => p.kind === "service" ? <Badge tone="info">Service</Badge> : <Badge tone={stock[p.stock][0]}>{stock[p.stock][1]}</Badge>;
  return (
    <>
      <PageHeader title="Products & Services" text={`${products.length} of ${limit} items on your plan`}><Button onClick={() => open()}><Plus size={16} />Add product</Button></PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Search products" />
        <Select className="!w-auto" value={cat} onChange={setCat} options={["All categories", ...new Set(products.map((p) => p.category))]} />
        <Select className="!w-auto" value={avail} onChange={setAvail} options={[["all", "Any availability"], ["in", "In stock"], ["low", "Low stock"], ["out", "Out of stock"]]} />
        <div className="ml-auto flex gap-1 rounded-lg bg-subtle p-1">{([["grid", LayoutGrid], ["list", List]] as const).map(([v, I]) => <button type="button" key={v} aria-label={`${v} view`} aria-pressed={view === v} onClick={() => setView(v)} className={cx("grid h-8 w-9 place-items-center rounded-md", view === v ? "bg-surface shadow-sm" : "text-muted")}><I size={16} /></button>)}</div>
      </div>
      {!products.length ? <EmptyState icon={Package} title="Your shelves are empty" text="Add your first product or service and it will appear on your website." action={<Button onClick={() => open()}>Add product</Button>} />
        : !list.length ? <EmptyState icon={Package} title="Nothing matches" text="Try another word or clear your filters." action={<Button variant="secondary" onClick={() => { setQ(""); setCat("All categories"); setAvail("all"); }}>Clear filters</Button>} />
        : view === "grid" ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {list.map((p) => <article key={p.id} className="card overflow-hidden transition-shadow hover:shadow-md"><ProductArt art={p.art} image={p.image} className="aspect-[4/3] w-full" /><div className="p-3"><p className="truncate text-sm font-semibold">{p.name}</p><p className="truncate text-xs text-muted">{p.category}</p><p className="mt-2 text-sm">{price(p)}</p><div className="mt-2 flex flex-wrap items-center justify-between gap-1">{state(p)}{actions(p)}</div></div></article>)}
          </div>
        ) : (
          <div className="card overflow-hidden"><table className="table stack"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Availability</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {list.map((p) => <tr key={p.id}><td><span className="flex items-center gap-3"><ProductArt art={p.art} image={p.image} className="size-10 shrink-0 rounded-lg" /><b className="font-semibold">{p.name}</b></span></td><td data-label="Category">{p.category}</td><td data-label="Price">{price(p)}</td><td data-label="Availability">{state(p)}</td><td data-label="Actions">{actions(p)}</td></tr>)}
          </tbody></table></div>
        )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add product or service" : "Edit item"}>
        <form onSubmit={save} noValidate className="grid gap-4">
          {f.kind === "product" && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><p className="flex items-center gap-2 font-semibold"><Info size={15}/>12% OjaDesk commission per successful product sale</p><p className="mt-1">You receive 88% of the listed price before any applicable Paystack processing fees. Price your product to cover costs and desired profit after this deduction.</p><p className="mt-2 font-semibold">Example: To receive ₦10,000 after commission, list at about ₦11,364 (before processing fees).</p></div> }
          <Select label="Type" value={f.kind} onChange={up("kind")} options={[["product", "Physical product"], ["service", "Service"]]} />
          <Input label="Name" value={f.name} error={errors.name} onChange={(e) => up("name")(e.target.value)} />
          <Textarea label="Description" value={f.description} onChange={up("description")} />
          <div className="grid grid-cols-2 gap-3"><Input label="Price (₦)" inputMode="numeric" value={f.price} error={errors.price} onChange={(e) => up("price")(e.target.value.replace(/\D/g, ""))} /><Input label="Discount price (₦)" inputMode="numeric" value={f.discount} error={errors.discount} onChange={(e) => up("discount")(e.target.value.replace(/\D/g, ""))} /></div>
          <div className="grid grid-cols-2 gap-3"><Input label="Category" value={f.category} error={errors.category} onChange={(e) => up("category")(e.target.value)} />{f.kind === "product" && <Select label="Stock" value={f.stock} onChange={up("stock")} options={[["in", "In stock"], ["low", "Low stock"], ["out", "Out of stock"]]} />}</div>
          <div className="flex items-center gap-3">{f.image && <ProductArt art="basket" image={f.image} className="size-12 rounded-lg" />}<div className="flex-1"><FileButton label={f.image ? "Replace photo" : "Upload photo"} onFile={up("image")} /></div></div>
          <Button type="submit">{editing === "new" ? "Add product" : "Save changes"}</Button>
        </form>
      </Modal>
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete this item?">
        <p className="text-sm text-muted">{removing?.name} will be removed from your catalogue and website.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setRemoving(null)}>Keep it</Button><Button variant="danger" onClick={async () => { try { await deleteProduct(removing!.id); toast("Item deleted"); setRemoving(null); } catch (e) { toast(e instanceof Error ? e.message : "Could not delete item"); } }}>Delete</Button></div>
      </Modal>
    </>
  );
}
