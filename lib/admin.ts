"use client";
export async function adminRequest(action: "authorize" | "dashboard" | "dashboard-v2" | "records", params: Record<string, unknown> = {}) {
  const response = await fetch("/api/admin", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...params }), cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Admin request failed.");
  return result;
}
