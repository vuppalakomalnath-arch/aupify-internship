import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/products/catalog';
import { buildCartSummary } from '@/lib/pricing/calculateTotals';
import {
  cookieOptions,
  getGuestCartToken,
  getGuestOrderToken,
  getServerSession,
  GUEST_ORDER_COOKIE,
} from '@/lib/auth/session';
import {
  appendGuestOrderReceipt,
  applyLiveStock,
  generateOrderRef,
  generateSecureToken,
  mutateLocalDb,
  sanitizeDelivery,
  sha256Hex,
  stockKey,
} from '@/lib/db/localStore';
import { CheckoutRequestSchema } from '@/lib/validation/schemas';
import { getUnitPricePaise, sanitizePlainText } from '@/lib/utilities/format';
import type { OrderItemSnapshot } from '@/types/domain';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = CheckoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check your delivery details.', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const session = await getServerSession();
  const guestCartToken = await getGuestCartToken();
  const existingGuestOrderCookie = await getGuestOrderToken();
  const cartKey = session
    ? `owner:${session.userId}`
    : guestCartToken
      ? `guest:${sha256Hex(guestCartToken)}`
      : null;

  const outcome = mutateLocalDb((db) => {
    const liveProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
    const cart = cartKey ? db.carts.find((c) => c.key === cartKey) : undefined;
    const requestedItems = parsed.data.items ?? cart?.items ?? [];

    if (requestedItems.length === 0) {
      return { error: 'Your cart is empty.', status: 400 as const };
    }

    // Recompute strictly from live server catalog (never trust client-supplied prices/totals)
    const summary = buildCartSummary(requestedItems, liveProducts);
    const availableLines = summary.lines.filter((l) => l.available);

    if (availableLines.length === 0) {
      return {
        error: 'No available items in your cart. Remove out-of-stock items to continue.',
        status: 400 as const,
      };
    }

    if (summary.hasUnavailableItems) {
      return {
        error:
          'Some items in your cart are currently unavailable or out of stock. Please update your cart before placing your order.',
        status: 409 as const,
      };
    }

    // Verify exact live stock quantity for every line BEFORE deducting
    for (const line of availableLines) {
      const product = liveProducts.find((p) => p.id === line.productId)!;
      const variant = product.variants.find((v) => v.id === line.variantId)!;
      if (variant.stockQty < line.quantity) {
        return {
          error: `Only ${variant.stockQty} left in stock for ${product.name} (${variant.name}).`,
          status: 409 as const,
        };
      }
    }

    const orderId = crypto.randomUUID();
    const orderRef = generateOrderRef();
    const now = new Date().toISOString();

    const items: OrderItemSnapshot[] = availableLines.map((line) => {
      const product = liveProducts.find((p) => p.id === line.productId)!;
      const variant = product.variants.find((v) => v.id === line.variantId)!;
      const unitPrice = getUnitPricePaise(product.pricePaise, variant.priceDeltaPaise);

      // Atomically deduct stock quantity
      const sKey = stockKey(product.id, variant.id);
      db.stockOverrides[sKey] = Math.max(0, variant.stockQty - line.quantity);

      return {
        id: crypto.randomUUID(),
        productId: product.id,
        variantId: variant.id,
        productNameSnapshot: product.name,
        variantNameSnapshot: variant.name,
        skuSnapshot: variant.sku,
        unitPricePaiseSnapshot: unitPrice,
        quantity: line.quantity,
        lineTotalPaise: unitPrice * line.quantity,
      };
    });

    const guestSecret = session ? null : generateSecureToken();

    db.orders.push({
      id: orderId,
      orderRef,
      ownerId: session?.userId ?? null,
      isUserDeleted: false,
      guestOrderSecretHash: guestSecret?.hash ?? null,
      guestTokenExpiresAt: guestSecret
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        : null,
      status: 'placed',
      isDemoOrder: true,
      paymentStatus: 'demo_not_collected',
      subtotalPaise: summary.subtotalPaise,
      shippingPaise: summary.shippingPaise,
      taxPaise: summary.taxPaise,
      totalPaise: summary.totalPaise,
      currency: 'INR',
      delivery: sanitizeDelivery(parsed.data.delivery),
      notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes, 400) : undefined,
      items,
      createdAt: now,
      updatedAt: now,
    });

    if (cart && !parsed.data.items) {
      cart.items = [];
      cart.updatedAt = now;
    }

    return {
      status: 201 as const,
      orderId,
      orderRef,
      guestOrderRaw: guestSecret?.raw,
    };
  });

  if ('error' in outcome) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }

  const res = NextResponse.json(
    {
      orderId: outcome.orderId,
      orderRef: outcome.orderRef,
      paymentStatus: 'demo_not_collected',
    },
    { status: 201 },
  );

  if (outcome.guestOrderRaw) {
    // Append to multi-order guest receipt cookie (preserves up to 20 recent guest orders!)
    const nextCookieVal = appendGuestOrderReceipt(
      existingGuestOrderCookie,
      outcome.orderId,
      outcome.guestOrderRaw,
    );
    res.cookies.set(GUEST_ORDER_COOKIE, nextCookieVal, cookieOptions(30 * 24 * 60 * 60));
  }
  return res;
}
