import type { CartItemInput, CartLineView, CartSummary, Product } from '@/types/domain';
import { getUnitPricePaise } from '@/lib/utilities/format';

export const FREE_SHIPPING_THRESHOLD_PAISE = 1_500_000; // ₹15,000
export const DEMO_FLAT_SHIPPING_PAISE = 29_900; // ₹299

export function calculateTotalsFromPaise(subtotalPaise: number): {
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  freeShippingThresholdPaise: number;
} {
  const safeSubtotal = Math.max(0, Math.round(subtotalPaise));
  const shippingPaise =
    safeSubtotal === 0 || safeSubtotal >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : DEMO_FLAT_SHIPPING_PAISE;
  const taxPaise = 0; // Sample catalog prices are displayed GST-inclusive for transparent demo totals.
  return {
    subtotalPaise: safeSubtotal,
    shippingPaise,
    taxPaise,
    totalPaise: safeSubtotal + shippingPaise + taxPaise,
    freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
  };
}

export function buildCartSummary(items: CartItemInput[], products: Product[]): CartSummary {
  const productById = new Map(products.map((p) => [p.id, p]));
  const merged = new Map<string, CartItemInput>();

  for (const item of items) {
    const key = `${item.productId}::${item.variantId}`;
    const existing = merged.get(key);
    const nextQty = Math.min(99, Math.max(1, (existing?.quantity ?? 0) + item.quantity));
    merged.set(key, {
      productId: item.productId,
      variantId: item.variantId,
      quantity: nextQty,
    });
  }

  const lines: CartLineView[] = [];
  let subtotalPaise = 0;
  let itemCount = 0;
  let hasUnavailableItems = false;

  for (const entry of merged.values()) {
    const product = productById.get(entry.productId);
    const variant = product?.variants.find((v) => v.id === entry.variantId);
    if (!product || !variant) {
      hasUnavailableItems = true;
      continue;
    }

    const available =
      product.isPublished &&
      product.stockStatus !== 'out_of_stock' &&
      variant.stockStatus !== 'out_of_stock' &&
      variant.stockQty > 0;

    if (!available) hasUnavailableItems = true;

    const unitPricePaise = getUnitPricePaise(product.pricePaise, variant.priceDeltaPaise);
    const lineTotalPaise = unitPricePaise * entry.quantity;
    if (available) {
      subtotalPaise += lineTotalPaise;
    }
    itemCount += entry.quantity;

    lines.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: variant.id,
      variantName: variant.name,
      colorHex: variant.colorHex,
      sku: variant.sku,
      thumbnailUrl: product.asset.thumbnailUrl,
      unitPricePaise,
      quantity: entry.quantity,
      lineTotalPaise,
      stockStatus:
        variant.stockStatus === 'out_of_stock' ? 'out_of_stock' : product.stockStatus,
      available,
    });
  }

  const totals = calculateTotalsFromPaise(subtotalPaise);

  return {
    lines,
    itemCount,
    ...totals,
    hasUnavailableItems,
  };
}
