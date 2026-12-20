import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/products/catalog';
import { getRelatedProducts } from '@/features/catalog/query';
import { getLiveProductBySlug } from '@/lib/db/localStore';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const product = getLiveProductBySlug(PRODUCTS, slug);
  if (!product || !product.isPublished) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({
    product,
    related: getRelatedProducts(product, 4),
  });
}
