'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getProductById } from '@/data/products/catalog';
import { formatINR, getUnitPricePaise } from '@/lib/utilities/format';
import type { SerializedWorkspaceV1 } from '@/types/domain';

export default function SharedWorkspacePage() {
  const params = useParams<{ token: string }>();
  const [workspace, setWorkspace] = useState<SerializedWorkspaceV1 | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/workspaces/shared/${params.token}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('This shared workspace link is invalid or expired.');
        const data = (await res.json()) as { workspace: SerializedWorkspaceV1 };
        setWorkspace(data.workspace);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load workspace.'))
      .finally(() => setLoading(false));
  }, [params.token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading shared workspace…
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">Link unavailable</h1>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">{error}</p>
        <Link
          href="/inspiration"
          className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse starter presets
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        Read-only shared workspace
      </p>
      <h1 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">{workspace.name}</h1>
      <p className="mt-1 text-xs text-[var(--ink-subtle)]">
        Theme: {workspace.themeKey} · Handedness preset: {workspace.handedness} ·{' '}
        {workspace.items.length} items
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {workspace.items.map((item) => {
          const p = getProductById(item.productId);
          const v = p?.variants.find((x) => x.id === item.variantId);
          if (!p || !v) return null;
          return (
            <Link
              key={item.instanceKey}
              href={`/products/${p.slug}`}
              className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 hover:border-[var(--accent)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.asset.thumbnailUrl}
                alt={p.name}
                className="h-16 w-20 rounded bg-[var(--bg-subtle)] object-cover"
              />
              <div>
                <p className="text-xs font-semibold text-[var(--ink)]">{p.name}</p>
                <p className="text-[11px] text-[var(--ink-subtle)]">{v.name}</p>
                <p className="mt-1 text-xs font-medium tabular-nums">
                  {formatINR(getUnitPricePaise(p.pricePaise, v.priceDeltaPaise))}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
