import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use — DESKORA',
  description: 'Terms of use for DESKORA.',
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Terms</p>
      <h1 className="font-serif text-4xl font-medium text-[var(--ink)]">Terms of Use</h1>
      <div className="space-y-3 text-sm leading-relaxed text-[var(--ink-muted)]">
        <p>
          All prices are listed in Indian Rupees (INR). Submitting delivery details creates an
          order request without charging any payment card online.
        </p>
        <p>
          Interactive 3D previews represent real-world metric dimensions to assist with room
          planning; verify exact measurements in each product&apos;s specification table.
        </p>
      </div>
    </article>
  );
}
