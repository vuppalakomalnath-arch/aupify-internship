import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact — DESKORA',
  description: 'Contact DESKORA for workspace planning inquiries.',
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Contact</p>
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">Get in touch</h1>
      <p className="text-base leading-relaxed text-[var(--ink-muted)]">
        Have a question about sizing a desk, pairing monitors, or planning a shared room?
        Reach out to our studio team using the details below.
      </p>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-sm text-[var(--ink-muted)] space-y-2">
        <p><strong className="text-[var(--ink)]">Email:</strong> studio@deskora.space</p>
        <p><strong className="text-[var(--ink)]">Hours:</strong> Monday – Friday, 10:00 – 18:00 IST</p>
      </div>
    </article>
  );
}
