import { NextRequest, NextResponse } from "next/server";
import { supabaseFetch } from "@/lib/server-auth";

const allowed = new Set(["businesses", "products", "customers", "billing_subscriptions", "billing_payments", "orders", "order_items", "business_payment_accounts"]);

async function handle(req: NextRequest, table: string, method: string) {
  if (!allowed.has(table)) return NextResponse.json({ message: "Resource not available." }, { status: 404 });
  if (method !== "GET" && req.headers.get("origin") !== new URL(req.url).origin)
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (method !== "GET" && method !== "POST" && method !== "PATCH" && method !== "DELETE") return NextResponse.json({ message: "Method not allowed." }, { status: 405 });

  // OjaDesk Standard is free. Authentication and Supabase RLS continue to protect
  // every business record; there is no longer a subscription-payment gate.
  const query = req.nextUrl.search;
  const headers: Record<string, string> = { Prefer: req.headers.get("prefer") ?? "return=representation" };
  const body = method === "GET" || method === "DELETE" ? undefined : await req.text();
  if (body) headers["Content-Type"] = "application/json";
  const upstream = await supabaseFetch(`/rest/v1/${table}${query}`, { method, headers, body });
  const raw = await upstream.text();
  return new NextResponse(raw, { status: upstream.status, headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" } });
}
type Context = { params: Promise<{ table: string }> };
export async function GET(req: NextRequest, { params }: Context) { return handle(req, (await params).table, "GET"); }
export async function POST(req: NextRequest, { params }: Context) { return handle(req, (await params).table, "POST"); }
export async function PATCH(req: NextRequest, { params }: Context) { return handle(req, (await params).table, "PATCH"); }
export async function DELETE(req: NextRequest, { params }: Context) { return handle(req, (await params).table, "DELETE"); }
