import Link from 'next/link';
import { Code2 } from 'lucide-react';
import { readPlatform } from '@/lib/data/platformStore';

export const dynamic = 'force-dynamic';

export default async function PlaygroundIndexPage() {
  const state = await readPlatform();
  const challenges = state.challenges.filter((c) => c.isPublished);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-teal-soft px-3 py-0.5 text-xs font-bold">
          Practice Lab · 5 Languages
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Coding Playground</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          HTML &amp; CSS run live inside a strictly sandboxed preview iframe. Python, Java, and
          JavaScript grading require an isolated server-side runner (never simulated when
          unavailable).
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {challenges.map((ch) => (
          <article key={ch.id} className="lumio-card flex flex-col p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-ink bg-amber-soft px-2.5 py-0.5 text-xs font-bold uppercase">
                {ch.language === 'html_css' ? 'HTML & CSS' : ch.language}
              </span>
              <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold capitalize">
                {ch.difficulty}
              </span>
              <span className="text-xs font-semibold text-muted">{ch.topic}</span>
            </div>
            <h2 className="mt-3 font-display text-xl font-extrabold">{ch.title}</h2>
            <p className="mt-1.5 text-sm text-muted">{ch.instructionsMd}</p>
            <Link
              href={`/playground/${ch.slug}`}
              className="lumio-btn mt-5 bg-coral py-2.5 text-sm text-ink"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              Open Challenge →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
