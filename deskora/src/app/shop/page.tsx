import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PRODUCTS } from '@/data/products/catalog';
import { queryCatalog } from '@/features/catalog/query';
import { getLiveProducts } from '@/lib/db/localStore';
import { ShopClient } from '@/features/catalog/ShopClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All Products — DESKORA',
  description:
    'Browse, search, filter and sort 30 workspace products across desks, chairs, monitors, lighting, audio and storage.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === 'string' ? sp[k] : '');

  const sortRaw = pick('sort') || 'relevance';
  const sort =
    sortRaw === 'price_asc' || sortRaw === 'price_desc' || sortRaw === 'name_asc'
      ? sortRaw
      : 'relevance';

  const result = queryCatalog(
    {
      q: pick('q') || undefined,
      category: pick('category') || undefined,
      finish: pick('finish') || undefined,
      maxPrice: pick('maxPrice') ? Number(pick('maxPrice')) : undefined,
      inStock: pick('inStock') === 'true',
      sort,
      page: pick('page') ? Number(pick('page')) : 1,
      pageSize: 24,
    },
    getLiveProducts(PRODUCTS),
  );

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading catalog…</div>}>
      <ShopClient
        initial={result}
        initialQuery={{
          q: pick('q'),
          category: pick('category'),
          finish: pick('finish'),
          inStock: pick('inStock') === 'true',
          maxPrice: pick('maxPrice'),
          sort,
        }}
      />
    </Suspense>
  );
}
