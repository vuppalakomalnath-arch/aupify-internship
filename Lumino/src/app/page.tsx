import Link from 'next/link';
import { Flame, ShieldCheck, Code2, Award, ArrowRight } from 'lucide-react';
import { getActiveSession } from '@/lib/auth/session';

export default async function HomePage() {
  const session = await getActiveSession();

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-amber-soft px-3.5 py-1 text-xs font-bold text-ink">
            Learn · Practice · Achieve · Connect
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Make every coding session feel like real progress.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Structured courses, hands-on coding practice, server-verified XP &amp; streaks, and a
            privacy-conscious learner community—built for individual learners.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {session ? (
              <Link
                href="/dashboard"
                className="lumio-btn bg-coral px-5 py-3 text-sm text-ink"
              >
                Open Quest Board
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="lumio-btn bg-coral px-5 py-3 text-sm text-ink"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="lumio-btn bg-white px-5 py-3 text-sm text-ink"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <aside className="lumio-card bg-violet-soft/50 p-6">
          <div className="flex items-center justify-between">
            <span className="rounded-full border-2 border-ink bg-white px-3 py-0.5 text-xs font-bold">
              Level 1 · Ready
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-ink">
              <Flame className="h-4 w-4 text-coral" aria-hidden="true" />
              Daily streaks
            </span>
          </div>
          <p className="mt-5 font-display text-3xl font-extrabold">Privacy First</p>
          <p className="mt-1 text-sm text-muted">
            Public profiles start <strong className="text-ink">hidden by default</strong>. Emails,
            enrollments, and private notes are never leaked on public views.
          </p>
          <div className="mt-5 h-4 overflow-hidden rounded-full border-2 border-ink bg-amber-soft/60">
            <div className="h-full w-1/3 bg-gradient-to-r from-amber to-coral" />
          </div>
          <p className="mt-2 text-xs font-semibold text-muted">
            Foundation active · Next: Course Catalog &amp; Authoring (Milestone 3)
          </p>
        </aside>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <div className="lumio-card bg-amber-soft/45 p-5">
          <Code2 className="h-6 w-6 text-ink" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold">5-Language Practice</h2>
          <p className="mt-1.5 text-sm text-muted">
            Python, Java, JavaScript, HTML &amp; CSS live preview with strict isolated execution
            rules—never running untrusted code in the web server.
          </p>
        </div>
        <div className="lumio-card bg-teal-soft/55 p-5">
          <ShieldCheck className="h-6 w-6 text-teal" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold">Verified Progress</h2>
          <p className="mt-1.5 text-sm text-muted">
            Dual-layer authorization (server checks + PostgreSQL FORCE RLS) and append-only XP
            rewards prevent spoofing and cross-user leaks.
          </p>
        </div>
        <div className="lumio-card bg-white p-5">
          <Award className="h-6 w-6 text-violet" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold">Opt-In Community</h2>
          <p className="mt-1.5 text-sm text-muted">
            Share milestones and study tips with blocking, confidential reporting, and opt-in
            leaderboards controlled in your Privacy Settings.
          </p>
        </div>
      </section>
    </div>
  );
}
