import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const ACCESS = "ojadesk-at";
const REFRESH = "ojadesk-rt";
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };

function response(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}
function clearSession(store: Awaited<ReturnType<typeof cookies>>) {
  store.set(ACCESS, "", { ...cookieOptions, maxAge: 0 });
  store.set(REFRESH, "", { ...cookieOptions, maxAge: 0 });
}
async function setSession(store: Awaited<ReturnType<typeof cookies>>, session: any) {
  if (!session?.access_token || !session?.refresh_token) return;
  store.set(ACCESS, session.access_token, { ...cookieOptions, maxAge: Math.max(60, Number(session.expires_in ?? 3600)) });
  store.set(REFRESH, session.refresh_token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
}
async function auth(path: string, body?: unknown, token?: string) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body ?? {}),
    cache: "no-store",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.msg || data.message || data.error_description || data.error || "Authentication failed.");
  return data;
}
async function currentUser(store: Awaited<ReturnType<typeof cookies>>) {
  let access = store.get(ACCESS)?.value;
  const refresh = store.get(REFRESH)?.value;
  if (!access || !refresh) return null;
  const readUser = async (token: string) => fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: KEY, Authorization: `Bearer ${token}` }, cache: "no-store" });
  let result = await readUser(access);
  if (result.status === 401) {
    try {
      const next = await auth("token?grant_type=refresh_token", { refresh_token: refresh });
      if (!next?.access_token || !next?.refresh_token) throw new Error("Session refresh failed.");
      await setSession(store, next);
      access = String(next.access_token);
      result = await readUser(access);
    } catch {
      clearSession(store);
      return null;
    }
  }
  if (!result.ok) { clearSession(store); return null; }
  return await result.json();
}

export async function GET() {
  const store = await cookies();
  const user = await currentUser(store);
  return user ? response({ user }) : response({ user: null }, 401);
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || origin !== new URL(req.url).origin) return response({ error: "Invalid request origin." }, 403);
  if (!SUPABASE_URL || !KEY) return response({ error: "OjaDesk authentication is not configured." }, 503);
  const store = await cookies();
  try {
    const body = await req.json();
    let result: any;
    switch (body.action) {
      case "signup": {
        // A new signup must never inherit or establish an authenticated app session.
        // Email confirmation is completed only through the OTP or the explicit
        // cross-device sign-in route on the verification screen.
        clearSession(store);
        const redirect = `${new URL(req.url).origin}/auth/confirmed`;
        result = await auth("signup?redirect_to=" + encodeURIComponent(redirect), {
          email: body.email, password: body.password,
          data: { full_name: body.fullName, phone: body.phone },
        });
        const confirmedAt = result.user?.email_confirmed_at ?? result.user?.confirmed_at;
        if (confirmedAt) {
          return response({ error: "Email verification is disabled in OjaDesk authentication settings. Please enable Confirm email in Supabase under Authentication → Sign In / Providers, then try again. If this email was already registered, log in after enabling it." }, 409);
        }
        // Intentionally do not set a session here, even if Supabase returns one.
        result = { user: result.user ?? null, needsEmailVerification: true };
        break;
      }
      case "signin":
        result = await auth("token?grant_type=password", { email: body.email, password: body.password });
        await setSession(store, result);
        break;
      case "verify":
        result = await auth("verify", { type: "signup", email: body.email, token: body.token });
        if (result.access_token) await setSession(store, result);
        break;
      case "resend":
        result = await auth("resend", { type: "signup", email: body.email });
        break;
      case "recover":
        result = await auth("recover", { email: body.email, redirect_to: `${new URL(req.url).origin}/reset-password` });
        break;
      case "update-password": {
        const user = await currentUser(store);
        const access = store.get(ACCESS)?.value;
        if (!user || !access) return response({ error: "Your reset session has expired. Request another link." }, 401);
        const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
          method: "PUT", headers: { apikey: KEY, Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
          body: JSON.stringify({ password: body.password }), cache: "no-store",
        });
        result = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(result.message || "Could not update password.");
        break;
      }
      case "set-session": {
        if (typeof body.access_token !== "string" || typeof body.refresh_token !== "string") return response({ error: "Invalid session response." }, 400);
        const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: KEY, Authorization: `Bearer ${body.access_token}` }, cache: "no-store" });
        if (!r.ok) return response({ error: "The sign-in link is invalid or expired." }, 401);
        const user = await r.json();
        await setSession(store, { access_token: body.access_token, refresh_token: body.refresh_token, expires_in: Number(body.expires_in ?? 3600) });
        result = { user };
        break;
      }
      case "signout": {
        const access = store.get(ACCESS)?.value;
        if (access) { try { await auth("logout", {}, access); } catch { /* clear local session even if remote logout is unavailable */ } }
        clearSession(store);
        result = { success: true };
        break;
      }
      default: return response({ error: "Unknown authentication action." }, 400);
    }
    return response(result ?? { success: true });
  } catch (error) {
    return response({ error: error instanceof Error ? error.message : "Authentication failed." }, 400);
  }
}
