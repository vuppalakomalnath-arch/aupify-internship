'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Component, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Box,
  Copy,
  Layers,
  Move,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Undo2,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS, getProductById } from '@/data/products/catalog';
import { useStudioStore } from '@/features/workspace-studio/state/studioStore';
import {
  buildWorkspaceFromPreset,
  listGuestWorkspaces,
  migrateWorkspace,
  saveGuestWorkspace,
} from '@/features/workspace-studio/serialization/workspaceStorage';
import { PENDING_STUDIO_KEY } from '@/features/recommendations/RecommendationsView';
import { useCart } from '@/components/shared/CartProvider';
import { formatINR, getUnitPricePaise, cn } from '@/lib/utilities/format';
import type { Handedness, SerializedWorkspaceV1, ThemeKey } from '@/types/domain';

const DeskoraCanvas = dynamic(
  () =>
    import('@/features/workspace-studio/scene/DeskoraCanvas').then((m) => m.DeskoraCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-[var(--bg-subtle)] text-sm text-[var(--ink-muted)]">
        Loading 3D Deskora Studio…
      </div>
    ),
  },
);

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const THEMES: Array<{ key: ThemeKey; label: string }> = [
  { key: 'minimal', label: 'Minimal' },
  { key: 'modern', label: 'Modern' },
  { key: 'warm-wood', label: 'Warm Wood' },
  { key: 'dark-studio', label: 'Dark Studio' },
];

