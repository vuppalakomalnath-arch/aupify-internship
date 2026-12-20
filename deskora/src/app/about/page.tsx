import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About — DESKORA',
  description: 'About DESKORA workspace discovery, 3D desk design and curated furniture.',
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">About</p>
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">
        Calm tools for planning a desk that fits your real room
      </h1>
      <p className="text-base leading-relaxed text-[var(--ink-muted)]">
        DESKORA brings guided workspace discovery, tailored setup recommendations, an
        interactive 3D desk planner, and thoughtfully proportioned essentials together in
        one quiet, distraction-free experience.
      </p>
      <div className="flex gap-3 pt-2">
        <Link
          href="/workspace/discover"
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Start Discovery
        </Link>
        <Link
          href="/shop"
          className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
        >
          Browse Collection
        </Link>
      </div>
    </article>
  );
}
