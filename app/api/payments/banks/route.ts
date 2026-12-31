import {NextResponse} from "next/server";
import {SUPABASE_URL,SUPABASE_KEY} from "@/lib/server-auth";
export async function GET(){
 const r=await fetch(SUPABASE_URL+"/functions/v1/marketplace-payments",{method:"POST",headers:{apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({action:"banks"}),cache:"no-store"});
 const data=await r.json();return NextResponse.json(data,{status:r.status,headers:{"Cache-Control":"no-store"}});
}
