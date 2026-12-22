import { NextRequest, NextResponse } from "next/server";
import { supabaseFetch } from "@/lib/server-auth";

const allowed = new Set(["businesses", "products", "customers", "billing_subscriptions", "billing_payments"]);

async function hasActiveSubscription() {
  const userResponse = await supabaseFetch("/auth/v1/user");
  if (!userResponse.ok) return false;
  const user = await userResponse.json();
  if (!user?.id) return false;
  // Supabase RLS scopes this request to the signed-in user's subscription.
  const response = await supabaseFetch("/rest/v1/billing_subscriptions?select=status,current_period_end&limit=1");
  if (!response.ok) return false;
  const rows = await response.json();
  const subscription = rows[0];
  return subscription?.status === "active" && (!subscription.current_period_end || new Date(subscription.current_period_end).getTime() > Date.now());
}

async function handle(req: NextRequest, table: string, method: string) {
  if (!allowed.has(table)) return NextResponse.json({ message: "Resource not available." }, { status: 404 });
  if (method !== "GET" && req.headers.get("origin") !== new URL(req.url).origin)
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (method !== "GET" && method !== "POST" && method !== "PATCH" && method !== "DELETE") return NextResponse.json({ message: "Method not allowed." }, { status: 405 });

  // Keep billing and business-profile reads available so unpaid users can reach checkout.
  // Product and customer data stays locked until a current subscription is verified.
  if ((table === "products" || table === "customers" || (table === "businesses" && method !== "GET")) && !(await hasActiveSubscription())) {
    if (table === "businesses" && method === "POST") {
      // Permit the first onboarding save only; existing business profiles cannot be edited unpaid.
      const userResponse = await supabaseFetch("/auth/v1/user");
      const user = userResponse.ok ? await userResponse.json() : null;
      if (user?.id) {
        const existing = await supabaseFetch(`/rest/v1/businesses?owner_id=eq.${encodeURIComponent(user.id)}&select=id&limit=1`);
        const rows = existing.ok ? await existing.json() : [];
        if (!rows.length) {
          // First business creation is part of onboarding and must precede checkout.
        } else {
          return NextResponse.json({ message: "An active OjaDesk subscription is required to edit your workspace. Please complete payment in Billing & Plan." }, { status: 402 });
        }
      } else {
        return NextResponse.json({ message: "Please log in again." }, { status: 401 });
      }
    } else {
      return NextResponse.json({ message: "An active OjaDesk subscription is required to use your workspace. Please complete payment in Billing & Plan." }, { status: 402 });
    }
  }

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
