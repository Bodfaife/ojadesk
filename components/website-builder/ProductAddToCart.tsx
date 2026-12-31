"use client";
import { useState } from "react";
import { Plus, Check } from "lucide-react";
type Line={id:string;quantity:number};
export function ProductAddToCart({productId,slug,disabled=false}:{productId:string;slug:string;disabled?:boolean}){
 const [added,setAdded]=useState(false);
 function add(){
  try{const key=`ojadesk-cart:${slug}`;const saved=JSON.parse(sessionStorage.getItem(key)||"[]");const cart:Line[]=Array.isArray(saved)?saved:[];const found=cart.find(x=>x.id===productId);const next=found?cart.map(x=>x.id===productId?{...x,quantity:Math.min(20,x.quantity+1)}:x):[...cart,{id:productId,quantity:1}];sessionStorage.setItem(key,JSON.stringify(next));}catch{}
  window.dispatchEvent(new CustomEvent("ojadesk:add-to-cart",{detail:{productId}}));setAdded(true);window.setTimeout(()=>setAdded(false),1400);
 }
 return <button type="button" disabled={disabled} onClick={add} className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-5 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{disabled?"Out of stock":added?<><Check size={16}/>Added to cart</>:<><Plus size={16}/>Add to cart</>}</button>;
}
