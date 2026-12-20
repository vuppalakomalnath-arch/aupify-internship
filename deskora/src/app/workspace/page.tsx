import Link from 'next/link';
import { ArrowRight, Box, Compass, Sparkles } from 'lucide-react';

export default function WorkspaceEntryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          Guided Workspace Builder
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)] sm:text-5xl">
          Start the way you prefer
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
          Answer five quick questions for a tailored desk recommendation, pick a curated
          preset, or jump straight into the 3D studio.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Link
          href="/workspace/discover"
          className="group flex flex-col rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-elevated)] p-6 transition hover:bg-[var(--accent-soft)]/40"
        >
          <Compass className="h-6 w-6 text-[var(--accent)]" />
          <h2 className="mt-5 font-serif text-xl font-medium text-[var(--ink)]">
            Guided discovery
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Tell us your role, room size, existing gear, and budget in under two minutes.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-[var(--accent)]">
            Start quiz <ArrowRight className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/inspiration"
          className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
        >
          <Sparkles className="h-6 w-6 text-[var(--accent)]" />
          <h2 className="mt-5 font-serif text-xl font-medium text-[var(--ink)]">
            Start from a preset
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Browse 7 practical room layouts for students, devs, editors, designers and gamers.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
            Browse presets <ArrowRight className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/studio/starter"
          className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
        >
          <Box className="h-6 w-6 text-[var(--accent)]" />
          <h2 className="mt-5 font-serif text-xl font-medium text-[var(--ink)]">
            Jump into 3D Studio
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Arrange, rotate, recolor, and save products directly in the interactive room.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
            Open Studio <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}
