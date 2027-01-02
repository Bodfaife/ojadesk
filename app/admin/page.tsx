"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Building2, Package, RefreshCw, ShoppingBag, Users, Wallet, Receipt } from "lucide-react";
import { useRouter } from "next/navigation";
import { BarList } from "@/components/analytics/charts";
import { Button, PageHeader } from "@/components/ui";
import { adminRequest } from "@/lib/admin";

type Stats = {
  users:number; businesses:number; onboarded_businesses:number; new_businesses_30d:number;
  products:number; customers:number; successful_payments:number; pending_payments:number; failed_payments:number;
  lifetime_revenue_kobo:number; month_revenue_kobo:number;
  registration_trend:{month:string;users:number}[];
  recent_businesses:{name:string;email:string;city:string;created_at:string}[];
  recent_payments:{business:string|null;amount_kobo:number;commission_kobo:number;status:string;paid_at:string|null;reference:string}[];
};
const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n/100);
const date=(v:string|null)=>v?new Date(v).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"}):"—";
function Metric({label,value,detail,icon:Icon,onClick}:{label:string;value:string;detail:string;icon:React.ElementType;onClick:()=>void}){
 return <button type="button" onClick={onClick} className="card group w-full cursor-pointer p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:p-5"><div className="flex items-center justify-between gap-2"><p className="text-sm text-muted">{label}</p><span className="rounded-xl bg-subtle p-2 group-hover:bg-primary-soft group-hover:text-primary"><Icon size={17}/></span></div><p className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{value}</p><p className="mt-1 text-xs text-muted">{detail}</p><p className="mt-3 text-[11px] font-semibold text-primary">Open detailed screen</p></button>;
}
export default function Admin(){
 const router=useRouter();
 const [stats,setStats]=useState<Stats|null>(null);const [error,setError]=useState("");const [busy,setBusy]=useState(true);
 const load=useCallback(async()=>{setBusy(true);setError("");try{const r=await adminRequest("dashboard-v2");setStats(r.stats as Stats)}catch(e){setError(e instanceof Error?e.message:"Could not load platform statistics.")}finally{setBusy(false)}},[]);
 useEffect(()=>{void load()},[load]);
 const go=(v:string)=>router.push("/admin/records/"+v);
 const monthKey=(v:string)=>{const d=new Date(v+" 1");return Number.isNaN(d.getTime())?"":`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`};
 return <>
  <div className="flex flex-wrap items-start justify-between gap-3"><PageHeader title="Platform overview" text="Live OjaDesk platform activity, business growth and storefront revenue."/><Button variant="secondary" size="sm" onClick={()=>void load()} disabled={busy}><RefreshCw size={15} className={busy?"animate-spin":""}/> Refresh</Button></div>
  {error&&<div className="card mb-4 border border-bad/30 p-4 text-sm" role="alert">{error}</div>}
  {busy&&!stats?<div className="card p-8 text-sm text-muted">Loading live platform data…</div>:stats&&<>
   <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
    <Metric label="Registered users" value={stats.users.toLocaleString()} detail="All OjaDesk accounts · owner and contact details" icon={Users} onClick={()=>go("users")}/>
    <Metric label="Businesses" value={stats.businesses.toLocaleString()} detail={`${stats.onboarded_businesses} completed onboarding`} icon={Building2} onClick={()=>go("businesses")}/>
    <Metric label="Revenue this month" value={money(stats.month_revenue_kobo)} detail="OjaDesk commission from successful orders" icon={Activity} onClick={()=>go("revenue-month")}/>
    <Metric label="Lifetime revenue" value={money(stats.lifetime_revenue_kobo)} detail={`${stats.successful_payments} successful storefront orders`} icon={Wallet} onClick={()=>go("revenue-lifetime")}/>
    <Metric label="Products listed" value={stats.products.toLocaleString()} detail="Every business catalogue item" icon={Package} onClick={()=>go("products")}/>
    <Metric label="Business customers" value={stats.customers.toLocaleString()} detail="Customer records across all workspaces" icon={ShoppingBag} onClick={()=>go("customers")}/>
   </div>
   <div className="mt-4 grid gap-4 lg:grid-cols-2">
    <section className="card p-4 sm:p-5"><h2 className="mb-1 font-semibold">New user registrations</h2><p className="mb-4 text-xs text-muted">Select a month to open its complete registered-user list.</p><BarList rows={(stats.registration_trend??[]).map(r=>[r.month,r.users])} onSelect={month=>router.push(`/admin/records/registrations?month=${monthKey(month)}`)}/></section>
    <section className="card p-4 sm:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Payment health</h2><p className="text-xs text-muted">Storefront orders by payment status.</p></div><button className="text-xs font-semibold text-primary" onClick={()=>go("payments")}>View activity</button></div><div className="grid grid-cols-3 gap-2">{[{label:"Successful",count:stats.successful_payments},{label:"Pending",count:stats.pending_payments},{label:"Failed",count:stats.failed_payments}].map(x=><button key={x.label} onClick={()=>go(x.label==="Successful"?"successful-payments":"payments")} className="rounded-xl bg-subtle p-3 text-left hover:bg-primary-soft"><p className="text-xs text-muted">{x.label}</p><p className="mt-1 text-xl font-bold">{x.count.toLocaleString()}</p><p className="mt-2 text-[10px] font-semibold text-primary">View records</p></button>)}</div><p className="mt-4 text-sm text-muted">{stats.new_businesses_30d} new businesses in the last 30 days.</p></section>
   </div>
   <div className="mt-4 grid gap-4 lg:grid-cols-2">
    <section className="card overflow-hidden"><div className="flex items-center justify-between border-b border-line p-4"><div><h2 className="font-semibold">Recently created businesses</h2><p className="mt-1 text-xs text-muted">Latest business registrations.</p></div><button onClick={()=>go("recent-businesses")} className="text-xs font-semibold text-primary">Open screen</button></div><div className="divide-y divide-line">{stats.recent_businesses?.length?stats.recent_businesses.map((b,i)=><button key={b.name+i} onClick={()=>go("recent-businesses")} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-subtle"><span className="min-w-0"><b className="block truncate text-sm">{b.name}</b><span className="block truncate text-xs text-muted">{b.email||b.city||"Business profile"}</span></span><span className="shrink-0 text-xs text-muted">{date(b.created_at)}</span></button>):<p className="p-4 text-sm text-muted">No businesses registered yet.</p>}</div></section>
    <section className="card overflow-hidden"><div className="flex items-center justify-between border-b border-line p-4"><div><h2 className="font-semibold">Recent payment activity</h2><p className="mt-1 text-xs text-muted">Latest storefront order transactions.</p></div><button onClick={()=>go("payments")} className="text-xs font-semibold text-primary">Open screen</button></div><div className="divide-y divide-line">{stats.recent_payments?.length?stats.recent_payments.map(p=><button key={p.reference} onClick={()=>go("payments")} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-subtle"><span className="min-w-0"><b className="block truncate text-sm">{p.business||"Business"}</b><span className="block truncate text-xs text-muted">{p.reference} · {p.status}</span></span><span className="shrink-0 text-sm font-semibold">{money(p.amount_kobo)}</span></button>):<p className="p-4 text-sm text-muted">No payment records yet.</p>}</div></section>
   </div>
   <p className="mt-5 text-xs text-muted">All business, customer, product and order data is retrieved from Supabase. Revenue reflects OjaDesk commission on successful storefront orders, not gross business sales.</p>
  </>}
 </>;
}
