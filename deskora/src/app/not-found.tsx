import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">404</p>
      <h1 className="mt-3 font-serif text-3xl font-medium text-[var(--ink)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 text-sm text-[var(--ink-muted)]">
        The desk, product, or guide you looked for does not exist or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          Back home
        </Link>
        <Link
          href="/shop"
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
        >
          Browse catalog
        </Link>
      </div>
    </div>
  );
}
