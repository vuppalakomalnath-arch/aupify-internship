'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { formatInrMinor } from '@/lib/gamification/engine';

export function EnrollButton({
  courseId,
  courseSlug,
  priceMinor,
  isAuthenticated,
  alreadyEnrolled,
}: {
  courseId: string;
  courseSlug: string;
  priceMinor: number;
  isAuthenticated: boolean;
  alreadyEnrolled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (alreadyEnrolled) {
    return (
      <Link href={`/learn/${courseSlug}`} className="lumio-btn bg-teal px-6 py-3 text-sm text-white">
        Continue learning →
      </Link>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link href="/login" className="lumio-btn bg-coral px-6 py-3 text-sm text-ink">
        Log in to enroll ({formatInrMinor(priceMinor)})
      </Link>
    );
  }

  if (priceMinor > 0) {
    return (
      <Link
        href={`/checkout/${courseSlug}`}
        className="lumio-btn bg-coral px-6 py-3 text-sm text-ink"
      >
        Enroll Now ({formatInrMinor(priceMinor)})
      </Link>
    );
  }

  async function enrollFree() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not enroll.');
        return;
      }
      router.push(`/learn/${courseSlug}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={enrollFree}
        disabled={loading}
        className="lumio-btn bg-coral px-6 py-3 text-sm text-ink"
      >
        {loading ? 'Enrolling…' : 'Enroll for Free →'}
      </button>
      {error && (
        <p role="alert" className="text-xs font-bold text-ink">
          {error}
        </p>
      )}
    </div>
  );
}
