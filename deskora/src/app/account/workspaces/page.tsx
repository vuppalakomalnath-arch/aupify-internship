'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Copy, Edit3, Share2, ShoppingBag, Trash2 } from 'lucide-react';
import { getProductById } from '@/data/products/catalog';
import {
  deleteGuestWorkspace,
  duplicateGuestWorkspace,
  listGuestWorkspaces,
  renameGuestWorkspace,
} from '@/features/workspace-studio/serialization/workspaceStorage';
import { useCart } from '@/components/shared/CartProvider';
import { formatINR, getUnitPricePaise } from '@/lib/utilities/format';
import type { SerializedWorkspaceV1 } from '@/types/domain';

function estimateTotalPaise(ws: SerializedWorkspaceV1): number {
  return ws.items.reduce((sum, item) => {
    const p = getProductById(item.productId);
    const v = p?.variants.find((x) => x.id === item.variantId);
    if (!p || !v) return sum;
    return sum + getUnitPricePaise(p.pricePaise, v.priceDeltaPaise);
  }, 0);
}

export default function SavedWorkspacesPage() {
  const { addBatchToCart } = useCart();
  const [guestList, setGuestList] = useState<SerializedWorkspaceV1[]>([]);
  const [cloudList, setCloudList] = useState<SerializedWorkspaceV1[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  async function reload() {
    setGuestList(listGuestWorkspaces());
    try {
      const res = await fetch('/api/workspaces', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { workspaces: SerializedWorkspaceV1[] };
        setCloudList(data.workspaces ?? []);
        setSignedIn(true);
      } else {
        setSignedIn(false);
        setCloudList([]);
      }
    } catch {
      setSignedIn(false);
    }
  }

  useEffect(() => {
    let active = true;
    const load = async () => {
      const localItems = listGuestWorkspaces();
      try {
        const res = await fetch('/api/workspaces', { cache: 'no-store' });
        if (!active) return;
        setGuestList(localItems);
        if (res.ok) {
          const data = (await res.json()) as { workspaces: SerializedWorkspaceV1[] };
          setCloudList(data.workspaces ?? []);
          setSignedIn(true);
        } else {
          setSignedIn(false);
          setCloudList([]);
        }
      } catch {
        if (!active) return;
        setGuestList(localItems);
        setSignedIn(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleAddCart(ws: SerializedWorkspaceV1) {
    const ok = await addBatchToCart(
      ws.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: 1 })),
    );
    setNotice(ok ? `Added ${ws.items.length} items from "${ws.name}" to cart.` : 'Could not add items.');
  }

  function handleGuestRename(ws: SerializedWorkspaceV1) {
    const next = window.prompt('Rename workspace:', ws.name);
    if (!next?.trim()) return;
    renameGuestWorkspace(ws.workspaceId, next);
    setGuestList(listGuestWorkspaces());
  }

  function handleGuestDelete(ws: SerializedWorkspaceV1) {
    if (!window.confirm(`Delete "${ws.name}"? This cannot be undone.`)) return;
    deleteGuestWorkspace(ws.workspaceId);
    setGuestList(listGuestWorkspaces());
    setNotice(`Deleted "${ws.name}".`);
  }

  async function handleCloudDelete(ws: SerializedWorkspaceV1) {
    if (!window.confirm(`Delete "${ws.name}" from your account?`)) return;
    const res = await fetch(`/api/workspaces/${ws.workspaceId}`, { method: 'DELETE' });
    if (res.ok) {
      await reload();
      setNotice(`Deleted "${ws.name}" from your account.`);
    }
  }

  async function handleCloudShare(ws: SerializedWorkspaceV1) {
    const res = await fetch(`/api/workspaces/${ws.workspaceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enableShare: true }),
    });
    if (res.ok) {
      const data = (await res.json()) as { shareToken?: string };
      if (data.shareToken) {
        const url = `${window.location.origin}/studio/shared/${data.shareToken}`;
        setShareUrl(url);
        setNotice('Created a read-only share link (valid for 30 days, non-PII only).');
      }
    }
  }

  const renderCard = (ws: SerializedWorkspaceV1, source: 'guest' | 'cloud') => {
    const unavailableCount = ws.items.filter((i) => !getProductById(i.productId)).length;
    return (
      <article
        key={`${source}-${ws.workspaceId}`}
        className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
      >
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--ink-subtle)]">
            {source === 'cloud' ? 'Account' : 'This device'} · {ws.themeKey}
          </span>
          <span className="text-xs font-semibold tabular-nums text-[var(--ink)]">
            {formatINR(estimateTotalPaise(ws))}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-xl font-medium text-[var(--ink)]">{ws.name}</h3>
        <p className="mt-1 text-xs text-[var(--ink-subtle)]">
          {ws.items.length} item(s) · Updated {new Date(ws.updatedAt).toLocaleDateString('en-IN')}
        </p>
        {unavailableCount > 0 && (
          <p className="mt-2 text-xs text-[var(--warn)]">
            {unavailableCount} saved item(s) are no longer in the catalog.
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href={`/studio/${ws.workspaceId}`}
            className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white"
          >
            Open in Studio
          </Link>
          <button
            type="button"
            onClick={() => handleAddCart(ws)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium"
          >
            <ShoppingBag className="h-3 w-3" />
            Add to cart
          </button>
          {source === 'guest' ? (
            <>
              <button
                type="button"
                aria-label={`Rename ${ws.name}`}
                onClick={() => handleGuestRename(ws)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)]"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Duplicate ${ws.name}`}
                onClick={() => {
                  duplicateGuestWorkspace(ws.workspaceId);
                  setGuestList(listGuestWorkspaces());
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)]"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${ws.name}`}
                onClick={() => handleGuestDelete(ws)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--danger)]/30 text-[var(--danger)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                aria-label={`Share ${ws.name}`}
                onClick={() => handleCloudShare(ws)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)]"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${ws.name}`}
                onClick={() => handleCloudDelete(ws)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--danger)]/30 text-[var(--danger)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Stage 5 · Save
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
            Saved Workspaces
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Guest configurations stay strictly on this device. Sign in to sync and share read-only links.
          </p>
        </div>
        <Link
          href="/studio/starter"
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          New workspace
        </Link>
      </div>

      {notice && (
        <div className="rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
          {notice}
        </div>
      )}

      {shareUrl && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-xs">
          <p className="font-semibold text-[var(--ink)]">Read-only share link:</p>
          <code className="mt-1 block break-all text-[var(--accent)]">{shareUrl}</code>
        </div>
      )}

      {signedIn && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
            Account Workspaces ({cloudList.length})
          </h2>
          {cloudList.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No saved account workspaces yet. Save from DESKORA Studio while signed in.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {cloudList.map((ws) => renderCard(ws, 'cloud'))}
            </div>
          )}
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
            Saved on This Browser ({guestList.length})
          </h2>
          {!signedIn && (
            <Link href="/account" className="text-xs font-medium text-[var(--accent)] hover:underline">
              Sign in to sync across sessions →
            </Link>
          )}
        </div>

        {guestList.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center">
            <p className="text-sm text-[var(--ink-muted)]">
              You haven&apos;t saved any workspaces on this device yet.
            </p>
            <Link
              href="/studio/starter"
              className="mt-4 inline-flex rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white"
            >
              Open DESKORA Studio
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {guestList.map((ws) => renderCard(ws, 'guest'))}
          </div>
        )}
      </section>
    </div>
  );
}
