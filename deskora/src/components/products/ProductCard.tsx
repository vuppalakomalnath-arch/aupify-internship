import Link from 'next/link';
import type { Product } from '@/types/domain';
import { formatINR, getUnitPricePaise, stockStatusLabel } from '@/lib/utilities/format';

export function ProductCard({ product }: { product: Product }) {
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0]!;
  const pricePaise = getUnitPricePaise(product.pricePaise, defaultVariant.priceDeltaPaise);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] transition hover:border-[var(--border-strong)]">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.asset.thumbnailUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {product.stockStatus !== 'in_stock' && (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--bg-elevated)]/95 px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] shadow-sm">
            {stockStatusLabel(product.stockStatus)}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-subtle)]">
          {product.categoryName}
        </p>
        <Link href={`/products/${product.slug}`} className="group-hover:text-[var(--accent)]">
          <h3 className="text-sm font-semibold leading-snug text-[var(--ink)]">
            {product.name}
          </h3>
        </Link>
        <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
            {formatINR(pricePaise)}
          </span>
          <div className="flex items-center gap-1" aria-label={`${product.variants.length} finishes`}>
            {product.variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3.5 w-3.5 rounded-full border border-black/20"
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
