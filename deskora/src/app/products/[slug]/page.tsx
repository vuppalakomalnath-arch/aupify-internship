import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PRODUCTS } from '@/data/products/catalog';
import { getRelatedProducts } from '@/features/catalog/query';
import { getLiveProductBySlug } from '@/lib/db/localStore';

export const dynamic = 'force-dynamic';
import { ProductDetailClient } from '@/features/catalog/ProductDetailClient';
import { ProductCard } from '@/components/products/ProductCard';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo/metadata';

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getLiveProductBySlug(PRODUCTS, slug);
  if (!product) return { title: 'Product not found — DESKORA' };
  return {
    title: product.seoTitle,
    description: product.seoDescription,
    alternates: { canonical: `/products/${product.slug}` },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getLiveProductBySlug(PRODUCTS, slug);
  if (!product || !product.isPublished) notFound();

  const related = getRelatedProducts(product, 4);
  const productLd = buildProductJsonLd(product);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: product.categoryName, path: `/categories/${product.categorySlug}` },
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--ink-subtle)]">
        <Link href="/" className="hover:underline">Home</Link> /{' '}
        <Link href="/shop" className="hover:underline">Shop</Link> /{' '}
        <Link href={`/categories/${product.categorySlug}`} className="hover:underline">
          {product.categoryName}
        </Link>{' '}
        / <span className="text-[var(--ink)]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-16 border-t border-[var(--border)] pt-12">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
            Related workspace essentials
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
