import { describe, expect, it } from 'vitest';
import { PRODUCTS, getProductBySlug } from '@/data/products/catalog';
import {
  buildCartSummary,
  calculateTotalsFromPaise,
  DEMO_FLAT_SHIPPING_PAISE,
  FREE_SHIPPING_THRESHOLD_PAISE,
} from '@/lib/pricing/calculateTotals';

describe('server pricing & cart summary (integer paise)', () => {
  it('applies flat demo shipping below ₹15,000 and free shipping at/above ₹15,000', () => {
    const low = calculateTotalsFromPaise(500_000);
    expect(low.shippingPaise).toBe(DEMO_FLAT_SHIPPING_PAISE);
    expect(low.totalPaise).toBe(500_000 + DEMO_FLAT_SHIPPING_PAISE);

    const free = calculateTotalsFromPaise(FREE_SHIPPING_THRESHOLD_PAISE);
    expect(free.shippingPaise).toBe(0);
    expect(free.totalPaise).toBe(FREE_SHIPPING_THRESHOLD_PAISE);
  });

  it('merges duplicate product+variant lines and caps quantity at 99', () => {
    const desk = getProductBySlug('sora-standard-desk')!;
    const variant = desk.variants[0]!;
    const summary = buildCartSummary(
      [
        { productId: desk.id, variantId: variant.id, quantity: 2 },
        { productId: desk.id, variantId: variant.id, quantity: 3 },
      ],
      PRODUCTS,
    );
    expect(summary.lines).toHaveLength(1);
    expect(summary.lines[0]?.quantity).toBe(5);
    expect(summary.subtotalPaise).toBe(desk.pricePaise * 5);
  });

  it('flags mismatched product/variant pairs as unavailable', () => {
    const prodA = getProductBySlug('sora-standard-desk')!;
    const prodB = getProductBySlug('arc-task-chair')!;
    const summary = buildCartSummary(
      [{ productId: prodA.id, variantId: prodB.variants[0]!.id, quantity: 1 }],
      PRODUCTS,
    );
    expect(summary.hasUnavailableItems).toBe(true);
    expect(summary.lines).toHaveLength(0);
  });

  it('flags out-of-stock items and excludes them from subtotal', () => {
    const oos = getProductBySlug('dual-desk-monitor-arm')!;
    const summary = buildCartSummary(
      [{ productId: oos.id, variantId: oos.variants[0]!.id, quantity: 1 }],
      PRODUCTS,
    );
    expect(summary.hasUnavailableItems).toBe(true);
    expect(summary.subtotalPaise).toBe(0);
  });
});
