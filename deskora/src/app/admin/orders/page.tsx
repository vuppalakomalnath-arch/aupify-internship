'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Package, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { cn, formatINR, stockStatusLabel } from '@/lib/utilities/format';
import type { OrderRecord, OrderStatus } from '@/types/domain';

interface InventoryRow {
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  variantName: string;
  sku: string;
  stockQty: number;
  stockStatus: string;
}

interface AdminMetrics {
  totalOrders: number;
  placed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  grossPaise: number;
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function AdminOrdersDashboard() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [tab, setTab] = useState<'orders' | 'inventory'>('orders');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [authError, setAuthError] = useState<'unauth' | 'forbidden' | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/orders', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthError('unauth');
        return;
      }
      if (res.status === 403) {
        setAuthError('forbidden');
        return;
      }
      if (!res.ok) throw new Error('Could not load dashboard.');
      const data = (await res.json()) as {
        orders: OrderRecord[];
        inventory: InventoryRow[];
        metrics: AdminMetrics;
      };
      setOrders(data.orders);
      setInventory(data.inventory);
      setMetrics(data.metrics);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Load failed.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void (async () => {
      await loadData();
    })();
  }, []);

  async function transitionOrder(orderId: string, nextStatus: OrderStatus) {
    setFeedback(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedback(body.error ?? 'Status update failed.');
      return;
    }
    setFeedback(
      nextStatus === 'cancelled'
        ? 'Order cancelled and inventory restored.'
        : `Order moved to "${nextStatus}".`,
    );
    await loadData();
  }

  async function updateStock(row: InventoryRow, nextQty: number) {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: row.productId,
        variantId: row.variantId,
        stockQty: Math.max(0, Math.min(999, nextQty)),
      }),
    });
    if (res.ok) {
      setFeedback(`Updated stock for ${row.sku} to ${nextQty}.`);
      await loadData();
    }
  }

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderRef.toLowerCase().includes(q) ||
        o.delivery.name.toLowerCase().includes(q) ||
        o.delivery.email.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const filteredInventory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((r) => {
      if (!q) return true;
      return (
        r.productName.toLowerCase().includes(q) ||
        r.variantName.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q)
      );
    });
  }, [inventory, search]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading order management dashboard…
      </div>
    );
  }

  if (authError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[var(--accent)]" />
        <h1 className="mt-4 font-serif text-3xl font-medium text-[var(--ink)]">
          Admin access required
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          {authError === 'unauth'
            ? 'Sign in with your configured admin account email (default: admin@deskora.space, override via DESKORA_ADMIN_EMAIL) to manage orders and inventory.'
            : 'Your current account does not have admin privileges for order management.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/account?tab=signin"
            className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go to Log in
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[var(--border-strong)] px-6 py-2.5 text-sm font-medium text-[var(--ink)]"
          >
            Back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Operations
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
            Order &amp; Inventory Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Total', metrics.totalOrders],
            ['Placed', metrics.placed],
            ['Processing', metrics.processing],
            ['Shipped', metrics.shipped],
            ['Delivered', metrics.delivered],
            ['Order Value', formatINR(metrics.grossPaise)],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
            >
              <p className="text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
                {label}
              </p>
              <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[var(--ink)]">
                {val}
              </p>
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]"
        >
          {feedback}
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-full bg-[var(--bg-subtle)] p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={cn(
              'rounded-full px-4 py-1.5',
              tab === 'orders'
                ? 'bg-[var(--bg-elevated)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--ink-muted)]',
            )}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={cn(
              'rounded-full px-4 py-1.5',
              tab === 'inventory'
                ? 'bg-[var(--bg-elevated)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--ink-muted)]',
            )}
          >
            Live Stock ({inventory.length})
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === 'orders' ? 'Search order ref or email…' : 'Search product or SKU…'}
            className="w-full rounded-full border border-[var(--border-strong)] bg-white py-2 pl-9 pr-4 text-xs"
          />
        </div>
      </div>

      {tab === 'orders' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium capitalize',
                  statusFilter === st
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)]',
                )}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-12 text-center">
              <Package className="mx-auto h-8 w-8 text-[var(--ink-subtle)]" />
              <p className="mt-3 text-sm text-[var(--ink-muted)]">No matching orders found.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-sm font-semibold text-[var(--accent)] hover:underline"
                      >
                        {order.orderRef}
                      </Link>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase',
                          order.status === 'cancelled'
                            ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
                            : order.status === 'delivered'
                              ? 'bg-[var(--success-bg)] text-[var(--success)]'
                              : 'bg-[var(--accent-soft)] text-[var(--accent)]',
                        )}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink)]">
                      {order.delivery.name} · {order.delivery.email} · {order.delivery.city}
                    </p>
                    <p className="text-[11px] text-[var(--ink-subtle)]">
                      {new Date(order.createdAt).toLocaleString('en-IN')} · {order.items.length}{' '}
                      line(s)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-base font-semibold tabular-nums text-[var(--ink)]">
                      {formatINR(order.totalPaise)}
                    </span>
                    {TRANSITIONS[order.status].map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() => void transitionOrder(order.id, next)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize',
                          next === 'cancelled'
                            ? 'border border-[var(--danger)]/40 text-[var(--danger)] hover:bg-[var(--danger-bg)]'
                            : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]',
                        )}
                      >
                        {next === 'cancelled' ? 'Cancel' : `Mark ${next}`}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--bg-subtle)] text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Finish</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Stock Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredInventory.map((row) => (
                <tr key={row.variantId}>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--ink-subtle)]">
                    {row.sku}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">{row.productName}</td>
                  <td className="px-4 py-3 text-[var(--ink-muted)]">{row.variantName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-medium',
                        row.stockStatus === 'out_of_stock'
                          ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
                          : row.stockStatus === 'low_stock'
                            ? 'bg-[var(--warn-bg)] text-[var(--warn)]'
                            : 'bg-[var(--success-bg)] text-[var(--success)]',
                      )}
                    >
                      {stockStatusLabel(row.stockStatus)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease stock for ${row.sku}`}
                        onClick={() => void updateStock(row, row.stockQty - 1)}
                        className="h-7 w-7 rounded border border-[var(--border-strong)] bg-white"
                      >
                        −
                      </button>
                      <span className="min-w-[2rem] text-center font-semibold tabular-nums">
                        {row.stockQty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase stock for ${row.sku}`}
                        onClick={() => void updateStock(row, row.stockQty + 1)}
                        className="h-7 w-7 rounded border border-[var(--border-strong)] bg-white"
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