export function StudioShell({ workspaceId }: { workspaceId: string }) {
  const searchParams = useSearchParams();
  const { addBatchToCart } = useCart();

  const store = useStudioStore();
  const [baseline, setBaseline] = useState<SerializedWorkspaceV1 | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'front' | 'top'>('iso');
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [addingCart, setAddingCart] = useState(false);
  const [mobileTab, setMobileTab] = useState<'viewport' | 'library' | 'inspector'>('viewport');

  useEffect(() => {
    queueMicrotask(() => {
      setWebglAvailable(detectWebGL());
    });
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      let initial: SerializedWorkspaceV1 | null = null;
      const fromRecs = searchParams.get('from') === 'recommendations';
      const presetSlug = searchParams.get('preset');

      if (fromRecs) {
        try {
          const raw = window.localStorage.getItem(PENDING_STUDIO_KEY);
          if (raw) {
            initial = migrateWorkspace(JSON.parse(raw));
          }
        } catch {
          // fallback below
        }
      }

      if (!initial && workspaceId !== 'starter') {
        const guestMatch = listGuestWorkspaces().find((w) => w.workspaceId === workspaceId);
        if (guestMatch) {
          initial = guestMatch;
        }
      }

      if (!initial) {
        initial = buildWorkspaceFromPreset(
          presetSlug ?? 'developer-focus-rig',
          workspaceId === 'starter' ? `ws-${Date.now()}` : workspaceId,
        );
      }

      store.loadWorkspace(initial);
      setBaseline(initial);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId, searchParams]);

  // Keyboard shortcuts (undo/redo/mode/delete)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
      } else if (e.key.toLowerCase() === 'g') {
        store.setTransformMode('translate');
      } else if (e.key.toLowerCase() === 'r') {
        store.setTransformMode('rotate');
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && store.selectedKey) {
        e.preventDefault();
        store.removeItem(store.selectedKey);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (categoryFilter !== 'all' && p.categorySlug !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter]);

  const selectedItem = store.items.find((i) => i.instanceKey === store.selectedKey) ?? null;
  const selectedProduct = selectedItem ? getProductById(selectedItem.productId) : undefined;
  const selectedVariant = selectedProduct?.variants.find(
    (v) => v.id === selectedItem?.variantId,
  );

  const totalPaise = useMemo(() => {
    return store.items.reduce((sum, item) => {
      const prod = getProductById(item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (!prod || !variant) return sum;
      return sum + getUnitPricePaise(prod.pricePaise, variant.priceDeltaPaise);
    }, 0);
  }, [store.items]);

  async function handleSave() {
    setSaving(true);
    setStatusMessage(null);
    const payload = store.toSerialized();
    saveGuestWorkspace(payload);

    // Also persist to account server store if signed in
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatusMessage('Saved to your account and this device.');
      } else {
        setStatusMessage('Saved locally on this device (guest mode).');
      }
    } catch {
      setStatusMessage('Saved locally on this device.');
    }
    store.markSaved();
    setSaving(false);
  }

  async function handleAddAllToCart() {
    if (store.items.length === 0) return;
    setAddingCart(true);
    const ok = await addBatchToCart(
      store.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: 1 })),
    );
    setAddingCart(false);
    setStatusMessage(
      ok
        ? `Added ${store.items.length} workspace items to cart.`
        : 'Could not add all items — check cart for unavailable items.',
    );
  }

  const fallbackBuilder = (
    <div className="flex h-full flex-col overflow-y-auto bg-[var(--bg)] p-4 sm:p-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--warn-bg)] px-4 py-3 text-xs text-[var(--warn)]">
        {webglAvailable
          ? 'Showing 2D product builder view. Switch back to 3D anytime.'
          : 'WebGL is unavailable on this browser or device — using the accessible 2D Workspace Builder fallback.'}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {store.items.map((item) => {
          const p = getProductById(item.productId);
          const v = p?.variants.find((x) => x.id === item.variantId);
          if (!p || !v) return null;
          const active = store.selectedKey === item.instanceKey;
          return (
            <button
              key={item.instanceKey}
              type="button"
              onClick={() => {
                store.selectItem(item.instanceKey);
                setMobileTab('inspector');
              }}
              className={cn(
                'flex items-center gap-3 rounded-xl border bg-[var(--bg-elevated)] p-3 text-left transition',
                active ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'border-[var(--border)]',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.asset.thumbnailUrl}
                alt={p.name}
                className="h-14 w-16 rounded-md bg-[var(--bg-subtle)] object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--ink)]">{p.name}</p>
                <p className="text-[11px] text-[var(--ink-subtle)]">{v.name}</p>
                <p className="mt-0.5 text-xs font-medium tabular-nums text-[var(--ink)]">
                  {formatINR(getUnitPricePaise(p.pricePaise, v.priceDeltaPaise))}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-[600px] flex-col bg-[var(--bg-studio)]">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <input
            aria-label="Workspace name"
            type="text"
            value={store.name}
            onChange={(e) => store.setName(e.target.value)}
            className="w-44 truncate rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] sm:w-56"
          />
          {store.isDirty && (
            <span className="shrink-0 rounded-full bg-[var(--warn-bg)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--warn)]">
              Unsaved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
            <button
              type="button"
              title="Move mode (G)"
              aria-pressed={store.transformMode === 'translate'}
              onClick={() => store.setTransformMode('translate')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium',
                store.transformMode === 'translate'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]',
              )}
            >
              <Move className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Move</span>
            </button>
            <button
              type="button"
              title="Rotate mode (R)"
              aria-pressed={store.transformMode === 'rotate'}
              onClick={() => store.setTransformMode('rotate')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium',
                store.transformMode === 'rotate'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]',
              )}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Rotate</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => store.undo()}
              disabled={store.history.past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-white disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => store.redo()}
              disabled={store.history.future.length === 0}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-white disabled:opacity-40"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => baseline && store.resetTo(baseline)}
              aria-label="Reset workspace"
              title="Reset to starting preset"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="hidden h-5 w-px bg-[var(--border)] md:block" aria-hidden="true" />

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Room theme"
              value={store.themeKey}
              onChange={(e) => store.setTheme(e.target.value as ThemeKey)}
              className="h-8 min-w-[162px] whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-white px-3 text-xs font-medium text-[var(--ink)]"
            >
              {THEMES.map((t) => (
                <option key={t.key} value={t.key}>
                  Theme: {t.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Handedness layout preset"
              value={store.handedness}
              onChange={(e) => store.applyHandednessPreset(e.target.value as Handedness)}
              className="hidden h-8 min-w-[152px] whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-white px-3 text-xs font-medium text-[var(--ink)] md:block"
            >
              <option value="right-handed">Right-handed</option>
              <option value="left-handed">Left-handed</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>

          <span className="hidden h-5 w-px bg-[var(--border)] lg:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
              className="h-8 rounded-md border border-[var(--border-strong)] bg-white px-3 text-xs font-medium"
            >
              {viewMode === '3d' ? '2D View' : '3D View'}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="grid grid-cols-3 border-b border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-medium lg:hidden">
        {(
          [
            ['library', 'Products', Layers],
            ['viewport', 'Room', Box],
            ['inspector', 'Properties', SlidersHorizontal],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setMobileTab(key)}
            className={cn(
              'flex items-center justify-center gap-1.5 py-2.5',
              mobileTab === key
                ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]'
                : 'text-[var(--ink-muted)]',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Main 3-Pane Studio */}
      <div className="grid flex-1 overflow-hidden lg:grid-cols-[270px_1fr_290px]">
        {/* Left Library Panel */}
        <aside
          className={cn(
            'flex flex-col overflow-hidden border-r border-[var(--border)] bg-[var(--bg-elevated)]',
            mobileTab === 'library' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <div className="space-y-2 border-b border-[var(--border)] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog…"
                aria-label="Search Studio product library"
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-8 pr-2.5 text-xs"
              />
            </div>
            <select
              aria-label="Filter library by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-white px-2.5 py-1.5 text-xs text-[var(--ink)]"
            >
              <option value="all">All categories (30)</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
              Add products
            </p>
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => store.addProduct(p.id)}
                className="flex w-full items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-left transition hover:border-[var(--accent)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.asset.thumbnailUrl}
                  alt=""
                  className="h-10 w-12 rounded bg-[var(--bg-subtle)] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[var(--ink)]">{p.name}</p>
                  <p className="text-[11px] tabular-nums text-[var(--ink-subtle)]">
                    {formatINR(p.pricePaise)}
                  </p>
                </div>
              </button>
            ))}

            <div className="border-t border-[var(--border)] pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
                Placed in room ({store.items.length})
              </p>
              <div className="space-y-1">
                {store.items.map((item) => {
                  const p = getProductById(item.productId);
                  if (!p) return null;
                  const active = store.selectedKey === item.instanceKey;
                  return (
                    <button
                      key={item.instanceKey}
                      type="button"
                      onClick={() => {
                        store.selectItem(item.instanceKey);
                        setMobileTab('inspector');
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs',
                        active
                          ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                          : 'hover:bg-[var(--bg-subtle)]',
                      )}
                    >
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Center 3D Viewport / Fallback */}
        <section
          aria-label="DESKORA 3D Workspace Viewport"
          className={cn(
            'relative overflow-hidden',
            mobileTab === 'viewport' ? 'block' : 'hidden lg:block',
          )}
        >
          {viewMode === '3d' && webglAvailable ? (
            <WebGLErrorBoundary fallback={fallbackBuilder}>
              <DeskoraCanvas
                cameraPreset={cameraPreset}
                onContextLost={() => setWebglAvailable(false)}
              />
              <div className="absolute left-3 top-3 flex gap-1.5">
                {(['iso', 'front', 'top'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize backdrop-blur-sm',
                      cameraPreset === preset
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--border-strong)] bg-white/85 text-[var(--ink)]',
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <p className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-white/80 px-2.5 py-1 text-[10px] text-[var(--ink-muted)] backdrop-blur-sm">
                Drag to orbit · Scroll to zoom · Click item to select · Keys: G move, R rotate, Del remove
              </p>
            </WebGLErrorBoundary>
          ) : (
            fallbackBuilder
          )}
        </section>

        {/* Right Properties Inspector */}
        <aside
          className={cn(
            'flex flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--bg-elevated)] p-4',
            mobileTab === 'inspector' ? 'flex' : 'hidden lg:flex',
          )}
        >
          {!selectedItem || !selectedProduct || !selectedVariant ? (
            <div className="space-y-3 text-sm text-[var(--ink-muted)]">
              <p className="font-serif text-lg font-medium text-[var(--ink)]">Inspector</p>
              <p className="text-xs leading-relaxed">
                Click any object in the room (or in the placed list) to move, rotate, swap
                catalog finish variants, duplicate, or inspect product specs.
              </p>
              <div className="rounded-lg bg-[var(--bg-subtle)] p-3 text-xs space-y-1">
                <p><strong>Theme:</strong> {store.themeKey} (room only)</p>
                <p><strong>Handedness:</strong> {store.handedness}</p>
                <p><strong>Note:</strong> Room themes never overwrite purchasable product finishes.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedProduct.asset.thumbnailUrl}
                alt={selectedProduct.name}
                className="h-32 w-full rounded-lg bg-[var(--bg-subtle)] object-cover"
              />
              <div>
                <p className="text-[11px] font-mono text-[var(--ink-subtle)]">
                  {selectedVariant.sku}
                </p>
                <h2 className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                  {selectedProduct.name}
                </h2>
                <p className="mt-1 text-base font-semibold tabular-nums text-[var(--accent)]">
                  {formatINR(
                    getUnitPricePaise(selectedProduct.pricePaise, selectedVariant.priceDeltaPaise),
                  )}
                </p>
                <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                  {selectedProduct.widthCm} × {selectedProduct.depthCm} × {selectedProduct.heightCm}{' '}
                  cm · {selectedProduct.asset.placementZone}
                </p>
              </div>

              {/* Finish Swatches */}
              <div>
                <p className="text-xs font-medium text-[var(--ink)]">
                  Finish: <span className="text-[var(--ink-muted)]">{selectedVariant.name}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedProduct.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      title={v.name}
                      aria-label={`Select finish ${v.name}`}
                      aria-pressed={v.id === selectedVariant.id}
                      onClick={() => store.changeItemVariant(selectedItem.instanceKey, v.id)}
                      className={cn(
                        'h-7 w-7 rounded-full border-2 transition',
                        v.id === selectedVariant.id
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                          : 'border-black/15',
                      )}
                      style={{ backgroundColor: v.colorHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Numeric Keyboard Position Controls */}
              <div className="space-y-2 border-t border-[var(--border)] pt-3">
                <p className="text-xs font-medium text-[var(--ink)]">Position &amp; Rotation (m / °)</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                    <label key={axis} className="text-[10px] text-[var(--ink-subtle)]">
                      {axis}
                      <input
                        type="number"
                        step={0.05}
                        value={Number(selectedItem.position[idx]!.toFixed(2))}
                        onChange={(e) => {
                          const nextPos = [...selectedItem.position] as [number, number, number];
                          nextPos[idx] = Number(e.target.value);
                          store.updateItemTransform(
                            selectedItem.instanceKey,
                            nextPos,
                            selectedItem.rotation,
                            false,
                          );
                        }}
                        className="mt-0.5 w-full rounded border border-[var(--border)] px-1.5 py-1 text-xs tabular-nums text-[var(--ink)]"
                      />
                    </label>
                  ))}
                </div>
                <label className="block text-[10px] text-[var(--ink-subtle)]">
                  Rotate Y (°)
                  <input
                    type="number"
                    step={15}
                    value={Math.round((selectedItem.rotation[1] * 180) / Math.PI)}
                    onChange={(e) => {
                      const rad = (Number(e.target.value) * Math.PI) / 180;
                      store.updateItemTransform(
                        selectedItem.instanceKey,
                        selectedItem.position,
                        [selectedItem.rotation[0], rad, selectedItem.rotation[2]],
                        false,
                      );
                    }}
                    className="mt-0.5 w-full rounded border border-[var(--border)] px-1.5 py-1 text-xs tabular-nums text-[var(--ink)]"
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => store.duplicateSelected()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] py-2 text-xs font-medium"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => store.removeItem(selectedItem.instanceKey)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--danger)]/40 py-2 text-xs font-medium text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>

              <Link
                href={`/products/${selectedProduct.slug}`}
                className="block rounded-md bg-[var(--bg-subtle)] px-3 py-2 text-center text-xs font-medium text-[var(--ink)] hover:underline"
              >
                View full product specs →
              </Link>
              <p className="text-[10px] leading-snug text-[var(--ink-subtle)]">
                Interactive 3D representation matched to the real product dimensions and selected finish.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-medium text-[var(--ink)]">{store.items.length} items</span>
          <span className="text-[var(--ink-subtle)]">·</span>
          <span className="font-semibold tabular-nums text-[var(--ink)]">
            Est. {formatINR(totalPaise)}
          </span>
          {statusMessage && (
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
              {statusMessage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/account/workspaces"
            className="hidden rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] sm:inline-flex"
          >
            Saved Library
          </Link>
          <button
            type="button"
            onClick={handleAddAllToCart}
            disabled={store.items.length === 0 || addingCart}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {addingCart ? 'Adding…' : 'Add workspace to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
