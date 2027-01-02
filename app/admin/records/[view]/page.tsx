"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, RefreshCw, Search } from "lucide-react";
import { Badge, Button, PageHeader } from "@/components/ui";
import { adminRequest } from "@/lib/admin";

type Row = Record<string, any>;
type Result = { rows: Row[]; total: number; page: number; page_size: number; summary?: Record<string, number> };
const money = (kobo: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format((Number(kobo) || 0) / 100);
const date = (v?: string | null) => v ? new Date(v).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" }) : "—";
const dateOnly = (v?: string | null) => v ? new Date(v).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "—";
const label = (v: string) => v.replaceAll("-", " ").replaceAll("_", " ").replace(/\b\w/g, (x) => x.toUpperCase());
const titles: Record<string, [string,string]> = {
  users: ["Registered users", "All registered OjaDesk accounts, including the businesses they own."],
  registrations: ["New user registrations", "Every account registered during the selected month, with its business profile and storefront link."],
  businesses: ["Businesses", "Complete business profiles registered across OjaDesk."],
  products: ["Products listed", "Every product and service in the OjaDesk catalogue, grouped by business."],
  customers: ["Business customers", "Customer records collected by each business, grouped for easy searching."],
  "revenue-month": ["Revenue this month", "Successful storefront orders and OjaDesk commission for the current month."],
  "revenue-lifetime": ["Lifetime revenue", "All successful storefront orders recorded on OjaDesk."],
  "recent-businesses": ["Recently created businesses", "Filter business registrations by a custom date range."],
  payments: ["Recent payment activity", "Full storefront order payment history, including payment status and payout breakdown."],
  "successful-payments": ["Verified successful payments", "Every successfully paid storefront order, with customer, business, order and commission details."],
};
const fields: Record<string,string[]> = {
  users:["full_name","email","phone","created_at","email_confirmed_at","last_sign_in_at","user_metadata","business_name","website"],
  businesses:["business_name","slug","category","description","logo_url","owner_name","owner_email","owner_phone","phone","whatsapp","email","address","city","state","website_link","instagram","facebook","template","accent","onboarding_completed","created_at","updated_at"],
  products:["name","description","category","kind","price","discount","stock","art","image","created_at","updated_at"],
  customers:["name","email","phone","source","last_interaction_at","follow_up","notes","enquiries","created_at","updated_at"],
  payments:["reference","customer_name","customer_email","customer_phone","subtotal_kobo","commission_kobo","business_amount_kobo","payment_status","order_status","currency","paystack_transaction_id","items","paid_at","created_at","delivery_address","delivery_notes"],
  "revenue-month":["reference","customer_name","customer_email","customer_phone","subtotal_kobo","commission_kobo","business_amount_kobo","payment_status","order_status","paid_at","created_at","items"],
  "successful-payments":["reference","customer_name","customer_email","customer_phone","subtotal_kobo","commission_kobo","business_amount_kobo","payment_status","order_status","paid_at","created_at","items"],
  "revenue-lifetime":["reference","customer_name","customer_email","customer_phone","subtotal_kobo","commission_kobo","business_amount_kobo","payment_status","order_status","paid_at","created_at","items"],
  "recent-businesses":["business_name","slug","category","description","logo_url","owner_name","owner_email","owner_phone","phone","whatsapp","email","address","city","state","website_link","instagram","facebook","onboarding_completed","created_at","updated_at"],
};
function StructuredValue({ value }: { value: any }) {
  if (value === null || value === undefined || value === "") return <span className="text-muted">—</span>;
  if (typeof value === "boolean") return <span>{value ? "Yes" : "No"}</span>;
  if (Array.isArray(value)) {
    if (!value.length) return <span className="text-muted">None recorded</span>;
    return <div className="grid gap-2">{value.map((item, index) => <div key={item?.id ?? index} className="rounded-lg bg-subtle p-3 text-sm">{typeof item === "object" && item !== null ? <StructuredValue value={item}/> : <span className="break-words">{String(item)}</span>}</div>)}</div>;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value).filter(([key]) => key !== "sub");
    if (!entries.length) return <span className="text-muted">No details provided</span>;
    return <dl className="grid gap-2 rounded-lg bg-subtle p-3 sm:grid-cols-2">{entries.map(([key, item]) => <div key={key} className="min-w-0"><dt className="text-xs text-muted">{label(key)}</dt><dd className="mt-0.5 break-words text-sm font-medium">{key.endsWith("_kobo") && typeof item === "number" ? money(item) : key.includes("_at") || key === "follow_up" ? date(String(item)) : <StructuredValue value={item}/>}</dd></div>)}</dl>;
  }
  return <span className="whitespace-pre-wrap break-words">{String(value)}</span>;
}
function Detail({ row, keys }: { row: Row; keys: string[] }) {
  return <details className="group rounded-xl border border-line bg-surface p-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-3"><div className="min-w-0"><b className="block truncate">{row.business_name || row.business?.business_name || row.name || row.customer_name || row.full_name || row.reference || "Record"}</b><span className="block truncate text-xs text-muted">{row.owner_email || row.email || row.customer_email || row.business?.business_name || row.category || row.reference || row.slug || ""}</span></div><span className="shrink-0 text-xs font-semibold text-primary group-open:hidden">View details</span><span className="hidden shrink-0 text-xs font-semibold text-primary group-open:inline">Close details</span></summary><dl className="mt-4 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">{keys.filter((k)=>k !== "items" && row[k] !== undefined && row[k] !== null && row[k] !== "").map((k)=><div key={k} className="min-w-0"><dt className="text-xs text-muted">{label(k)}</dt><dd className="mt-0.5 break-words text-sm font-medium">{k.endsWith("_kobo") ? money(row[k]) : k.includes("_at") || k === "follow_up" ? date(row[k]) : typeof row[k] === "object" ? <StructuredValue value={row[k]}/> : String(row[k])}</dd></div>)}</dl>{Array.isArray(row.items) && row.items.length > 0 && <div className="mt-4 border-t border-line pt-3"><h4 className="mb-2 text-sm font-semibold">Purchased items</h4><div className="grid gap-2">{row.items.map((item: Row)=><div key={item.id} className="flex items-start justify-between gap-3 rounded-lg bg-subtle p-3 text-sm"><div className="min-w-0"><b className="block">{item.product_name}</b><span className="text-xs text-muted">Quantity: {item.quantity} · {money(item.unit_price_kobo)} each</span></div><b className="shrink-0">{money(item.line_total_kobo)}</b></div>)}</div></div>}{(row.website_link || row.website) && <a className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary" href={row.website_link || row.website} target="_blank" rel="noreferrer">Open business website <ExternalLink size={14}/></a>}</details>;
}
export default function AdminRecords() {
  const params = useParams<{view:string}>();
  const view = params.view;
  const router = useRouter();
  const [result,setResult]=useState<Result>({rows:[],total:0,page:1,page_size:15});
  const [page,setPage]=useState(1);
  const [q,setQ]=useState("");
  const [from,setFrom]=useState("");
  const [to,setTo]=useState("");
  const [month,setMonth]=useState("");
  useEffect(()=>{if(view==="registrations"){const value=new URLSearchParams(window.location.search).get("month");if(value)setMonth(value)}},[view]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{
    setBusy(true);setError("");
    try {
      const r=await adminRequest("records",{kind:view,page,from:from?new Date(from+"T00:00:00").toISOString():undefined,to:to?new Date(to+"T23:59:59").toISOString():undefined,month});
      setResult(r as Result);
    } catch(e){setError(e instanceof Error?e.message:"Could not load records from Supabase.");}
    finally{setBusy(false);}
  },[view,page,from,to,month]);
  useEffect(()=>{void load();},[load]);
  const filtered=useMemo(()=>result.rows.filter((r)=>JSON.stringify(r).toLowerCase().includes(q.toLowerCase())),[result.rows,q]);
  const grouped=useMemo(()=>{
    if(view!=="products"&&view!=="customers")return [];
    const map=new Map<string,{business:Row;rows:Row[]}>();
    for(const row of filtered){const id=row.business_id||"unassigned";if(!map.has(id))map.set(id,{business:row.business||{business_name:"Business not found"},rows:[]});map.get(id)!.rows.push(row);}
    return [...map.values()].sort((a,b)=>String(a.business.business_name).localeCompare(String(b.business.business_name)));
  },[filtered,view]);
  const title=titles[view]||["Admin records","Supabase records"];
  const paginated=["users","registrations","businesses","recent-businesses"].includes(view);
  const totalPages=Math.max(1,Math.ceil(result.total/(result.page_size||15)));
  const summary=result.summary;
  if(!title)return null;
  return <>
    <div className="mb-3"><Button variant="ghost" size="sm" onClick={()=>router.push("/admin")}><ArrowLeft size={15}/> Overview</Button></div>
    <PageHeader title={title[0]} text={title[1]}><Button variant="secondary" size="sm" onClick={()=>void load()} disabled={busy}><RefreshCw size={14} className={busy?"animate-spin":""}/> Refresh</Button></PageHeader>
    {error&&<div role="alert" className="card mb-4 border border-bad/30 p-4 text-sm">{error}</div>}
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <span className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/><input className="input !pl-9" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search records, names, emails…"/></span>
      {view==="registrations"&&<label className="text-xs text-muted">Registration month <input type="month" className="input !w-auto" value={month} onChange={e=>{setMonth(e.target.value);setPage(1)}}/></label>}
      {view==="recent-businesses"&&<><label className="text-xs text-muted">From <input aria-label="From date" type="date" className="input !w-auto" value={from} onChange={e=>{setFrom(e.target.value);setPage(1)}}/></label><label className="text-xs text-muted">To <input aria-label="To date" type="date" className="input !w-auto" value={to} onChange={e=>{setTo(e.target.value);setPage(1)}}/></label></>}
      <Badge>{result.total.toLocaleString()} records</Badge>
    </div>
    {summary&&<div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Successful orders",summary.successful_orders],["Total sales",money(summary.total_sales_kobo)],["OjaDesk revenue",money(summary.ojadesk_revenue_kobo)],["Business payouts",money(summary.business_payout_kobo)]].map(([k,v])=><div className="card p-4" key={String(k)}><p className="text-xs text-muted">{k}</p><p className="mt-1 text-lg font-bold">{v}</p></div>)}</div>}
    {busy?<div className="card p-8 text-sm text-muted">Loading records from Supabase…</div>:view==="products"||view==="customers"?<div className="grid gap-4">{grouped.map(({business,rows})=><section key={business.id||business.business_name} className="card overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4"><div><h2 className="font-semibold">{business.business_name}</h2><p className="text-xs text-muted">{business.category||"Business"} · {rows.length} {view}</p></div>{business.slug&&<a href={business.website||`https://oja-desk.vercel.app/site/${business.slug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary">View storefront <ExternalLink size={13} className="inline"/></a>}</div><div className="grid gap-2 p-3 sm:grid-cols-2">{rows.map((row,i)=><Detail key={row.id||i} row={row} keys={fields[view]}/>)}</div></section>)}{!grouped.length&&<div className="card p-8 text-center text-sm text-muted">No matching records found.</div>}</div>:<div className="grid gap-2">{filtered.map((row,i)=><Detail key={row.id||row.reference||i} row={row} keys={fields[view]||Object.keys(row)}/>) }{!filtered.length&&<div className="card p-8 text-center text-sm text-muted">No matching records found.</div>}</div>}
    {paginated&&<div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted">Showing {result.total?((page-1)*15+1):0}–{Math.min(page*15,result.total)} of {result.total.toLocaleString()} records</p><div className="flex items-center gap-2"><Button size="sm" variant="secondary" disabled={page<=1||busy} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/> Previous</Button><span className="px-2 text-sm tabular-nums">Page {page} of {totalPages}</span><Button size="sm" variant="secondary" disabled={page>=totalPages||busy} onClick={()=>setPage(p=>p+1)}>Next <ChevronRight size={15}/></Button></div></div>}
  </>;
}
