export async function adminRequest(action: "authorize" | "dashboard") {
  const response = await fetch("/api/admin", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }), cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Admin request failed.");
  return result;
}
