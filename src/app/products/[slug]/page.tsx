import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { absoluteUrl, siteConfig } from '@/config/site';
import { getProductDetail, getRelatedProducts } from '@/lib/catalog';
import { formatGhs } from '@/lib/money';
import { productImageUrl } from '@/lib/storage';
import { AddToCart } from '@/components/AddToCart';
import { ProductImage } from '@/components/ProductImage';
import { ProductCard } from '@/components/ProductCard';
import { Check, ChevronDown, MessageCircle, Ruler, Sparkles, Truck } from 'lucide-react';

export const revalidate = 60;
export async function generateStaticParams() {
  return []; // pages are built on first visit, then refreshed every 60 seconds
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductDetail(slug);
  if (!p) return { title: 'Product not found' };
  const img = productImageUrl(p.images[0]?.storage_path);
  const desc = p.seo_description ?? p.description?.slice(0, 160) ?? undefined;
  return {
    title: p.seo_title ?? p.name,
    description: desc,
    alternates: { canonical: absoluteUrl(`/products/${p.slug}`) },
    openGraph: { title: p.name, description: desc, images: img ? [img] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const p = await getProductDetail(slug);
  if (!p) notFound();
  const related = await getRelatedProducts(p.category?.id ?? null, p.id);
  const prices = p.variants.map((v) => v.price_pesewas);
  const min = prices.length ? Math.min(...prices) : 0;
  const anyStock = p.variants.some((v) => v.in_stock);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description ?? undefined,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    image: p.images.map((i) => productImageUrl(i.storage_path)).filter(Boolean),
    sku: p.variants[0]?.sku,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'GHS',
      lowPrice: (min / 100).toFixed(2),
      highPrice: ((prices.length ? Math.max(...prices) : 0) / 100).toFixed(2),
      offerCount: p.variants.length,
      availability: anyStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: absoluteUrl(`/products/${p.slug}`),
    },
  };

  return (
    <div className="space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary hover:underline">Home</Link> / <Link href="/products" className="hover:text-primary hover:underline">Shop</Link>
        {p.category && <> / <Link href={`/products?category=${p.category.slug}`} className="hover:text-primary hover:underline">{p.category.name}</Link></>}
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
            <ProductImage path={p.images[0]?.storage_path} alt={p.images[0]?.alt_text ?? p.name} sizes="(min-width: 768px) 50vw, 100vw" priority />
          </div>
          {p.images.length > 1 && (
            <ul className="grid grid-cols-4 gap-2">
              {p.images.slice(1, 9).map((i) => (
                <li key={i.id} className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
                  <ProductImage path={i.storage_path} alt={i.alt_text ?? p.name} sizes="120px" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-5">
          {p.brand && <p className="text-sm font-semibold text-primary">{p.brand}</p>}
          <h1 className="text-2xl font-extrabold sm:text-3xl">{p.name}</h1>
          <p className="text-2xl font-bold">
            {prices.length > 1 && Math.min(...prices) !== Math.max(...prices) && <span className="text-base font-normal text-muted-foreground">From </span>}
            {formatGhs(min)}
          </p>
          <AddToCart variants={p.variants} />
          <section aria-label="Shopping benefits" className="rounded-3xl border border-lime-200 bg-lime-50/80 p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.14em] text-lime-800"><Truck className="size-4" /> Shop with confidence</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-lime-950">
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-lime-700" /> <span>Delivery across Ghana, with SMS updates. <Link href="/policies/delivery" className="font-bold underline underline-offset-4">Delivery info</Link></span></li>
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-lime-700" /> <span>Pay by mobile money or card. Pay on delivery in some areas.</span></li>
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-lime-700" /> <span>Returns accepted within the return window. <Link href="/policies/returns" className="font-bold underline underline-offset-4">Returns policy</Link></span></li>
            </ul>
          </section>
          {p.description && (
            <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div aria-hidden="true" className="absolute -right-8 -top-8 size-28 rounded-full bg-secondary/70 blur-2xl" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.14em] text-primary"><Sparkles className="size-4" /> Product story</p>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight">About this product</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">{p.description}</p>
              </div>
            </section>
          )}
          {p.size_guide && (
            <details className="group rounded-3xl border border-border bg-card shadow-sm transition open:border-primary/30 open:shadow-md open:shadow-primary/5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 font-extrabold marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-secondary text-primary"><Ruler className="size-5" /></span> Size guide</span>
                <ChevronDown className="size-5 text-primary transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t border-border px-5 pb-5 pt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{p.size_guide}</p>
            </details>
          )}
          <p className="flex items-center gap-2 rounded-2xl bg-secondary/65 px-4 py-3 text-xs leading-5 text-secondary-foreground"><MessageCircle className="size-4 shrink-0 text-primary" /> Questions? Message {siteConfig.name} on WhatsApp using the button below.</p>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel">
          <h2 id="rel" className="mb-3 text-xl font-bold">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
