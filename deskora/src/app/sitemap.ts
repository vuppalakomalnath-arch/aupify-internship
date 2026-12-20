import type { MetadataRoute } from 'next';
import { PRODUCT_CATEGORIES, PRODUCTS } from '@/data/products/catalog';
import { GUIDES } from '@/data/guides/guides';
import { getSiteUrl } from '@/lib/seo/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const staticRoutes = [
    '',
    '/shop',
    '/inspiration',
    '/workspace',
    '/workspace/discover',
    '/workspace/recommendations',
    '/guides',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/shipping-returns',
  ].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.7,
  }));

  const categories = PRODUCT_CATEGORIES.map((c) => ({
    url: `${base}/categories/${c.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  const products = PRODUCTS.filter((p) => p.isPublished).map((p) => ({
    url: `${base}/products/${p.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const guides = GUIDES.filter((g) => g.isPublished).map((g) => ({
    url: `${base}/guides/${g.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...categories, ...products, ...guides];
}
