'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Mail, XCircle } from 'lucide-react';
import { cn, formatINR } from '@/lib/utilities/format';
import type { OrderRecord, OrderStatus } from '@/types/domain';

const STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: 'placed', label: 'Placed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${params.orderId}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Order not found or you do not have access.');
        const data = (await res.json()) as { order: OrderRecord };
        setOrder(data.order);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load order.'))
      .finally(() => setLoading(false));
  }, [params.orderId]);

  async function handleCancel() {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      const body = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !body.order) throw new Error(body.error ?? 'Could not cancel order.');
      setOrder(body.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancel failed.');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading order details…
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">Order unavailable</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">{error}</p>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View my orders
        </Link>
      </div>
    );
  }

  const activeIndex = STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-start gap-3">
          {isCancelled ? (
            <XCircle className="mt-1 h-6 w-6 text-[var(--danger)]" />
          ) : (
            <CheckCircle2 className="mt-1 h-6 w-6 text-[var(--accent)]" />
          )}
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              {isCancelled ? 'Order Cancelled · Stock Restored' : 'Order Confirmed · No online charge'}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-medium text-[var(--ink)] sm:text-3xl">
              {order.orderRef}
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-subtle)]">
              Placed {new Date(order.createdAt).toLocaleString('en-IN')} · Status:{' '}
              <strong className="uppercase text-[var(--ink)]">{order.status}</strong>
            </p>
          </div>
        </div>

        {order.status === 'placed' && (
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancel}
            className="rounded-full border border-[var(--danger)]/40 px-4 py-2 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-bg)]"
          >
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </button>
        )}
      </div>

      {/* Status Tracker Stepper */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
          Order Status
        </h2>
        {isCancelled ? (
          <p className="mt-3 rounded-lg bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
            This order has been cancelled and reserved inventory has been returned to stock.
          </p>
        ) : (
          <ol className="mt-4 grid grid-cols-4 gap-2 sm:gap-4" aria-label="Order progress">
            {STEPS.map((step, idx) => {
              const reached = idx <= activeIndex;
              return (
                <li key={step.key} className="space-y-2">
                  <div
                    className={cn(
                      'h-2 w-full rounded-full transition',
                      reached ? 'bg-[var(--accent)]' : 'bg-[var(--border)]',
                    )}
                  />
                  <p
                    className={cn(
                      'text-xs font-medium',
                      reached ? 'text-[var(--accent)]' : 'text-[var(--ink-subtle)]',
                    )}
                  >
                    {step.label}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-muted)]">
          <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-subtle)]" />
          <span>
            Email receipts are not sent automatically in this environment — keep your reference{' '}
            <strong className="font-mono text-[var(--ink)]">{order.orderRef}</strong> or check{' '}
            <Link href="/account/orders" className="underline">
              Order History
            </Link>
            .
          </span>
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-[var(--danger-bg)] px-4 py-2.5 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <h2 className="font-serif text-xl font-medium text-[var(--ink)]">Item snapshots</h2>
        <p className="mt-1 text-xs text-[var(--ink-subtle)]">
          Names, SKUs, and INR prices are frozen as of order creation.
        </p>
        <ul className="mt-4 divide-y divide-[var(--border)] text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-[var(--ink)]">
                  {item.quantity} × {item.productNameSnapshot}
                </p>
                <p className="font-mono text-[11px] text-[var(--ink-subtle)]">
                  {item.variantNameSnapshot ?? 'Standard'} · {item.skuSnapshot}
                </p>
              </div>
              <span className="shrink-0 tabular-nums font-medium">{formatINR(item.lineTotalPaise)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--ink-muted)]">Subtotal</dt>
            <dd className="tabular-nums">{formatINR(order.subtotalPaise)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--ink-muted)]">Shipping</dt>
            <dd className="tabular-nums">
              {order.shippingPaise === 0 ? 'Free' : formatINR(order.shippingPaise)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatINR(order.totalPaise)}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-sm text-[var(--ink-muted)]">
        <h2 className="font-serif text-lg font-medium text-[var(--ink)]">Delivery snapshot</h2>
        <p className="mt-2 font-medium text-[var(--ink)]">{order.delivery.name}</p>
        <p>{order.delivery.addressLine1}</p>
        {order.delivery.addressLine2 && <p>{order.delivery.addressLine2}</p>}
        <p>
          {order.delivery.city}, {order.delivery.state} {order.delivery.postalCode}
        </p>
        <p className="mt-1 text-xs">
          {order.delivery.email} · {order.delivery.phone}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/account/orders"
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Order history
        </Link>
        <Link
          href="/shop"
          className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
        >
          Continue browsing
        </Link>
      </div>
    </div>
  );
}
