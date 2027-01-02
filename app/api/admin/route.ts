import { NextRequest, NextResponse } from "next/server";
import { getServerAccessToken, SUPABASE_URL, SUPABASE_KEY } from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || origin !== new URL(req.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const token = await getServerAccessToken();
  if (!token) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || !["authorize", "dashboard", "dashboard-v2", "records"].includes(body.action)) return NextResponse.json({ error: "Invalid admin request." }, { status: 400 });
  const upstream = await fetch(`${SUPABASE_URL}/functions/v1/platform-admin?action=${body.action}`, {
    method: "POST", headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body), cache: "no-store",
  });
  const data = await upstream.json().catch(() => ({}));
  return NextResponse.json(data, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
}
