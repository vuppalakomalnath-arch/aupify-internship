'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatINR } from '@/lib/utilities/format';
import type { OrderRecord } from '@/types/domain';

export default function OrdersHistoryPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);

  useEffect(() => {
    fetch('/api/orders', { cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401) {
          setRequiresAuth(true);
          return;
        }
        const data = (await res.json()) as { orders: OrderRecord[] };
        setOrders(data.orders ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading orders…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Orders
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
            Order History
          </h1>
        </div>
        <Link href="/account" className="text-xs font-medium text-[var(--accent)] hover:underline">
          ← Back to account
        </Link>
      </div>

      {requiresAuth ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center">
          <p className="text-sm text-[var(--ink-muted)]">
            Sign in to view your full order history.
          </p>
          <Link
            href="/account"
            className="mt-5 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Sign in / Create account
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center">
          <p className="text-sm text-[var(--ink-muted)]">No orders yet.</p>
          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Shop catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--accent)]"
            >
              <div>
                <p className="font-mono text-sm font-semibold text-[var(--ink)]">
                  {order.orderRef}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-subtle)]">
                  {new Date(order.createdAt).toLocaleString('en-IN')} · {order.items.length} item(s)
                  · No online charge
                </p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium uppercase text-[var(--accent)]">
                  {order.status}
                </span>
                <p className="mt-1.5 text-base font-semibold tabular-nums">
                  {formatINR(order.totalPaise)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
