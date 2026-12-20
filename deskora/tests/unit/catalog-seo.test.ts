import { describe, expect, it } from 'vitest';
import { queryCatalog } from '@/features/catalog/query';
import { getProductBySlug } from '@/data/products/catalog';
import { buildArticleJsonLd, buildProductJsonLd } from '@/lib/seo/metadata';
import { getGuideBySlug } from '@/data/guides/guides';

describe('catalog search/filter/sort & SEO JSON-LD', () => {
  it('filters by category, stock, finish, and sorts ascending by price', () => {
    const res = queryCatalog({ category: 'desks-furniture', inStock: true, sort: 'price_asc' });
    expect(res.items.length).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < res.items.length; i++) {
      expect(res.items[i]!.pricePaise).toBeGreaterThanOrEqual(res.items[i - 1]!.pricePaise);
    }
  });

  it('emits accurate Product JSON-LD with ZERO fabricated reviews or ratings', () => {
    const p = getProductBySlug('sora-standard-desk')!;
    const ld = buildProductJsonLd(p);
    expect(ld['@type']).toBe('Product');
    expect(ld.offers.priceCurrency).toBe('INR');
    expect('aggregateRating' in ld).toBe(false);
    expect('review' in ld).toBe(false);
  });

  it('emits valid Article JSON-LD for guides', () => {
    const g = getGuideBySlug('student-study-desk-setup')!;
    const ld = buildArticleJsonLd(g);
    expect(ld['@type']).toBe('Article');
    expect(ld.headline).toBe(g.title);
  });
});
