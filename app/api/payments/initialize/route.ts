import { NextRequest,NextResponse } from "next/server";
import { SUPABASE_URL,SUPABASE_KEY } from "@/lib/server-auth";

export async function POST(req:NextRequest){
  if(req.headers.get("origin")!==new URL(req.url).origin){
    return NextResponse.json({error:"Invalid request origin."},{status:403});
  }
  const body=await req.json();
  const functionName=process.env.VERCEL_ENV==="production"?"marketplace-payments":"marketplace-payments-preview";
  const response=await fetch(SUPABASE_URL+"/functions/v1/"+functionName,{
    method:"POST",
    headers:{apikey:SUPABASE_KEY,"Content-Type":"application/json"},
    body:JSON.stringify(body),
    cache:"no-store"
  });
  const data=await response.json();
  return NextResponse.json(data,{status:response.status,headers:{"Cache-Control":"no-store"}});
}
