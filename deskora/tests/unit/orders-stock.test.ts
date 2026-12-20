import { describe, expect, it } from 'vitest';
import { PRODUCTS, getProductBySlug } from '@/data/products/catalog';
import {
  appendGuestOrderReceipt,
  applyLiveStock,
  canAdminTransition,
  MAX_GUEST_RECEIPTS,
  parseGuestOrderReceipts,
  restoreOrderStock,
  stockKey,
  type LocalDatabase,
} from '@/lib/db/localStore';

describe('live stock tracking, multi-order guest cookies & admin transitions', () => {
  it('applies live stock overrides and marks 0 qty out_of_stock and <=5 low_stock', () => {
    const desk = getProductBySlug('sora-standard-desk')!;
    const v0 = desk.variants[0]!;
    const v1 = desk.variants[1]!;

    const updated = applyLiveStock(PRODUCTS, {
      [stockKey(desk.id, v0.id)]: 0,
      [stockKey(desk.id, v1.id)]: 3,
    });
    const liveDesk = updated.find((p) => p.id === desk.id)!;
    expect(liveDesk.variants.find((v) => v.id === v0.id)?.stockStatus).toBe('out_of_stock');
    expect(liveDesk.variants.find((v) => v.id === v1.id)?.stockStatus).toBe('low_stock');
  });

  it('restores deducted stock cleanly when an order is cancelled', () => {
    const desk = getProductBySlug('kono-compact-desk')!;
    const variant = desk.variants[0]!;
    const db: LocalDatabase = {
      schemaVersion: 1,
      users: [],
      carts: [],
      orders: [],
      workspaces: [],
      stockOverrides: { [stockKey(desk.id, variant.id)]: 10 },
    };
    restoreOrderStock(db, PRODUCTS, [
      { productId: desk.id, variantId: variant.id, quantity: 3 },
    ]);
    expect(db.stockOverrides[stockKey(desk.id, variant.id)]).toBe(13);
  });

  it('stores and parses multiple guest order receipts up to MAX_GUEST_RECEIPTS', () => {
    let cookie = '';
    for (let i = 1; i <= MAX_GUEST_RECEIPTS + 5; i++) {
      cookie = appendGuestOrderReceipt(cookie, `order-${i}`, `secret-token-value-${String(i).padStart(4, '0')}`);
    }
    const parsed = parseGuestOrderReceipts(cookie);
    expect(parsed).toHaveLength(MAX_GUEST_RECEIPTS);
    expect(parsed[0]?.orderId).toBe(`order-${MAX_GUEST_RECEIPTS + 5}`);
  });

  it('enforces valid admin order state transitions', () => {
    expect(canAdminTransition('placed', 'processing')).toBe(true);
    expect(canAdminTransition('placed', 'cancelled')).toBe(true);
    expect(canAdminTransition('processing', 'shipped')).toBe(true);
    expect(canAdminTransition('shipped', 'delivered')).toBe(true);
    expect(canAdminTransition('placed', 'delivered')).toBe(false);
    expect(canAdminTransition('delivered', 'cancelled')).toBe(false);
    expect(canAdminTransition('cancelled', 'processing')).toBe(false);
  });
});
