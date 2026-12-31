import { notFound } from "next/navigation";
import { SitePreview } from "@/components/website-builder/SitePreview";
import { PublicCheckout } from "@/components/website-builder/PublicCheckout";
import type { Product, Site } from "@/types";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

async function publicQuery(path: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Website publishing is not configured.");
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not load this business website.");
  return response.json();
}

export default async function PublicBusinessSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const businesses = await publicQuery(`businesses?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`);
  const business = businesses?.[0];
  if (!business || business.site_settings?.status !== "published") notFound();

  const rows = await publicQuery(`products?business_id=eq.${business.id}&select=*&order=created_at.desc`);
  const site = {
    ...business.site_settings,
    name: business.business_name,
    template: business.template ?? business.site_settings.template,
    accent: business.accent ?? business.site_settings.accent,
    logo: business.logo_url ?? business.site_settings.logo,
    phone: business.phone ?? business.site_settings.phone ?? "",
    whatsapp: business.whatsapp ?? business.site_settings.whatsapp ?? "",
    email: business.email ?? business.site_settings.email ?? "",
    address: business.address ?? business.site_settings.address ?? "",
    status: "published",
  } as Site;
  const products = (rows ?? []).map((p: any) => ({
    id: p.id,
    name: p.name,
    description: p.description ?? "",
    price: Number(p.price),
    discount: p.discount == null ? undefined : Number(p.discount),
    category: p.category ?? "General",
    kind: p.kind,
    stock: p.stock,
    art: p.art ?? "basket",
    image: p.image ?? undefined,
  })) as Product[];

  return (
    <main className="min-h-dvh bg-white">
      <div className="mx-auto min-h-dvh w-full max-w-6xl shadow-sm">
        <SitePreview site={site} products={products} slug={slug} />
        <PublicCheckout slug={slug} products={products} />
      </div>
    </main>
  );
}
