import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — DESKORA',
  description: 'How DESKORA handles saved workspaces, accounts, and order records.',
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Privacy</p>
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">Privacy Policy</h1>
      <p className="text-sm text-[var(--ink-muted)]">
        DESKORA minimizes data collection and never asks for payment card numbers, CVVs, or
        medical information.
      </p>
      <section className="space-y-2 text-sm leading-relaxed text-[var(--ink-muted)]">
        <h2 className="text-lg font-semibold text-[var(--ink)]">Workspaces &amp; preferences</h2>
        <p>
          Discovery answers and unsynced workspace drafts are stored in your browser until you
          choose to create an account and sync them.
        </p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-[var(--ink-muted)]">
        <h2 className="text-lg font-semibold text-[var(--ink)]">Accounts &amp; orders</h2>
        <p>
          Account passwords are stored securely using salted scrypt hashes and protected with{' '}
          <code>HttpOnly</code> session cookies. Shared workspace links expose layout items only
          and never reveal personal contact details.
        </p>
      </section>
    </article>
  );
}
