'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useState, useTransition } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import type { CatalogQueryResult } from '@/features/catalog/query';

export function ShopClient({
  initial,
  initialQuery,
}: {
  initial: CatalogQueryResult;
  initialQuery: {
    q: string;
    category: string;
    finish: string;
    inStock: boolean;
    maxPrice: string;
    sort: string;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchText, setSearchText] = useState(initialQuery.q);

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    next.delete('page');
    startTransition(() => {
      router.push(`/shop${next.toString() ? `?${next.toString()}` : ''}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: searchText.trim() || null });
  }

  function clearFilters() {
    setSearchText('');
    startTransition(() => router.push('/shop'));
  }

  const hasFilters = Boolean(
    initialQuery.q ||
      initialQuery.category ||
      initialQuery.finish ||
      initialQuery.inStock ||
      initialQuery.maxPrice,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Workspace Collection
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
            Shop DESKORA
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            {initial.total} thoughtfully sized workspace products across 10 categories · Prices in INR.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search desks, monitors, lamps, SKU…"
              aria-label="Search catalog products"
              className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by category"
          value={initialQuery.category}
          onChange={(e) => updateParams({ category: e.target.value || null })}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium"
        >
          <option value="">All categories</option>
          {initial.facets.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by finish"
          value={initialQuery.finish}
          onChange={(e) => updateParams({ finish: e.target.value || null })}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium"
        >
          <option value="">All finishes</option>
          {initial.facets.finishes.map((f) => (
            <option key={f.key} value={f.key}>
              {f.key} ({f.count})
            </option>
          ))}
        </select>

        <select
          aria-label="Maximum price"
          value={initialQuery.maxPrice}
          onChange={(e) => updateParams({ maxPrice: e.target.value || null })}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium"
        >
          <option value="">Any price</option>
          <option value="2500">Under ₹2,500</option>
          <option value="5000">Under ₹5,000</option>
          <option value="10000">Under ₹10,000</option>
          <option value="20000">Under ₹20,000</option>
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={initialQuery.inStock}
            onChange={(e) => updateParams({ inStock: e.target.checked ? 'true' : null })}
            className="h-3.5 w-3.5 accent-[var(--accent)]"
          />
          In stock only
        </label>

        <select
          aria-label="Sort products"
          value={initialQuery.sort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className="ml-auto rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium"
        >
          <option value="relevance">Sort: Relevance</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {isPending ? (
        <div className="py-20 text-center text-sm text-[var(--ink-muted)]">Updating catalog…</div>
      ) : initial.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-12 text-center">
          <h2 className="font-serif text-2xl font-medium text-[var(--ink)]">
            No matching products
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Try removing a filter or searching for a broader category like &ldquo;desk&rdquo; or &ldquo;lamp&rdquo;.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {initial.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {initial.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: initial.totalPages }, (_, i) => i + 1).map((pageNum) => {
            const next = new URLSearchParams(searchParams.toString());
            next.set('page', String(pageNum));
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => router.push(`/shop?${next.toString()}`)}
                className={
                  pageNum === initial.page
                    ? 'h-9 w-9 rounded-full bg-[var(--accent)] text-xs font-semibold text-white'
                    : 'h-9 w-9 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--ink)]'
                }
              >
                {pageNum}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
