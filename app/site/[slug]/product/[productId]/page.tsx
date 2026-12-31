import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";
import { ProductAddToCart } from "@/components/website-builder/ProductAddToCart";
import { naira } from "@/lib/utils";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

async function publicQuery(path: string) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not load this product.");
  return response.json();
}

export default async function PublicProductPage({ params }: { params: Promise<{ slug: string; productId: string }> }) {
  const { slug, productId } = await params;
  if (!SUPABASE_URL || !SUPABASE_KEY) notFound();
  const rows = await publicQuery(`products?id=eq.${encodeURIComponent(productId)}&select=*,businesses!inner(id,business_name,slug,site_settings)&businesses.slug=eq.${encodeURIComponent(slug)}&limit=1`);
  const product = rows?.[0];
  const business = product?.businesses;
  if (!product || product.kind !== "product" || business?.site_settings?.status !== "published") notFound();
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const price = Number(product.discount ?? product.price);

  return <main className="min-h-dvh bg-white text-[#191919]">
    <div className="mx-auto max-w-4xl px-5 py-6">
      <Link href={`/site/${slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600"><ArrowLeft size={16}/>Back to {business.business_name}</Link>
      <div className="mt-6 grid gap-7 sm:grid-cols-2 sm:items-start">
        <div>
          <div className="overflow-hidden rounded-2xl bg-gray-100">
            {product.image ? <img src={product.image} alt={product.name} className="aspect-square w-full object-cover"/> : <div className="grid aspect-square place-items-center text-sm text-gray-400">Product image coming soon</div>}
          </div>
          <div className="mt-3"><ProductAddToCart productId={product.id} slug={slug} disabled={product.stock === "out"} /></div>
        </div>
        <div className="py-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{product.category ?? "Product"}</p>
          <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
          <p className="mt-4 text-2xl font-bold">{naira(price)}</p>
          {product.discount != null && <p className="mt-1 text-sm text-gray-500 line-through">{naira(Number(product.price))}</p>}
          <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-600">{product.description || "Contact the business for more information about this product."}</p>
          <p className="mt-5 text-xs text-gray-500">{product.stock === "out" ? "Currently unavailable" : product.stock === "low" ? "Limited stock" : "Available"}</p>
          <Link href={`/site/${slug}`} className="mt-6 inline-flex rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold">Back to shop</Link>
        </div>
      </div>
      <section className="mt-12 border-t border-gray-200 pt-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Customer reviews</h2>
          <span className="text-sm text-gray-500">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
        </div>
        {reviews.length ? <div className="mt-5 space-y-4">{reviews.map((review: any, index: number) => <article key={review.id ?? index} className="rounded-xl border border-gray-200 p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold">{review.name ?? "Customer"}</p><span className="inline-flex items-center gap-1 text-sm"><Star size={14} className="fill-current"/>{Number(review.rating ?? 0).toFixed(1)}</span></div><p className="mt-2 text-sm leading-6 text-gray-600">{review.comment ?? review.text ?? ""}</p></article>)}</div> : <p className="mt-4 rounded-xl bg-gray-50 p-5 text-sm text-gray-500">No reviews yet. Customer reviews will appear here when available.</p>}
      </section>
    </div>
  </main>;
}
