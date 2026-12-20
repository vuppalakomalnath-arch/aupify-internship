'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Box, Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/shared/CartProvider';
import { PENDING_STUDIO_KEY } from '@/features/recommendations/RecommendationsView';
import {
  cn,
  formatDimensionsCm,
  formatINR,
  getUnitPricePaise,
  stockStatusLabel,
} from '@/lib/utilities/format';
import type { Product } from '@/types/domain';

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0]!;
  const [selectedVariantId, setSelectedVariantId] = useState(defaultVariant.id);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;
  const unitPrice = getUnitPricePaise(product.pricePaise, variant.priceDeltaPaise);
  const isAvailable =
    product.stockStatus !== 'out_of_stock' &&
    variant.stockStatus !== 'out_of_stock' &&
    variant.stockQty > 0;

  async function handleAddToCart() {
    setAdding(true);
    setAdded(false);
    const ok = await addToCart({
      productId: product.id,
      variantId: variant.id,
      quantity,
    });
    setAdding(false);
    if (ok) setAdded(true);
  }

  function handleOpenInStudio() {
    const wsId = `item-${product.slug}-${Date.now()}`;
    const ws = {
      schemaVersion: 1 as const,
      workspaceId: wsId,
      name: `Setup with ${product.name.split('(')[0]?.trim() ?? product.name}`,
      themeKey: 'minimal' as const,
      handedness: 'right-handed' as const,
      items: [
        {
          instanceKey: `${product.slug}-1`,
          productId: product.id,
          variantId: variant.id,
          position: product.asset.defaultPos,
          rotation: product.asset.defaultRot,
          scale: 1,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PENDING_STUDIO_KEY, JSON.stringify(ws));
    router.push(`/studio/${wsId}?from=recommendations`);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-3 lg:col-span-7">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.asset.thumbnailUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>
        <p className="text-xs text-[var(--ink-subtle)]">
          Studio product photography · Dimensions measured in centimeters.
        </p>
      </div>

      {/* Purchase & Specs */}
      <div className="space-y-6 lg:col-span-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            {product.categoryName} · {variant.sku}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">
            {product.name}
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-2xl font-semibold tabular-nums text-[var(--ink)]">
              {formatINR(unitPrice)}
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium',
                isAvailable
                  ? 'bg-[var(--success-bg)] text-[var(--success)]'
                  : 'bg-[var(--danger-bg)] text-[var(--danger)]',
              )}
            >
              {stockStatusLabel(variant.stockStatus)}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            {product.description}
          </p>
        </div>

        {/* Finish Variants */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--ink)]">
            Finish: <span className="font-normal text-[var(--ink-muted)]">{variant.name}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={v.id === variant.id}
                onClick={() => {
                  setSelectedVariantId(v.id);
                  setAdded(false);
                }}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                  v.id === variant.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)]',
                )}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/20"
                  style={{ backgroundColor: v.colorHex }}
                />
                {v.name}
                {v.priceDeltaPaise > 0 && (
                  <span className="text-[10px] opacity-75">
                    +{formatINR(v.priceDeltaPaise)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Qty + CTAs */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
            Qty
            <input
              type="number"
              min={1}
              max={99}
              value={quantity}
              onChange={(e) => setQuantity(Math.min(99, Math.max(1, Number(e.target.value) || 1)))}
              className="w-16 rounded-lg border border-[var(--border-strong)] bg-white px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
            />
          </label>
          <button
            type="button"
            disabled={!isAvailable || adding}
            onClick={handleAddToCart}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            {!isAvailable ? 'Out of stock' : adding ? 'Adding…' : added ? 'Added to cart' : 'Add to cart'}
          </button>
        </div>

        {added && (
          <p className="text-xs font-medium text-[var(--success)]">
            Added {quantity} × {product.name} ({variant.name}).{' '}
            <Link href="/cart" className="underline">
              View cart →
            </Link>
          </p>
        )}

        <button
          type="button"
          onClick={handleOpenInStudio}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
        >
          <Box className="h-4 w-4 text-[var(--accent)]" />
          Add to 3D Workspace Studio
        </button>

        {/* Specifications */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
            Dimensions &amp; Specifications
          </h2>
          <dl className="mt-3 divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[var(--ink-muted)]">Dimensions (W × D × H)</dt>
              <dd className="font-mono text-xs text-[var(--ink)]">
                {formatDimensionsCm(product.widthCm, product.depthCm, product.heightCm)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[var(--ink-muted)]">Weight</dt>
              <dd className="font-mono text-xs text-[var(--ink)]">{product.weightKg} kg</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[var(--ink-muted)]">Placement zone</dt>
              <dd className="font-mono text-xs text-[var(--ink)]">{product.asset.placementZone}</dd>
            </div>
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--ink-muted)]">{k}</dt>
                <dd className="text-right text-xs font-medium text-[var(--ink)]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Compatibility Tags */}
        <div className="flex flex-wrap gap-1.5">
          {product.compatibilityTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--ink-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
