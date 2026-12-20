'use client';

import Link from 'next/link';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/components/shared/CartProvider';
import { formatINR } from '@/lib/utilities/format';

export default function CartPage() {
  const { cart, loading, error, updateQuantity, removeItem } = useCart();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading your cart…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">Your Cart</h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        Prices are calculated in INR with inclusive taxes.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      {cart.lines.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-12 text-center">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">Your cart is empty</h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Explore products or build a complete workspace in 3D Studio to add items together.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Browse catalog
            </Link>
            <Link
              href="/workspace/discover"
              className="rounded-full border border-[var(--border-strong)] px-6 py-2.5 text-sm font-medium text-[var(--ink)]"
            >
              Design My Workspace
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.hasUnavailableItems && (
              <div className="flex items-start gap-2 rounded-xl bg-[var(--warn-bg)] px-4 py-3 text-xs text-[var(--warn)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  One or more items in your cart are currently out of stock. Remove them before
                  placing your order.
                </span>
              </div>
            )}

            {cart.lines.map((line) => (
              <div
                key={`${line.productId}-${line.variantId}`}
                className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={line.thumbnailUrl}
                  alt={line.productName}
                  className="h-24 w-full rounded-lg bg-[var(--bg-subtle)] object-cover sm:w-28"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/products/${line.productSlug}`}
                    className="text-sm font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    {line.productName}
                  </Link>
                  <p className="flex items-center gap-1.5 text-xs text-[var(--ink-subtle)]">
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: line.colorHex }}
                    />
                    {line.variantName} · {line.sku}
                  </p>
                  {!line.available && (
                    <p className="text-xs font-medium text-[var(--danger)]">
                      Currently out of stock — excluded from subtotal
                    </p>
                  )}
                  <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                    Unit: {formatINR(line.unitPricePaise)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${line.productName}`}
                      onClick={() =>
                        updateQuantity(line.productId, line.variantId, line.quantity - 1)
                      }
                      className="px-2.5 py-1.5 hover:text-[var(--accent)]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-xs font-semibold tabular-nums">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${line.productName}`}
                      onClick={() =>
                        updateQuantity(
                          line.productId,
                          line.variantId,
                          Math.min(99, line.quantity + 1),
                        )
                      }
                      className="px-2.5 py-1.5 hover:text-[var(--accent)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {formatINR(line.lineTotalPaise)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${line.productName}`}
                      onClick={() => removeItem(line.productId, line.variantId)}
                      className="text-[var(--ink-subtle)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-4">
            <h2 className="font-serif text-xl font-medium text-[var(--ink)]">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Subtotal ({cart.itemCount} items)</dt>
                <dd className="tabular-nums font-medium">{formatINR(cart.subtotalPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Shipping</dt>
                <dd className="tabular-nums font-medium">
                  {cart.shippingPaise === 0 ? 'Free' : formatINR(cart.shippingPaise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-3 text-base font-semibold">
                <dt>Total (GST incl.)</dt>
                <dd className="tabular-nums">{formatINR(cart.totalPaise)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] text-[var(--ink-subtle)]">
              Free shipping at {formatINR(cart.freeShippingThresholdPaise)}+. No card payment is charged online.
            </p>
            {cart.hasUnavailableItems ? (
              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  disabled
                  className="block w-full cursor-not-allowed rounded-full bg-[var(--border-strong)] px-5 py-3 text-center text-sm font-semibold text-white opacity-75"
                >
                  Continue to order details
                </button>
                <p className="text-center text-xs font-medium text-[var(--danger)]">
                  Remove out-of-stock items above to continue.
                </p>
              </div>
            ) : (
              <Link
                href="/checkout"
                className="mt-5 block w-full rounded-full bg-[var(--accent)] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
              >
                Continue to order details
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
