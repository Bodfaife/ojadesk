"use client";
import {useEffect,useState} from "react";
import {PageHeader,Card} from "@/components/ui";
import {useStore} from "@/lib/store";

type Bank={name:string;code:string};
type SavedAccount={bankName:string;accountName:string;last4:string;status:string};

export default function PaymentSettings(){
 const {businessId}=useStore();
 const [banks,setBanks]=useState<Bank[]>([]);
 const [bankCode,setBankCode]=useState("");
 const [bankName,setBankName]=useState("");
 const [accountNumber,setAccountNumber]=useState("");
 const [status,setStatus]=useState("");
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [loadingBanks,setLoadingBanks]=useState(false);
 const [saved,setSaved]=useState<SavedAccount|null>(null);
 const [editing,setEditing]=useState(false);

 async function loadBanks(){
  setLoadingBanks(true);
  try{const r=await fetch("/api/payments/banks",{cache:"no-store"});const data=await r.json();if(!r.ok||!Array.isArray(data))throw new Error(data?.error||"The bank list is temporarily unavailable.");setBanks(data);}
  catch(e){setStatus(e instanceof Error?e.message:"Could not load banks. Refresh and try again.");}
  finally{setLoadingBanks(false);}
 }

 useEffect(()=>{
  let active=true;
  (async()=>{
   try{
    const r=await fetch("/api/payments/connect-bank?businessId="+encodeURIComponent(businessId||""),{cache:"no-store"});
    const data=await r.json();
    if(!r.ok)throw new Error(data.error||"Could not load your settlement account.");
    if(active&&data.account?.status==="active")setSaved(data.account);
   }catch(e){if(active)setStatus(e instanceof Error?e.message:"Could not load your settlement account.");}
   finally{if(active)setLoading(false);}
  })();
  return()=>{active=false};
 },[businessId]);

 useEffect(()=>{void loadBanks();},[]);

 async function openForm(){
  setEditing(true);
  if(!banks.length)await loadBanks();
 }

 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setStatus("");
  try{
   const r=await fetch("/api/payments/connect-bank",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({businessId,bankCode,bankName,accountNumber})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not connect account.");
   setSaved({bankName:d.bankName||bankName,accountName:d.accountName,last4:d.last4,status:"active"});
   setAccountNumber("");setEditing(false);setStatus("Your settlement bank account is connected and saved.");
  }catch(e){setStatus(e instanceof Error?e.message:"Could not connect account.");}
  finally{setBusy(false);}
 }

 return <><PageHeader title="Payment & settlement" text="Connect your business bank account to receive online customer payments directly through Paystack."/><Card title="Settlement bank account">
 <p className="mb-4 text-sm text-muted">Paystack verifies your account before enabling online checkout. OjaDesk receives its 12% commission through split settlement; the remaining amount is settled to your business account.</p>
 {loading?<p className="text-sm text-muted">Checking your saved settlement account…</p>:saved&&!editing?<div className="grid max-w-lg gap-4">
  <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-4">
   <div className="min-w-0"><p className="text-sm font-semibold">{saved.bankName}</p><p className="mt-1 text-sm text-muted">{saved.accountName}</p><p className="mt-1 text-sm text-muted">Account ending in {saved.last4}</p></div>
   <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Connected</span>
  </div>
  <button type="button" className="btn btn-secondary w-fit" onClick={openForm}>Change settlement account</button>
 </div>:<form onSubmit={submit} className="grid max-w-lg gap-3">
  <label className="grid gap-1 text-sm">Bank<select required className="input" value={bankCode} onChange={e=>{const b=banks.find(x=>x.code===e.target.value);setBankCode(e.target.value);setBankName(b?.name||"")}}><option value="">{loadingBanks?"Loading banks…":"Select bank"}</option>{banks.map(b=><option key={b.code} value={b.code}>{b.name}</option>)}</select></label>
  <label className="grid gap-1 text-sm">Account number<input required inputMode="numeric" maxLength={10} minLength={10} className="input" value={accountNumber} onChange={e=>setAccountNumber(e.target.value.replace(/\\D/g,""))} placeholder="10-digit account number"/></label>
  <div className="flex flex-wrap items-center gap-2"><button disabled={busy||loadingBanks||banks.length===0||!bankCode||accountNumber.length!==10} className="btn btn-primary">{busy?"Verifying account…":"Verify and connect bank"}</button>{saved&&<button type="button" className="btn btn-secondary" onClick={()=>setEditing(false)}>Cancel</button>}</div>
 </form>}
 {status&&<p role="status" className="mt-3 text-sm text-muted">{status}</p>}
 </Card></>
}
