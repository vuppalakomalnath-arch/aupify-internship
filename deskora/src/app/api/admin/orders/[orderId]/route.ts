import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PRODUCTS } from '@/data/products/catalog';
import { getServerSession } from '@/lib/auth/session';
import {
  canAdminTransition,
  mutateLocalDb,
  restoreOrderStock,
} from '@/lib/db/localStore';

const StatusSchema = z.object({
  status: z.enum(['placed', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = StatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
  }

  const result = mutateLocalDb((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { error: 'Order not found.', status: 404 as const };

    if (!canAdminTransition(order.status, parsed.data.status)) {
      return {
        error: `Cannot transition order from "${order.status}" to "${parsed.data.status}".`,
        status: 409 as const,
      };
    }

    const previous = order.status;
    order.status = parsed.data.status;
    order.updatedAt = new Date().toISOString();

    if (parsed.data.status === 'cancelled' && previous !== 'cancelled') {
      restoreOrderStock(db, PRODUCTS, order.items);
    }

    const { guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe } = order;
    return { status: 200 as const, order: safe };
  });

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ order: result.order });
}
