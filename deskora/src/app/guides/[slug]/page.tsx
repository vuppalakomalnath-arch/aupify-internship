import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES, getGuideBySlug } from '@/data/guides/guides';
import { getProductBySlug } from '@/data/products/catalog';
import { ProductCard } from '@/components/products/ProductCard';
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo/metadata';

export async function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Guide not found — DESKORA' };
  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide || !guide.isPublished) notFound();

  const related = guide.relatedProductSlugs
    .map((s) => getProductBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const articleLd = buildArticleJsonLd(guide);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ]);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[var(--ink-subtle)]">
        <Link href="/" className="hover:underline">Home</Link> /{' '}
        <Link href="/guides" className="hover:underline">Guides</Link> /{' '}
        <span className="text-[var(--ink)]">{guide.title}</span>
      </nav>

      <h1 className="mt-4 font-serif text-3xl font-medium leading-tight text-[var(--ink)] sm:text-4xl">
        {guide.title}
      </h1>
      <p className="mt-3 text-xs text-[var(--ink-subtle)]">
        By {guide.authorName} · Reviewed by {guide.editorName} · Updated {guide.updatedAt} ·{' '}
        {guide.readingTimeMinutes} min read
      </p>

      {/* Direct Answer Block (AEO) */}
      <div className="mt-8 rounded-2xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)]/60 p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          Quick Answer
        </p>
        <p className="mt-2 text-base leading-relaxed text-[var(--ink)]">{guide.directAnswer}</p>
      </div>

      <div className="mt-10 space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-base leading-relaxed text-[var(--ink-muted)]">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--ink-muted)]">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5 text-xs leading-relaxed text-[var(--ink-muted)]">
        <strong className="text-[var(--ink)]">Assumptions &amp; Limitations:</strong>{' '}
        {guide.assumptionsLimitations}
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-[var(--border)] pt-10">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
            Featured workspace essentials
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
