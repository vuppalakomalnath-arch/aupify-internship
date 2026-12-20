import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/products/catalog';
import { buildCartSummary } from '@/lib/pricing/calculateTotals';
import {
  cookieOptions,
  getGuestCartToken,
  getServerSession,
  GUEST_CART_COOKIE,
} from '@/lib/auth/session';
import {
  applyLiveStock,
  generateSecureToken,
  getLiveProducts,
  mutateLocalDb,
  readLocalDb,
  sha256Hex,
} from '@/lib/db/localStore';
import { CartBatchSchema, CartItemInputSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

async function resolveCartOwner(): Promise<{
  key: string;
  ownerId: string | null;
  guestTokenHash: string | null;
  newRawGuestToken?: string;
}> {
  const session = await getServerSession();
  if (session) {
    return { key: `owner:${session.userId}`, ownerId: session.userId, guestTokenHash: null };
  }
  const existing = await getGuestCartToken();
  if (existing) {
    const hash = sha256Hex(existing);
    return { key: `guest:${hash}`, ownerId: null, guestTokenHash: hash };
  }
  const generated = generateSecureToken();
  return {
    key: `guest:${generated.hash}`,
    ownerId: null,
    guestTokenHash: generated.hash,
    newRawGuestToken: generated.raw,
  };
}

function attachGuestCookieIfNeeded(res: NextResponse, raw?: string): NextResponse {
  if (raw) {
    res.cookies.set(GUEST_CART_COOKIE, raw, cookieOptions(30 * 24 * 60 * 60));
  }
  return res;
}

export async function GET() {
  const owner = await resolveCartOwner();
  const db = readLocalDb();
  const liveProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
  const record = db.carts.find((c) => c.key === owner.key);
  const summary = buildCartSummary(record?.items ?? [], liveProducts);
  return attachGuestCookieIfNeeded(NextResponse.json(summary), owner.newRawGuestToken);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const batchParsed = CartBatchSchema.safeParse(body);
  const singleParsed = CartItemInputSchema.safeParse(body);

  const itemsToAdd = batchParsed.success
    ? batchParsed.data.items
    : singleParsed.success
      ? [singleParsed.data]
      : null;

  if (!itemsToAdd) {
    return NextResponse.json({ error: 'Invalid cart item payload.' }, { status: 400 });
  }

  const liveProducts = getLiveProducts(PRODUCTS);
  for (const item of itemsToAdd) {
    const product = liveProducts.find((p) => p.id === item.productId);
    if (!product || !product.isPublished) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 400 });
    }
    const variant = product.variants.find((v) => v.id === item.variantId);
    if (!variant) {
      return NextResponse.json(
        { error: 'Selected variant does not belong to this product.' },
        { status: 400 },
      );
    }
    if (variant.stockStatus === 'out_of_stock' || variant.stockQty < 1) {
      return NextResponse.json(
        { error: `${product.name} (${variant.name}) is currently out of stock.` },
        { status: 409 },
      );
    }
  }

  const owner = await resolveCartOwner();
  const summary = mutateLocalDb((db) => {
    const currentProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
    let cart = db.carts.find((c) => c.key === owner.key);
    if (!cart) {
      cart = {
        key: owner.key,
        ownerId: owner.ownerId,
        guestTokenHash: owner.guestTokenHash,
        expiresAt: owner.guestTokenHash
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          : null,
        items: [],
        updatedAt: new Date().toISOString(),
      };
      db.carts.push(cart);
    }

    for (const incoming of itemsToAdd) {
      const prod = currentProducts.find((p) => p.id === incoming.productId);
      const variant = prod?.variants.find((v) => v.id === incoming.variantId);
      const maxStock = variant ? Math.min(99, Math.max(1, variant.stockQty)) : 99;
      const existing = cart.items.find(
        (i) => i.productId === incoming.productId && i.variantId === incoming.variantId,
      );
      if (existing) {
        existing.quantity = Math.min(maxStock, existing.quantity + incoming.quantity);
      } else {
        cart.items.push({
          ...incoming,
          quantity: Math.min(maxStock, incoming.quantity),
        });
      }
    }
    cart.updatedAt = new Date().toISOString();
    return buildCartSummary(cart.items, currentProducts);
  });

  return attachGuestCookieIfNeeded(NextResponse.json(summary), owner.newRawGuestToken);
}

const PatchSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(0).max(99),
});

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid cart update.' }, { status: 400 });
  }

  const owner = await resolveCartOwner();
  const outcome = mutateLocalDb((db) => {
    const currentProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
    const cart = db.carts.find((c) => c.key === owner.key);
    if (!cart) return { summary: buildCartSummary([], currentProducts) };

    if (parsed.data.quantity === 0) {
      cart.items = cart.items.filter(
        (i) => !(i.productId === parsed.data.productId && i.variantId === parsed.data.variantId),
      );
    } else {
      const target = cart.items.find(
        (i) => i.productId === parsed.data.productId && i.variantId === parsed.data.variantId,
      );
      if (target) {
        const prod = currentProducts.find((p) => p.id === parsed.data.productId);
        const variant = prod?.variants.find((v) => v.id === parsed.data.variantId);
        if (variant && parsed.data.quantity > variant.stockQty) {
          return {
            error: `Only ${variant.stockQty} left in stock for ${prod?.name ?? 'this item'}.`,
            status: 409 as const,
          };
        }
        target.quantity = parsed.data.quantity;
      }
    }
    cart.updatedAt = new Date().toISOString();
    return { summary: buildCartSummary(cart.items, currentProducts) };
  });

  if ('error' in outcome) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }
  return attachGuestCookieIfNeeded(NextResponse.json(outcome.summary), owner.newRawGuestToken);
}

export async function DELETE(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const productId = sp.get('productId');
  const variantId = sp.get('variantId');
  const owner = await resolveCartOwner();

  const summary = mutateLocalDb((db) => {
    const currentProducts = applyLiveStock(PRODUCTS, db.stockOverrides);
    const cart = db.carts.find((c) => c.key === owner.key);
    if (!cart) return buildCartSummary([], currentProducts);
    if (productId && variantId) {
      cart.items = cart.items.filter(
        (i) => !(i.productId === productId && i.variantId === variantId),
      );
    } else {
      cart.items = [];
    }
    cart.updatedAt = new Date().toISOString();
    return buildCartSummary(cart.items, currentProducts);
  });

  return attachGuestCookieIfNeeded(NextResponse.json(summary), owner.newRawGuestToken);
}
