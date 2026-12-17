"use client";

import { readSession, getSessionUser } from "@/lib/supabase";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export async function adminRequest(action: "authorize" | "dashboard") {
  await getSessionUser();
  const session = readSession();
  if (!session?.access_token) throw new Error("Please sign in again.");
  const response = await fetch(`${URL}/functions/v1/platform-admin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ action }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Admin request failed.");
  return result;
}
