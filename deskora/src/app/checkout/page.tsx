'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Info } from 'lucide-react';
import { useCart } from '@/components/shared/CartProvider';
import { DeliveryAddressSchema } from '@/lib/validation/schemas';
import { formatINR } from '@/lib/utilities/format';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, refreshCart } = useCart();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = DeliveryAddressSchema.safeParse({
      name: form.name,
      email: form.email,
      phone: form.phone,
      addressLine1: form.addressLine1,
      addressLine2: form.addressLine2 || undefined,
      city: form.city,
      state: form.state,
      postalCode: form.postalCode,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your delivery details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          delivery: parsed.data,
          notes: form.notes || undefined,
        }),
      });
      const body = (await res.json()) as { orderId?: string; error?: string };
      if (!res.ok || !body.orderId) {
        throw new Error(body.error ?? 'Could not place your order.');
      }
      await refreshCart();
      router.push(`/orders/${body.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">Cart is empty</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Add items to your cart before entering delivery details.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--accent-soft)]/60 px-5 py-4 text-sm text-[var(--ink)]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
        <div>
          <p className="font-semibold">No online payment required</p>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Enter your delivery details below to create an order request. Card numbers and CVVs are never collected.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-7"
        >
          <h1 className="font-serif text-2xl font-medium text-[var(--ink)]">
            Delivery details
          </h1>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-xs font-medium">Full name *</label>
              <input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-medium">Email *</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-xs font-medium">Phone *</label>
              <input
                id="phone"
                required
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="postalCode" className="block text-xs font-medium">PIN / Postal code *</label>
              <input
                id="postalCode"
                required
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="address1" className="block text-xs font-medium">Address line 1 *</label>
            <input
              id="address1"
              required
              value={form.addressLine1}
              onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="address2" className="block text-xs font-medium">Address line 2 (optional)</label>
            <input
              id="address2"
              value={form.addressLine2}
              onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="block text-xs font-medium">City *</label>
              <input
                id="city"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="state" className="block text-xs font-medium">State *</label>
              <input
                id="state"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-xs font-medium">Delivery notes (optional)</label>
            <textarea
              id="notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-4 py-2.5 text-sm text-[var(--danger)]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || cart.hasUnavailableItems}
            className="w-full rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {submitting ? 'Confirming order…' : 'Place order'}
          </button>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-5">
          <h2 className="font-serif text-xl font-medium text-[var(--ink)]">Summary</h2>
          <ul className="divide-y divide-[var(--border)] text-xs">
            {cart.lines.map((line) => (
              <li
                key={`${line.productId}-${line.variantId}`}
                className="flex justify-between gap-2 py-2.5"
              >
                <div>
                  <p className="font-medium text-[var(--ink)]">
                    {line.quantity} × {line.productName}
                  </p>
                  <p className="text-[var(--ink-subtle)]">{line.variantName}</p>
                </div>
                <span className="shrink-0 tabular-nums font-medium">
                  {formatINR(line.lineTotalPaise)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-[var(--border)] pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Subtotal</dt>
              <dd className="tabular-nums">{formatINR(cart.subtotalPaise)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Shipping</dt>
              <dd className="tabular-nums">
                {cart.shippingPaise === 0 ? 'Free' : formatINR(cart.shippingPaise)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatINR(cart.totalPaise)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
