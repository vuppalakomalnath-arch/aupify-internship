'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatInrMinor } from '@/lib/gamification/engine';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient({
  courseId,
  courseSlug,
  courseTitle,
  priceMinor,
  razorpayMode,
  userName,
  userEmail,
}: {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  priceMinor: number;
  razorpayMode: 'test' | 'live' | 'unconfigured';
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const [idempotencyKey] = useState(() => `chk-${courseId}-${crypto.randomUUID()}`);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function confirmDemoOrder() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, idempotencyKey }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not complete demo order.');
        return;
      }
      router.push(`/learn/${courseSlug}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function payWithRazorpay() {
    setError('');
    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError('Unable to load Razorpay Checkout script. Check your internet connection.');
        return;
      }

      const orderRes = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, idempotencyKey }),
      });
      const orderData = (await orderRes.json()) as {
        keyId?: string;
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        localOrderRef?: string;
        error?: string;
      };
      if (!orderRes.ok || !orderData.keyId || !orderData.razorpayOrderId) {
        setError(orderData.error ?? 'Could not initialize Razorpay order.');
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency ?? 'INR',
        name: 'LUMIO',
        description: courseTitle,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: userName,
          email: userEmail,
        },
        theme: { color: '#ff6b4a' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const verifyData = (await verifyRes.json()) as { error?: string };
          if (!verifyRes.ok) {
            setError(verifyData.error ?? 'Payment verification failed.');
            setLoading(false);
            return;
          }
          router.push(`/learn/${courseSlug}`);
          router.refresh();
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch {
      setError('Unable to reach payment gateway.');
      setLoading(false);
    }
  }

  return (
    <div className="lumio-card mx-auto max-w-lg space-y-5 p-7">
      {razorpayMode === 'test' && (
        <div className="rounded-xl border-2 border-ink bg-teal-soft px-4 py-3 text-xs font-bold text-ink">
          RAZORPAY TEST MODE — Connected with your verified <code>rzp_test_</code> keys. Use
          Razorpay test cards/UPI; no real money is charged.
        </div>
      )}
      {razorpayMode === 'live' && (
        <div className="rounded-xl border-2 border-ink bg-amber-soft px-4 py-3 text-xs font-bold text-ink">
          RAZORPAY LIVE CHECKOUT — Real payments are enabled. Price is verified strictly on the
          server.
        </div>
      )}
      {razorpayMode === 'unconfigured' && (
        <div className="rounded-xl border-2 border-ink bg-amber-soft px-4 py-3 text-xs font-bold text-ink">
          DEMO CHECKOUT — Payment integration is not enabled. No card details are collected and no
          real money is charged.
        </div>
      )}

      <div>
        <h1 className="font-display text-2xl font-extrabold">{courseTitle}</h1>
        <p className="mt-1 text-sm text-muted">
          Price is recalculated strictly on the server from the catalog in integer paise (INR).
        </p>
      </div>
      <div className="flex items-center justify-between border-y-2 border-ink/10 py-4 text-base font-extrabold">
        <span>Total</span>
        <span>{formatInrMinor(priceMinor)}</span>
      </div>
      {error && (
        <p role="alert" className="rounded-xl border-2 border-ink bg-coral/20 px-3 py-2 text-sm font-bold">
          {error}
        </p>
      )}
      {razorpayMode === 'unconfigured' ? (
        <button
          type="button"
          onClick={confirmDemoOrder}
          disabled={loading}
          className="lumio-btn w-full bg-coral py-3 text-sm text-ink"
        >
          {loading ? 'Recording demo order…' : 'Complete Demo Order & Unlock Course'}
        </button>
      ) : (
        <button
          type="button"
          onClick={payWithRazorpay}
          disabled={loading}
          className="lumio-btn w-full bg-coral py-3 text-sm text-ink"
        >
          {loading
            ? 'Opening Razorpay…'
            : `Pay ${formatInrMinor(priceMinor)} with Razorpay${razorpayMode === 'test' ? ' (Test)' : ''}`}
        </button>
      )}
    </div>
  );
}
