import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PRODUCTS } from '@/data/products/catalog';
import { getGuestOrderToken, getServerSession } from '@/lib/auth/session';
import {
  canCancelOrder,
  mutateLocalDb,
  parseGuestOrderReceipts,
  readLocalDb,
  restoreOrderStock,
  sha256Hex,
} from '@/lib/db/localStore';

function hasOrderAccess(
  order: { ownerId: string | null; guestOrderSecretHash: string | null; guestTokenExpiresAt: string | null },
  userId: string | null,
  role: 'customer' | 'admin' | null,
  guestCookie: string | null,
  orderId: string,
): boolean {
  if (role === 'admin') return true;
  if (userId && order.ownerId === userId) return true;
  const receipts = parseGuestOrderReceipts(guestCookie);
  const now = Date.now();
  return receipts.some(
    (r) =>
      r.orderId === orderId &&
      order.guestOrderSecretHash === sha256Hex(r.rawSecret) &&
      (!order.guestTokenExpiresAt || new Date(order.guestTokenExpiresAt).getTime() > now),
  );
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  const session = await getServerSession();
  const guestCookie = await getGuestOrderToken();
  const db = readLocalDb();
  const order = db.orders.find((o) => o.id === orderId);

  if (
    !order ||
    !hasOrderAccess(order, session?.userId ?? null, session?.role ?? null, guestCookie, orderId)
  ) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const { guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe } = order;
  return NextResponse.json({ order: safe });
}

const PatchSchema = z.object({
  action: z.enum(['cancel']),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  const session = await getServerSession();
  const guestCookie = await getGuestOrderToken();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Unsupported status transition.' }, { status: 400 });
  }

  const result = mutateLocalDb((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (
      !order ||
      !hasOrderAccess(order, session?.userId ?? null, session?.role ?? null, guestCookie, orderId)
    ) {
      return { error: 'Order not found.', status: 404 as const };
    }
    if (!canCancelOrder(order.status)) {
      return {
        error: `Cannot cancel order in "${order.status}" status.`,
        status: 409 as const,
      };
    }
    order.status = 'cancelled';
    order.updatedAt = new Date().toISOString();
    // Atomically restore deducted stock quantities!
    restoreOrderStock(db, PRODUCTS, order.items);
    const { guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe } = order;
    return { status: 200 as const, order: safe };
  });

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ order: result.order });
}
