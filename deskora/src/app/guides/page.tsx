import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/data/guides/guides';

export const metadata: Metadata = {
  title: 'Workspace Planning Guides — DESKORA',
  description:
    'Six direct, practical guides covering student desks, developer setups, beginner video editing, compact rooms, monitors and left-handed layouts.',
  alternates: { canonical: '/guides' },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          Field Guides
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
          Workspace Guides
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          Direct answers, transparent space-planning heuristics, and honest limitations —
          linked directly to DESKORA sample items.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <Link
            key={g.id}
            href={`/guides/${g.slug}`}
            className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
              {g.readingTimeMinutes} min · Updated {g.updatedAt}
            </p>
            <h2 className="mt-3 font-serif text-xl font-medium text-[var(--ink)]">{g.title}</h2>
            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--ink-muted)]">
              {g.directAnswer}
            </p>
            <span className="mt-auto pt-4 text-xs font-semibold text-[var(--accent)]">
              Read guide →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
