import {NextRequest,NextResponse} from "next/server";
import {supabaseFetch} from "@/lib/server-auth";
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!==new URL(req.url).origin)return NextResponse.json({error:"Invalid request origin."},{status:403});
 const body=await req.json();const response=await supabaseFetch("/rest/v1/rpc/update_order_status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({p_order_id:body.orderId,p_status:body.status})});
 const raw=await response.text();return new NextResponse(raw,{status:response.status,headers:{"Content-Type":response.headers.get("content-type")??"application/json","Cache-Control":"no-store"}});
}