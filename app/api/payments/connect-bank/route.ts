import { NextRequest,NextResponse } from "next/server";
import { getServerAccessToken,SUPABASE_URL,SUPABASE_KEY } from "@/lib/server-auth";

function functionName(){return process.env.VERCEL_ENV==="production"?"marketplace-payments":"marketplace-payments-preview";}

export async function GET(req:NextRequest){
 const token=await getServerAccessToken();if(!token)return NextResponse.json({error:"Please log in again."},{status:401});
 const businessId=req.nextUrl.searchParams.get("businessId")||"";
 if(!businessId)return NextResponse.json({error:"Business not found."},{status:400});
 const response=await fetch(SUPABASE_URL+"/functions/v1/"+functionName(),{
  method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},
  body:JSON.stringify({action:"get_bank_account",businessId}),cache:"no-store"
 });
 const data=await response.json();return NextResponse.json(data,{status:response.status,headers:{"Cache-Control":"no-store"}});
}

export async function POST(req:NextRequest){
 const token=await getServerAccessToken();if(!token)return NextResponse.json({error:"Please log in again."},{status:401});
 const body=await req.json();
 const response=await fetch(SUPABASE_URL+"/functions/v1/"+functionName(),{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({...body,action:"connect_bank"})});
 const data=await response.json();return NextResponse.json(data,{status:response.status,headers:{"Cache-Control":"no-store"}});
}
