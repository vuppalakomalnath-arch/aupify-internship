import type { GuideArticle, Product } from '@/types/domain';
import { getUnitPricePaise } from '@/lib/utilities/format';

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DESKORA',
    url: siteUrl,
    logo: `${siteUrl}/images/brand/deskora-mark.svg`,
    description:
      'Workspace discovery, tailored recommendations, interactive 3D desk design and curated furniture.',
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DESKORA',
    url: siteUrl,
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

/**
 * Publishes strictly accurate visible facts — NEVER aggregateRating or fake reviews.
 */
export function buildProductJsonLd(product: Product) {
  const siteUrl = getSiteUrl();
  const defaultVariant = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const priceRupees = defaultVariant
    ? getUnitPricePaise(product.pricePaise, defaultVariant.priceDeltaPaise) / 100
    : product.pricePaise / 100;

  const availability =
    product.stockStatus === 'out_of_stock'
      ? 'https://schema.org/OutOfStock'
      : product.stockStatus === 'preorder'
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock';

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    image: `${siteUrl}${product.asset.thumbnailUrl}`,
    category: product.categoryName,
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: priceRupees.toFixed(2),
      availability,
    },
  };
}

export function buildArticleJsonLd(guide: GuideArticle) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.seoDescription,
    author: { '@type': 'Organization', name: guide.authorName },
    editor: { '@type': 'Organization', name: guide.editorName },
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: `${siteUrl}/guides/${guide.slug}`,
  };
}
