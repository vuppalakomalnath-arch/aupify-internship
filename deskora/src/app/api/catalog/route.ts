import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/products/catalog';
import { queryCatalog } from '@/features/catalog/query';
import { getLiveProducts } from '@/lib/db/localStore';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const sortRaw = sp.get('sort') ?? 'relevance';
  const sort =
    sortRaw === 'price_asc' || sortRaw === 'price_desc' || sortRaw === 'name_asc'
      ? sortRaw
      : 'relevance';

  const minPriceRaw = sp.get('minPrice');
  const maxPriceRaw = sp.get('maxPrice');
  const pageRaw = Number(sp.get('page') ?? '1');

  const result = queryCatalog(
    {
      q: sp.get('q') ?? undefined,
      category: sp.get('category') ?? undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      finish: sp.get('finish') ?? undefined,
      inStock: sp.get('inStock') === 'true' || sp.get('inStock') === '1',
      compat: sp.get('compat') ?? undefined,
      sort,
      page: Number.isFinite(pageRaw) ? pageRaw : 1,
      pageSize: 24,
    },
    getLiveProducts(PRODUCTS),
  );

  return NextResponse.json(result);
}
