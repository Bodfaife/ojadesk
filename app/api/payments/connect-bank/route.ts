import { NextRequest,NextResponse } from "next/server";
import { getServerAccessToken,SUPABASE_URL,SUPABASE_KEY } from "@/lib/server-auth";
export async function POST(req:NextRequest){
 const token=await getServerAccessToken();if(!token)return NextResponse.json({error:"Please log in again."},{status:401});
 const body=await req.json();
 const response=await fetch(SUPABASE_URL+"/functions/v1/marketplace-payments",{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({...body,action:"connect_bank"})});
 const data=await response.json();return NextResponse.json(data,{status:response.status,headers:{"Cache-Control":"no-store"}});
}
