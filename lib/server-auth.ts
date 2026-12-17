import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const ACCESS = "ojadesk-at";
const REFRESH = "ojadesk-rt";
const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };

function expiry(token: string) {
  try { return Number(JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).exp ?? 0); }
  catch { return 0; }
}
export async function getServerAccessToken(forceRefresh = false): Promise<string | null> {
  const store = await cookies();
  let access = store.get(ACCESS)?.value ?? "";
  const refresh = store.get(REFRESH)?.value ?? "";
  if (!access || !refresh) return null;
  if (!forceRefresh && expiry(access) > Math.floor(Date.now() / 1000) + 60) return access;
  const r = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }), cache: "no-store",
  });
  const session = await r.json().catch(() => ({}));
  if (!r.ok || !session.access_token || !session.refresh_token) {
    store.set(ACCESS, "", { ...options, maxAge: 0 });
    store.set(REFRESH, "", { ...options, maxAge: 0 });
    return null;
  }
  store.set(ACCESS, session.access_token, { ...options, maxAge: Math.max(60, Number(session.expires_in ?? 3600)) });
  store.set(REFRESH, session.refresh_token, { ...options, maxAge: 60 * 60 * 24 * 30 });
  return session.access_token as string;
}
export async function supabaseFetch(path: string, init: RequestInit = {}) {
  let token = await getServerAccessToken();
  if (!token) return new Response(JSON.stringify({ message: "Please log in again." }), { status: 401, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  const send = (jwt: string) => fetch(`${URL}${path}`, {
    ...init, headers: { apikey: KEY, ...(init.headers ?? {}), Authorization: `Bearer ${jwt}` }, cache: "no-store",
  });
  let result = await send(token);
  if (result.status === 401) {
    token = await getServerAccessToken(true);
    if (token) result = await send(token);
  }
  return result;
}
export { URL as SUPABASE_URL, KEY as SUPABASE_KEY };
