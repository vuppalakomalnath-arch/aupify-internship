import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="lumio-card mx-auto max-w-lg p-8 text-center">
      <span className="inline-block rounded-full border-2 border-ink bg-amber-soft px-3 py-1 text-xs font-bold">
        404
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        This page doesn&apos;t exist—or it belongs to a private profile you can&apos;t view.
      </p>
      <Link href="/" className="lumio-btn mt-6 bg-coral px-5 py-2.5 text-sm text-ink">
        Back to Home
      </Link>
    </div>
  );
}
