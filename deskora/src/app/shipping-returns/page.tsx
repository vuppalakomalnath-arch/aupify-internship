import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping & Returns — DESKORA',
  description: 'Shipping and order cancellation policy for DESKORA.',
};

export default function ShippingReturnsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        Policies
      </p>
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">
        Shipping &amp; Returns
      </h1>
      <div className="space-y-3 text-sm leading-relaxed text-[var(--ink-muted)]">
        <p>
          <strong className="text-[var(--ink)]">Shipping:</strong> Orders with a subtotal of
          ₹15,000 or more qualify for free shipping. Orders below ₹15,000 carry a flat ₹299
          shipping charge shown upfront in your order summary.
        </p>
        <p>
          <strong className="text-[var(--ink)]">Cancellations:</strong> Orders in{' '}
          <code>placed</code> status may be cancelled directly from your order detail page.
        </p>
        <p>
          <strong className="text-[var(--ink)]">Payments:</strong> Payment cards are never
          collected or charged online during order submission.
        </p>
      </div>
    </article>
  );
}
