import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PRODUCTS } from '@/data/products/catalog';
import { getServerSession } from '@/lib/auth/session';
import {
  applyLiveStock,
  canAdminTransition,
  mutateLocalDb,
  readLocalDb,
  restoreOrderStock,
} from '@/lib/db/localStore';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  }
  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const db = readLocalDb();
  const orders = [...db.orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe }) => safe);

  const liveProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
  const inventory = liveProducts.flatMap((p) =>
    p.variants.map((v) => ({
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      variantId: v.id,
      variantName: v.name,
      sku: v.sku,
      stockQty: v.stockQty,
      stockStatus: v.stockStatus,
    })),
  );

  const metrics = {
    totalOrders: orders.length,
    placed: orders.filter((o) => o.status === 'placed').length,
    processing: orders.filter((o) => o.status === 'processing').length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
    grossPaise: orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPaise, 0),
  };

  return NextResponse.json({ orders, inventory, metrics });
}

const AdminStockPatchSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  stockQty: z.number().int().min(0).max(999),
});

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = AdminStockPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid stock update.' }, { status: 400 });
  }

  const prod = PRODUCTS.find((p) => p.id === parsed.data.productId);
  const variant = prod?.variants.find((v) => v.id === parsed.data.variantId);
  if (!prod || !variant) {
    return NextResponse.json({ error: 'Product or variant not found.' }, { status: 404 });
  }

  mutateLocalDb((db) => {
    db.stockOverrides[`${parsed.data.productId}::${parsed.data.variantId}`] = parsed.data.stockQty;
  });

  return NextResponse.json({ ok: true });
}

// Re-exported for convenience in route tests
export { canAdminTransition, restoreOrderStock };
