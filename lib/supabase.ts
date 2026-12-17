const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export type AuthUser = { id: string; email?: string; user_metadata?: Record<string, unknown> };
export type AuthSession = { user: AuthUser };

async function authRequest(action: string, values: Record<string, unknown> = {}) {
  const response = await fetch("/api/auth", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...values }), cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Authentication failed.");
  return result;
}
export function readSession(): null { return null; }
export async function signUp(email: string, password: string, fullName: string, phone: string) {
  return authRequest("signup", { email, password, fullName, phone });
}
export async function signIn(email: string, password: string) {
  const result = await authRequest("signin", { email, password });
  return result as AuthSession;
}
export async function verifyEmail(email: string, token: string) { return authRequest("verify", { email, token }); }
export async function resendCode(email: string) { return authRequest("resend", { email }); }
export async function sendReset(email: string) { return authRequest("recover", { email }); }
export async function updatePassword(password: string) { return authRequest("update-password", { password }); }
export async function getSessionUser() {
  if (typeof window !== "undefined" && window.location.hash.includes("access_token=")) {
    const h = new URLSearchParams(window.location.hash.slice(1));
    const access_token = h.get("access_token");
    const refresh_token = h.get("refresh_token");
    if (access_token && refresh_token) {
      await authRequest("set-session", { access_token, refresh_token, expires_in: Number(h.get("expires_in") || 3600) });
      window.history.replaceState({}, "", window.location.pathname + window.location.search);
    }
  }
  const response = await fetch("/api/auth", { cache: "no-store" });
  if (response.status === 401) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not check your session.");
  return (result.user ?? null) as AuthUser | null;
}
export async function signOut() { await authRequest("signout"); }
export async function db<T>(table: string, method: string, body?: unknown, query = "", prefer = "return=representation"): Promise<T> {
  if (!URL) throw new Error("OjaDesk is not connected to Supabase.");
  const response = await fetch(`/api/data/${encodeURIComponent(table)}${query ? `?${query}` : ""}`, {
    method, headers: { Prefer: prefer, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }), cache: "no-store",
  });
  const raw = await response.text();
  let result: any;
  try { result = raw ? JSON.parse(raw) : null; } catch { result = raw; }
  if (!response.ok) throw new Error(result?.message || result?.details || `Database request failed (${response.status})`);
  return result as T;
}
export function clearSession() { void authRequest("signout"); }
