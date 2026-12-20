import { PRODUCT_CATEGORIES, PRODUCTS } from '@/data/products/catalog';
import type { Product } from '@/types/domain';

export interface CatalogQueryParams {
  q?: string;
  category?: string;
  minPrice?: number; // rupees
  maxPrice?: number; // rupees
  finish?: string;
  inStock?: boolean;
  compat?: string;
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'name_asc';
  page?: number;
  pageSize?: number;
}

export interface CatalogFacetResult {
  categories: Array<{ slug: string; name: string; count: number }>;
  finishes: Array<{ key: string; count: number }>;
  compatibilities: string[];
}

export interface CatalogQueryResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: CatalogFacetResult;
}

export function queryCatalog(
  params: CatalogQueryParams,
  sourceProducts: Product[] = PRODUCTS,
): CatalogQueryResult {
  const q = (params.q ?? '').trim().toLowerCase();
  const minPaise =
    typeof params.minPrice === 'number' && Number.isFinite(params.minPrice)
      ? Math.max(0, Math.round(params.minPrice * 100))
      : undefined;
  const maxPaise =
    typeof params.maxPrice === 'number' && Number.isFinite(params.maxPrice)
      ? Math.max(0, Math.round(params.maxPrice * 100))
      : undefined;

  const published = sourceProducts.filter((p) => p.isPublished);

  const scored = published
    .map((product) => {
      if (params.category && product.categorySlug !== params.category) return null;
      if (minPaise !== undefined && product.pricePaise < minPaise) return null;
      if (maxPaise !== undefined && product.pricePaise > maxPaise) return null;
      if (params.inStock && product.stockStatus === 'out_of_stock') return null;
      if (
        params.finish &&
        !product.variants.some((v) => v.finishKey === params.finish)
      ) {
        return null;
      }
      if (params.compat && !product.compatibilityTags.includes(params.compat)) {
        return null;
      }

      let relevance = 0;
      if (q) {
        const nameLower = product.name.toLowerCase();
        const catLower = product.categoryName.toLowerCase();
        const descLower = `${product.shortDescription} ${product.description}`.toLowerCase();
        const tagsLower = [
          ...product.compatibilityTags,
          ...product.rolesTags,
          ...product.styleTags,
          product.sku,
        ]
          .join(' ')
          .toLowerCase();

        if (nameLower.includes(q)) relevance += 10;
        if (catLower.includes(q)) relevance += 6;
        if (tagsLower.includes(q)) relevance += 4;
        if (descLower.includes(q)) relevance += 2;
        if (relevance === 0) return null;
      } else {
        relevance = product.essentialForRoles.length;
      }

      return { product, relevance };
    })
    .filter((entry): entry is { product: Product; relevance: number } => entry !== null);

  const sort = params.sort ?? 'relevance';
  scored.sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return a.product.pricePaise - b.product.pricePaise || a.product.slug.localeCompare(b.product.slug);
      case 'price_desc':
        return b.product.pricePaise - a.product.pricePaise || a.product.slug.localeCompare(b.product.slug);
      case 'name_asc':
        return a.product.name.localeCompare(b.product.name);
      default:
        return (
          b.relevance - a.relevance ||
          a.product.pricePaise - b.product.pricePaise ||
          a.product.slug.localeCompare(b.product.slug)
        );
    }
  });

  const pageSize = Math.min(48, Math.max(1, params.pageSize ?? 24));
  const total = scored.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(totalPages, Math.max(1, params.page ?? 1));
  const start = (page - 1) * pageSize;
  const items = scored.slice(start, start + pageSize).map((s) => s.product);

  const catCounts = new Map<string, number>();
  const finishCounts = new Map<string, number>();
  const compatSet = new Set<string>();
  for (const p of published) {
    catCounts.set(p.categorySlug, (catCounts.get(p.categorySlug) ?? 0) + 1);
    for (const v of p.variants) {
      finishCounts.set(v.finishKey, (finishCounts.get(v.finishKey) ?? 0) + 1);
    }
    for (const tag of p.compatibilityTags) compatSet.add(tag);
  }

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    facets: {
      categories: PRODUCT_CATEGORIES.map((c) => ({
        slug: c.slug,
        name: c.name,
        count: catCounts.get(c.slug) ?? 0,
      })),
      finishes: [...finishCounts.entries()]
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
      compatibilities: [...compatSet].sort(),
    },
  };
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter((p) => p.id !== product.id && p.isPublished)
    .map((candidate) => {
      let score = 0;
      if (candidate.categorySlug === product.categorySlug) score += 5;
      for (const r of candidate.rolesTags) {
        if (product.rolesTags.includes(r)) score += 1;
      }
      for (const c of candidate.compatibilityTags) {
        if (product.compatibilityTags.includes(c)) score += 2;
      }
      return { candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.candidate.pricePaise - b.candidate.pricePaise ||
        a.candidate.slug.localeCompare(b.candidate.slug),
    )
    .slice(0, limit)
    .map((x) => x.candidate);
}
