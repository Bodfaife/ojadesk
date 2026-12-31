"use client";
import { useState } from "react";
import { Plus, Check } from "lucide-react";
export function ProductAddToCart({productId,disabled=false}:{productId:string;disabled?:boolean}){
 const [added,setAdded]=useState(false);
 function add(){window.dispatchEvent(new CustomEvent("ojadesk:add-to-cart",{detail:{productId}}));setAdded(true);window.setTimeout(()=>setAdded(false),1400);}
 return <button type="button" disabled={disabled} onClick={add} className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-5 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{disabled?"Out of stock":added?<><Check size={16}/>Added to cart</>:<><Plus size={16}/>Add to cart</>}</button>;
}
