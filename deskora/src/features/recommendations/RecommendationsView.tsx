'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Box, Check, RefreshCw, ShoppingBag, Trash2 } from 'lucide-react';
import { generateRecommendations, type RecommendedItem } from '@/features/recommendations/engine';
import { PROFILE_STORAGE_KEY } from '@/features/discover/DiscoverWizard';
import { useCart } from '@/components/shared/CartProvider';
import { formatINR } from '@/lib/utilities/format';
import type { WorkspaceProfile } from '@/types/domain';

const FALLBACK_PROFILE: WorkspaceProfile = {
  id: 'default-student-profile',
  roles: ['developer'],
  purpose: 'Home office',
  areaTier: 'medium',
  roomType: 'Bedroom',
  existingDesk: false,
  existingEquipment: ['laptop'],
  customEquipment: [],
  replaceExisting: false,
  budgetTier: '25k_50k',
  displayPref: 'single_monitor',
  deskSizePref: 'standard',
  handedness: 'right-handed',
  stylePref: 'minimal',
  lightingPref: 'adjustable',
  storagePref: 'moderate',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const PENDING_STUDIO_KEY = 'deskora_pending_studio_workspace_v1';

export function RecommendationsView() {
  const router = useRouter();
  const { addBatchToCart } = useCart();
  const [profile, setProfile] = useState<WorkspaceProfile>(FALLBACK_PROFILE);
  const [fromSavedDraft, setFromSavedDraft] = useState(false);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [swappedMap, setSwappedMap] = useState<Record<string, RecommendedItem>>({});
  const [addingCart, setAddingCart] = useState(false);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as WorkspaceProfile;
          if (Array.isArray(parsed.roles) && parsed.roles.length > 0) {
            setProfile(parsed);
            setFromSavedDraft(true);
          }
        }
      } catch {
        // Fallback to default preview
      }
    });
  }, []);

  const rec = useMemo(() => generateRecommendations(profile), [profile]);

  const items = useMemo(() => {
    return rec.items
      .filter((entry) => !removedIds.includes(entry.product.id))
      .map((entry) => swappedMap[entry.product.id] ?? entry);
  }, [rec.items, removedIds, swappedMap]);

  const totalPaise = items.reduce((sum, i) => sum + i.unitPricePaise, 0);
  const budgetDiffPaise =
    rec.budgetTargetPaise !== null ? rec.budgetTargetPaise - totalPaise : null;

  function removeItem(productId: string) {
    setRemovedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
  }

  function swapAlternative(currentProductId: string, altIndex: number) {
    const entry = items.find((i) => i.product.id === currentProductId);
    const chosenAlt = entry?.alternatives[altIndex];
    if (!entry || !chosenAlt) return;
    const oldAlt = {
      product: entry.product,
      variant: entry.variant,
      unitPricePaise: entry.unitPricePaise,
    };
    const rest = entry.alternatives.filter((_, idx) => idx !== altIndex);
    setSwappedMap((prev) => ({
      ...prev,
      [currentProductId]: {
        ...entry,
        product: chosenAlt.product,
        variant: chosenAlt.variant,
        unitPricePaise: chosenAlt.unitPricePaise,
        reason: `Swapped in by you as an alternative to ${entry.product.name}.`,
        warning: undefined,
        alternatives: [oldAlt, ...rest],
      },
    }));
  }

  function removeAllOptional() {
    const optionalIds = items.filter((i) => !i.essential).map((i) => i.product.id);
    setRemovedIds((prev) => [...new Set([...prev, ...optionalIds])]);
  }

  function trimToBudget() {
    if (rec.budgetTargetPaise === null) return;
    let running = 0;
    const toRemove: string[] = [];
    // Keep highest-priority affordable items inside the budget target
    const ordered = [...items].sort(
      (a, b) => Number(b.essential) - Number(a.essential) || a.unitPricePaise - b.unitPricePaise,
    );
    for (const item of ordered) {
      if (running + item.unitPricePaise <= rec.budgetTargetPaise) {
        running += item.unitPricePaise;
      } else {
        toRemove.push(item.product.id);
      }
    }
    setRemovedIds((prev) => [...new Set([...prev, ...toRemove])]);
  }

  function openInStudio() {
    const wsId = `rec-${Date.now()}`;
    const serialized = {
      schemaVersion: 1 as const,
      workspaceId: wsId,
      name: rec.matchedPreset.name,
      profileId: profile.id,
      themeKey: rec.themeKey,
      handedness: profile.handedness,
      items: items.map((item, idx) => ({
        instanceKey: `${item.product.slug}-${idx + 1}`,
        productId: item.product.id,
        variantId: item.variant.id,
        position: item.product.asset.defaultPos,
        rotation: item.product.asset.defaultRot,
        scale: 1,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PENDING_STUDIO_KEY, JSON.stringify(serialized));
    router.push(`/studio/${wsId}?from=recommendations`);
  }

  async function handleAddAllToCart() {
    setAddingCart(true);
    const ok = await addBatchToCart(
      items.map((i) => ({ productId: i.product.id, variantId: i.variant.id, quantity: 1 })),
    );
    setAddingCart(false);
    if (ok) {
      setAddedNotice(`Added ${items.length} items to your cart.`);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Stage 2 · Recommend
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)] sm:text-4xl">
            {rec.matchedPreset.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
            {fromSavedDraft
              ? 'Tailored from your Workspace Discovery answers to match your room, role, and budget.'
              : 'Explore our developer workspace setup, or complete Discover to tailor every item to your room.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/workspace/discover"
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
          >
            {fromSavedDraft ? 'Edit answers' : 'Start Discover quiz'}
          </Link>
          <Link
            href="/studio/starter"
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
          >
            Build my own
          </Link>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rec.matchedPreset.thumbnailUrl}
            alt={rec.matchedPreset.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:col-span-7">
          <div>
            <h2 className="font-serif text-xl font-medium text-[var(--ink)]">Why this setup?</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-muted)]">
              {rec.summaryReasons.map((r) => (
                <li key={r} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--ink-muted)]">
              {rec.spaceNote}
            </p>
            {budgetDiffPaise !== null && budgetDiffPaise < 0 && (
              <div className="mt-3 space-y-2 rounded-lg bg-[var(--warn-bg)] px-4 py-3 text-xs text-[var(--warn)]">
                <p className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Currently {formatINR(Math.abs(budgetDiffPaise))} above your target budget.
                  </span>
                </p>
                <div className="flex flex-wrap gap-2 pl-6">
                  {items.some((i) => !i.essential) && (
                    <button
                      type="button"
                      onClick={removeAllOptional}
                      className="rounded-full border border-[var(--warn)]/40 bg-white px-3 py-1 font-semibold text-[var(--warn)] hover:bg-[var(--bg)]"
                    >
                      Remove optional items
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={trimToBudget}
                    className="rounded-full bg-[var(--warn)] px-3 py-1 font-semibold text-white hover:opacity-90"
                  >
                    Fit within target budget
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
            <div>
              <p className="text-xs text-[var(--ink-subtle)]">
                Estimated total ({items.length} products)
              </p>
              <p className="font-serif text-2xl font-medium tabular-nums text-[var(--ink)]">
                {formatINR(totalPaise)}
              </p>
              {budgetDiffPaise !== null && (
                <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                  {budgetDiffPaise >= 0
                    ? `${formatINR(budgetDiffPaise)} under your target ceiling`
                    : `${formatINR(Math.abs(budgetDiffPaise))} over your target ceiling`}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={openInStudio}
                disabled={items.length === 0}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Box className="h-4 w-4" />
                Customize this workspace
              </button>
              <button
                type="button"
                onClick={handleAddAllToCart}
                disabled={items.length === 0 || addingCart}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {addingCart ? 'Adding…' : 'Add list to cart'}
              </button>
            </div>
          </div>

          {addedNotice && (
            <p className="text-xs font-medium text-[var(--success)]">
              {addedNotice}{' '}
              <Link href="/cart" className="underline">
                View cart →
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Item Breakdown */}
      <div className="mt-10 space-y-4">
        <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
          Recommended products ({items.length})
        </h2>

        {items.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--ink-muted)]">
            You removed all recommended items.{' '}
            <button
              type="button"
              onClick={() => {
                setRemovedIds([]);
                setSwappedMap({});
              }}
              className="font-semibold text-[var(--accent)] underline"
            >
              Restore recommendation
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:flex-row"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.product.asset.thumbnailUrl}
                  alt={item.product.name}
                  className="h-28 w-full rounded-lg bg-[var(--bg-subtle)] object-cover sm:w-36"
                />
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={
                        item.essential
                          ? 'rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]'
                          : 'rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--ink-subtle)]'
                      }
                    >
                      {item.essential ? 'Essential' : 'Optional'}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {formatINR(item.unitPricePaise)}
                    </span>
                  </div>

                  <Link
                    href={`/products/${item.product.slug}`}
                    className="text-sm font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-[11px] text-[var(--ink-subtle)]">
                    Finish: {item.variant.name} · Score {item.score}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--ink-muted)]">{item.reason}</p>
                  {item.warning && (
                    <p className="text-xs text-[var(--warn)]">⚠ {item.warning}</p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2 text-xs">
                    {item.alternatives.length > 0 && (
                      <button
                        type="button"
                        onClick={() => swapAlternative(item.product.id, 0)}
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Swap: {item.alternatives[0]!.product.name.split('(')[0]}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      className="ml-auto inline-flex items-center gap-1 text-[var(--ink-subtle)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
