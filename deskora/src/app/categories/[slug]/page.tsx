import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PRODUCT_CATEGORIES, getCategoryBySlug } from '@/data/products/catalog';
import { queryCatalog } from '@/features/catalog/query';
import { ProductCard } from '@/components/products/ProductCard';
import { buildBreadcrumbJsonLd } from '@/lib/seo/metadata';

export async function generateStaticParams() {
  return PRODUCT_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: 'Category not found — DESKORA' };
  return {
    title: cat.seoTitle,
    description: cat.seoDescription,
    alternates: { canonical: `/categories/${cat.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const { items } = queryCatalog({ category: slug, pageSize: 48 });
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: category.name, path: `/categories/${category.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--ink-subtle)]">
        <Link href="/" className="hover:underline">Home</Link> /{' '}
        <Link href="/shop" className="hover:underline">Shop</Link> /{' '}
        <span className="text-[var(--ink)]">{category.name}</span>
      </nav>
      <h1 className="mt-4 font-serif text-4xl font-medium text-[var(--ink)]">
        {category.name}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">{category.description}</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
