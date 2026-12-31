"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, MessageCircle, Phone, Clock3, Truck, Sparkles, Plus, ShoppingBag, Menu as MenuIcon, X } from "lucide-react";
import type { Product, Site } from "@/types";
import { cx, naira } from "@/lib/utils";
import { ProductArt } from "@/components/ui/art";
import { fonts, templates } from "./templates";

export type SectionId = "header" | "hero" | "products" | "services" | "about" | "contact" | "footer";
/** Sector-aware public website preview. Each template has its own visual hierarchy, not just a colour swap. */
export function SitePreview({ site, products, selected, onSelect, slug }: { site: Site; products: Product[]; selected?: SectionId; onSelect?: (s: SectionId) => void; slug?: string }) {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const sync = (event: Event) => setCartCount(Number((event as CustomEvent<number>).detail) || 0);
    window.addEventListener("ojadesk:cart-updated", sync);
    return () => window.removeEventListener("ojadesk:cart-updated", sync);
  }, []);
  const categories = [...new Set(products.filter((p) => p.kind === "product").map((p) => p.category).filter(Boolean))];
  const template = templates.find((t) => t.id === site.template);
  const paper = template?.paper ?? "#fff";
  const head = { fontFamily: fonts[site.font] };
  const allGoods = products.filter((p) => p.kind === "product");
  const goods = allGoods.slice(0, site.columns * 2);
  const services = products.filter((p) => p.kind === "service").slice(0, 4);
  const rawWhatsapp = (site.whatsapp || site.phone).replace(/\D/g, "");
  const whatsappNumber = rawWhatsapp.startsWith("0") ? `234${rawWhatsapp.slice(1)}` : rawWhatsapp;
  const food = site.template === "table";
  const fashion = site.template === "atelier";
  const beauty = site.template === "glow";
  const furniture = site.template === "oak";
  const professional = site.template === "brief";
  const logistics = site.template === "route";
  const centered = beauty || furniture || professional || site.layout === "centered";
  const productTitle = food ? "From our kitchen" : fashion ? "The latest edit" : beauty ? "Treatments & services" : furniture ? "Made for your space" : logistics ? "What we deliver" : professional ? "How we can help" : "Shop the collection";
  const addToCart = (productId: string) => window.dispatchEvent(new CustomEvent("ojadesk:add-to-cart", { detail: { productId } }));
  const openCart = () => window.dispatchEvent(new CustomEvent("ojadesk:open-cart"));
  const cartButton = <button type="button" onClick={openCart} className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{background:site.accent}}><ShoppingBag size={17}/>View cart <span className="rounded-full bg-white/20 px-2 py-0.5 tabular-nums">{cartCount}</span></button>;
  const box = (id: SectionId, className: string) => ({
    className: cx(className, onSelect && "cursor-pointer -outline-offset-2 hover:outline-2 hover:outline-dashed hover:outline-blue-400", selected === id && "outline-2 outline-solid !outline-blue-600"),
    onClick: onSelect ? () => onSelect(id) : undefined,
  });
  const art = (index: number, fallback: string, className: string) => <ProductArt art={goods[index]?.art ?? fallback} image={goods[index]?.image} className={className} />;
  return (
    <div className="@container overflow-hidden text-left" style={{ background: paper, color: "#17181c" }}>
      <div {...box("header", cx("flex items-center justify-between gap-3 px-5 py-4", food && "bg-[#25150f] text-white", logistics && "border-b-4 border-orange-600", fashion && "border-b border-black/10", beauty && "border-b border-pink-200"))}>
        <span className="flex items-center gap-2 text-sm font-bold tracking-tight" style={head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {site.logo && <img src={site.logo} alt="" className="size-7 rounded object-cover" />}{site.name}
        </span>
        <span className="hidden gap-4 text-xs opacity-70 @lg:flex">{site.nav.map((n) => <span key={n}>{n}</span>)}</span>
        <button type="button" aria-label="Open website menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-lg border border-current/20 px-3 py-2 text-xs font-semibold"><MenuIcon size={16}/>Menu</button>
      </div>

      {menuOpen && <div className="border-t border-black/10 px-5 py-4 shadow-sm" style={{background:paper}}><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold">Explore {site.name}</p><button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={18}/></button></div><nav className="grid gap-1 text-sm">{categories.map((category) => <Link key={category} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-black/5" href={`/site/${slug}/products?category=${encodeURIComponent(category)}`}>{category}</Link>)}<button type="button" onClick={() => {setMenuOpen(false);openCart();}} className="rounded-lg px-3 py-2 text-left hover:bg-black/5">Cart ({cartCount})</button>{site.sections.about && <a href="#business-about" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-black/5">About</a>}<a href="#business-contact" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-black/5">Contact information</a></nav></div>}

      {fashion ? (
        <div {...box("hero", "grid gap-5 px-5 pb-8 pt-5 @lg:grid-cols-[.85fr_1.15fr] @lg:items-center")}>
          <div className="order-2 @lg:order-1">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.24em] opacity-55">A considered collection</p>
            <p className="text-3xl font-medium leading-[1.05] @lg:text-5xl" style={head}>{site.heroTitle}</p>
            <p className="mt-4 max-w-sm text-sm leading-6 opacity-70">{site.heroText}</p>
            <span className="mt-5 inline-flex border-b border-current pb-1 text-xs font-bold">{site.cta}</span>
          </div>
          <div className="order-1 grid grid-cols-[1.2fr_.8fr] gap-2 @lg:order-2">
            {site.heroImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={site.heroImage} alt="" className="col-span-2 aspect-[5/3] w-full object-cover"/> : <>{art(0,"basket","aspect-[4/5] w-full")}{art(1,"mug","mt-8 aspect-[4/5] w-full")}</>}
          </div>
        </div>
      ) : food ? (
        <div {...box("hero", "grid gap-5 bg-[#25150f] px-5 py-8 text-white @lg:grid-cols-2 @lg:items-center @lg:px-8")}>
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-orange-300">Freshly prepared · Made with care</p>
            <p className="text-3xl font-extrabold leading-tight @lg:text-5xl" style={head}>{site.heroTitle}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/70">{site.heroText}</p>
            <span className="mt-5 inline-flex rounded-full px-5 py-3 text-xs font-bold text-white" style={{background:site.accent}}>{site.cta}</span>
            <p className="mt-4 flex items-center gap-2 text-[11px] text-white/60"><Clock3 size={13}/>Order ahead for pickup or delivery</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {site.heroImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={site.heroImage} alt="" className="col-span-2 aspect-[5/3] w-full rounded-2xl object-cover"/> : <>{art(0,"pot","col-span-2 aspect-[5/3] w-full rounded-2xl")}{art(1,"mug","aspect-square w-full rounded-xl")}{art(2,"kettle","aspect-square w-full rounded-xl")}</>}
          </div>
        </div>
      ) : beauty ? (
        <div {...box("hero", "px-5 py-10 text-center @lg:px-12 @lg:py-16")}>
          <div className="mx-auto mb-4 grid size-10 place-items-center rounded-full bg-pink-100 text-pink-700"><Sparkles size={18}/></div>
          <p className="mx-auto max-w-2xl text-3xl font-medium leading-tight @lg:text-5xl" style={head}>{site.heroTitle}</p>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 opacity-70">{site.heroText}</p>
          <span className="mt-5 inline-flex rounded-full px-6 py-3 text-xs font-bold text-white" style={{background:site.accent}}>{site.cta}</span>
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-2">{site.heroImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={site.heroImage} alt="" className="col-span-3 aspect-[16/7] w-full rounded-2xl object-cover"/> : <>{art(0,"mug","aspect-[4/5] w-full rounded-xl")}{art(1,"fan","aspect-[4/5] w-full rounded-xl")}{art(2,"basket","aspect-[4/5] w-full rounded-xl")}</>}</div>
        </div>
      ) : furniture ? (
        <div {...box("hero", "px-5 pb-9 pt-10 @lg:px-10")}>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[.25em] opacity-55">Designed around your life</p>
          <div className="grid gap-5 @lg:grid-cols-[1fr_1.2fr] @lg:items-end">
            <div><p className="text-3xl font-medium leading-tight @lg:text-5xl" style={head}>{site.heroTitle}</p><p className="mt-4 max-w-sm text-sm leading-6 opacity-70">{site.heroText}</p><span className="mt-5 inline-flex border-b-2 pb-1 text-xs font-bold" style={{borderColor:site.accent}}>{site.cta}</span></div>
            {site.heroImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={site.heroImage} alt="" className="aspect-[5/3] w-full rounded-sm object-cover"/> : <div className="grid grid-cols-[1.4fr_.8fr] gap-2">{art(0,"basket","aspect-[5/4] w-full")}{art(1,"fan","mt-7 aspect-[5/4] w-full")}</div>}
          </div>
        </div>
      ) : professional ? (
        <div {...box("hero", "bg-[#14205c] px-5 py-10 text-white @lg:px-10 @lg:py-14")}>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-amber-300">Professional support you can rely on</p>
          <p className="max-w-2xl text-3xl font-bold leading-tight @lg:text-5xl" style={head}>{site.heroTitle}</p>
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/75">{site.heroText}</p>
          <span className="mt-6 inline-flex rounded-md bg-white px-5 py-3 text-xs font-bold text-[#14205c]">{site.cta}</span>
        </div>
      ) : logistics ? (
        <div {...box("hero", "grid gap-5 border-b-4 border-orange-600 px-5 py-8 @lg:grid-cols-[1.2fr_.8fr] @lg:items-center")}>
          <div><p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-orange-700">Pickup · Delivery · Tracking</p><p className="text-3xl font-extrabold leading-tight @lg:text-5xl" style={head}>{site.heroTitle}</p><p className="mt-3 max-w-md text-sm leading-6 opacity-70">{site.heroText}</p><span className="mt-5 inline-flex rounded-md px-5 py-3 text-xs font-bold text-white" style={{background:site.accent}}>{site.cta}</span></div>
          <div className="rounded-2xl p-5 text-white" style={{background:site.accent}}><Truck size={30}/><p className="mt-5 text-lg font-bold">On the move</p><div className="mt-4 space-y-3 text-xs text-white/80"><p className="border-l border-white/50 pl-3">Pickup confirmed</p><p className="border-l border-white/50 pl-3">In transit</p><p className="border-l border-white/50 pl-3">Delivered safely</p></div></div>
        </div>
      ) : (
        <div {...box("hero", cx("grid items-center gap-6 px-5 py-8 @lg:py-12", centered ? "justify-items-center text-center" : "@lg:grid-cols-2"))}>
          <div><p className="text-2xl font-bold leading-tight @lg:text-4xl" style={head}>{site.heroTitle}</p><p className={cx("mt-3 max-w-md text-sm opacity-75", centered && "mx-auto")}>{site.heroText}</p><span className="mt-5 inline-block rounded-md px-4 py-2 text-xs font-bold text-white" style={{ background: site.accent }}>{site.cta}</span></div>
          {site.heroImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={site.heroImage} alt="" className="aspect-[4/3] w-full max-w-md rounded-xl object-cover"/> : <div className="grid w-full max-w-md grid-cols-5 gap-2 rounded-xl p-3" style={{ background: site.accent }}>{art(0,"basket","col-span-3 row-span-2 aspect-[3/4] size-full rounded-lg")}{art(1,"pot","col-span-2 aspect-square size-full rounded-lg")}{art(2,"mug","col-span-2 aspect-square size-full rounded-lg")}</div>}
        </div>
      )}

      {site.sections.products && (
        <div {...box("products", cx("px-5 py-7", food && "bg-[#fff4e8]", beauty && "bg-[#fbedf2]", furniture && "bg-[#eee6da]"))}>
          <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] opacity-50">{food ? "The menu" : beauty ? "Feel your best" : fashion ? "Curated for you" : furniture ? "The collection" : "Explore"}</p><p className="mt-1 text-lg font-bold" style={head}>{productTitle}</p></div><div className="flex items-center gap-2">{slug && <Link href={`/site/${slug}/products`} className="text-[10px] font-semibold underline underline-offset-4">View all</Link>}</div></div>
          {goods.length ? <div className={cx("grid grid-cols-2 gap-3", site.columns === 3 && "@lg:grid-cols-3")}>{goods.map((p) => <article key={p.id} className={cx("min-w-0", (fashion || furniture) && "bg-white/60 p-2", food && "rounded-xl bg-white p-2")}><Link href={slug ? `/site/${slug}/product/${p.id}` : "#"} className="block"><ProductArt art={p.art} image={p.image} className={cx("aspect-square w-full", food || beauty ? "rounded-xl" : "rounded-sm")}/><p className="mt-2 truncate text-xs font-semibold">{p.name}</p><p className="text-xs"><b style={{ color: site.accent }}>{naira(p.discount || p.price)}</b>{!!p.discount && <s className="ml-1.5 opacity-50">{naira(p.price)}</s>}</p></Link><button type="button" onClick={() => addToCart(p.id)} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-semibold text-white" style={{background:site.accent}}><Plus size={14}/>Add to cart</button></article>)}</div> : <p className="text-xs opacity-60">Products you add will appear here.</p>}
        </div>
      )}
      {site.sections.services && (services.length > 0 || beauty || professional || logistics) && (
        <div {...box("services", "px-5 py-7")}>
          <p className="mb-3 text-lg font-bold" style={head}>{beauty ? "Our treatments" : professional ? "Our services" : logistics ? "Delivery services" : "Services"}</p>
          {services.length ? services.map((s) => <div key={s.id} className="flex justify-between gap-3 border-t border-black/10 py-2.5 text-xs"><span>{s.name}</span><b>{naira(s.price)}</b></div>) : <div className="grid gap-2 @lg:grid-cols-3">{(beauty ? ["Consultation", "Signature service", "Aftercare"] : logistics ? ["Same-day delivery", "Interstate delivery", "Business dispatch"] : ["Consultation", "Project support", "Ongoing assistance"]).map((s) => <div key={s} className="rounded-lg border border-black/10 p-3 text-xs font-semibold">{s}</div>)}</div>}
        </div>
      )}
      {slug && <div className="px-5 pb-2 pt-4">{cartButton}</div>}
      {site.sections.about && <><div id="business-about" {...box("about", "px-5 py-7")}><p className="mb-2 text-lg font-bold" style={head}>{fashion ? "Our point of view" : food ? "A little about us" : "About us"}</p><p className="max-w-lg text-sm leading-6 opacity-75">{site.about}</p></div></> }
      <div id="business-contact" {...box("contact", cx("grid gap-2 px-5 py-7 text-xs", food && "bg-[#25150f] text-white", professional && "bg-[#f0f3fb]"))}>
        <p className="mb-1 text-lg font-bold" style={head}>{food ? "Come hungry" : beauty ? "Book an appointment" : logistics ? "Send or track a delivery" : "Visit or get in touch"}</p>
        {site.sections.location && <p className="flex items-center gap-2"><MapPin size={14}/>{site.address}</p>}
        <p className="flex items-center gap-2"><Phone size={14}/>{site.phone}</p><p className="opacity-70">{site.email}</p>
        {site.sections.whatsapp && whatsappNumber.length >= 10 && <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello, I found ${site.name} on your website and would like to make an enquiry.`)}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-[#1da851] px-4 py-2 font-bold text-white"><MessageCircle size={14}/>Chat on WhatsApp</a>}
      </div>
      <div {...box("footer", "px-5 py-4 text-[11px] text-white")} style={{ background: site.accent }}>{site.footer}</div>
    </div>
  );
}
