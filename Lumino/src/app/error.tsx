'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="lumio-card mx-auto max-w-lg p-8 text-center">
      <h1 className="font-display text-2xl font-extrabold">Something went sideways</h1>
      <p className="mt-2 text-sm text-muted">
        We couldn&apos;t load this page cleanly. Your data is safe—try refreshing the view.
      </p>
      <button
        type="button"
        onClick={reset}
        className="lumio-btn mt-5 bg-coral px-5 py-2.5 text-sm text-ink"
      >
        Try again
      </button>
    </div>
  );
}
