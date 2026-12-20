'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Box, Check, Sparkles } from 'lucide-react';
import { WORKSPACE_PRESETS } from '@/data/presets/presets';
import { getProductBySlug } from '@/data/products/catalog';
import { PENDING_STUDIO_KEY } from '@/features/recommendations/RecommendationsView';
import { cn, formatINR } from '@/lib/utilities/format';
import type { Handedness, SerializedWorkspaceItem, WorkspacePreset } from '@/types/domain';

export function InspirationClient() {
  const router = useRouter();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [handedness, setHandedness] = useState<Handedness>('right-handed');

  function togglePreset(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function handleCombineAndCustomize() {
    const chosen = WORKSPACE_PRESETS.filter((p) => selectedSlugs.includes(p.slug));
    if (chosen.length === 0) return;

    // Merge unique product categories cleanly: keep first preset's desk/chair, merge distinct gear
    const seenSlugs = new Set<string>();
    const seenCategories = new Set<string>();
    const mergedItems: SerializedWorkspaceItem[] = [];

    for (const preset of chosen) {
      for (const ref of preset.items) {
        if (seenSlugs.has(ref.productSlug)) continue;
        const product = getProductBySlug(ref.productSlug);
        if (!product) continue;

        // Avoid stacking two desks or two chairs when combining roles
        if (
          (product.categorySlug === 'desks-furniture' || product.categorySlug === 'chairs') &&
          seenCategories.has(product.categorySlug)
        ) {
          continue;
        }

        const variant =
          product.variants.find((v) => v.finishKey === ref.finishKey) ??
          product.variants.find((v) => v.isDefault) ??
          product.variants[0]!;

        seenSlugs.add(ref.productSlug);
        seenCategories.add(product.categorySlug);

        mergedItems.push({
          instanceKey: `${product.slug}-${mergedItems.length + 1}`,
          productId: product.id,
          variantId: variant.id,
          position: ref.pos ?? product.asset.defaultPos,
          rotation: ref.rot ?? product.asset.defaultRot,
          scale: 1,
        });
      }
    }

    const wsId = `custom-${Date.now()}`;
    const label = chosen.map((c) => c.name.split(' ')[0]).join(' + ');
    const serialized = {
      schemaVersion: 1 as const,
      workspaceId: wsId,
      name: `${label} Workspace`,
      themeKey: chosen[0]!.themeKey,
      handedness,
      items: mergedItems,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(PENDING_STUDIO_KEY, JSON.stringify(serialized));
    router.push(`/studio/${wsId}?from=recommendations`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Curated Environments
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
            Workspace Inspiration
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            Explore 9 complete setups designed for real rooms. Select multiple roles below to
            combine their essentials into one custom workspace — for example, a Student who is
            also a Content Creator.
          </p>
        </div>

        <Link
          href="/workspace/discover"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          Start Guided Quiz
        </Link>
      </div>

      {/* Multi-Role Customizer Bar */}
      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              Combine multiple workspaces
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Check two or more setups below (e.g., Student + Content Creator) to merge their
              essentials without duplicating desks or chairs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Preferred handedness for combined setup"
              value={handedness}
              onChange={(e) => setHandedness(e.target.value as Handedness)}
              className="rounded-full border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-medium"
            >
              <option value="right-handed">Right-handed layout</option>
              <option value="left-handed">Left-handed layout</option>
              <option value="neutral">Neutral layout</option>
            </select>

            <button
              type="button"
              onClick={handleCombineAndCustomize}
              disabled={selectedSlugs.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-45"
            >
              <Box className="h-3.5 w-3.5" />
              {selectedSlugs.length === 0
                ? 'Select presets to customize'
                : `Customize ${selectedSlugs.length} combined setup${selectedSlugs.length > 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>

      {/* Full 9-Card 3x3 Grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {WORKSPACE_PRESETS.map((preset: WorkspacePreset) => {
          const isSelected = selectedSlugs.includes(preset.slug);
          return (
            <article
              key={preset.id}
              className={cn(
                'flex flex-col overflow-hidden rounded-2xl border bg-[var(--bg-elevated)] transition',
                isSelected
                  ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/20'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)]',
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-subtle)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preset.thumbnailUrl}
                  alt={preset.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => togglePreset(preset.slug)}
                  className={cn(
                    'absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-sm transition',
                    isSelected
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-white/95 text-[var(--ink)] hover:bg-white',
                  )}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                  {isSelected ? 'Selected' : 'Combine'}
                </button>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
                  <span>{preset.spaceTier}</span>
                  <span className="tabular-nums">
                    {formatINR(preset.estimatedMinPaise)} – {formatINR(preset.estimatedMaxPaise)}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-medium text-[var(--ink)]">
                  {preset.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {preset.description}
                </p>
                <p className="mt-3 text-[11px] text-[var(--ink-subtle)]">
                  <strong>Best for:</strong> {preset.intendedUse}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Link
                    href={`/studio/starter?preset=${preset.slug}`}
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Open in Studio
                  </Link>
                  <button
                    type="button"
                    onClick={() => togglePreset(preset.slug)}
                    className="rounded-full border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    {isSelected ? 'Remove from mix' : 'Add to custom mix'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
