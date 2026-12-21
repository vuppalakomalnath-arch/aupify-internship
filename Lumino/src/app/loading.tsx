export default function LoadingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4" role="status" aria-live="polite">
      <div className="h-10 w-56 animate-pulse rounded-xl bg-ink/10" />
      <div className="h-32 w-full animate-pulse rounded-2xl bg-ink/10" />
      <span className="sr-only">Loading LUMIO…</span>
    </div>
  );
}
