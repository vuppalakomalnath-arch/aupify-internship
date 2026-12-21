import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Flame, Shield, UserCheck, ArrowRight, BookOpen, Trophy, Receipt } from 'lucide-react';
import { getActiveSession } from '@/lib/auth/session';
import { getCourseLessonCount, readPlatform } from '@/lib/data/platformStore';
import { deriveLevel, totalXp } from '@/lib/gamification/engine';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getActiveSession();
  if (!session) {
    redirect('/login');
  }

  const state = await readPlatform();
  const entries = state.xpLedger.filter((e) => e.userId === session.profile.id);
  const xp = totalXp(entries);
  const levelInfo = deriveLevel(xp);
  const streak = state.streaks.find((s) => s.userId === session.profile.id);

  const myEnrollments = state.enrollments.filter((e) => e.userId === session.profile.id);
  const myCourses = myEnrollments
    .map((enr) => {
      const course = state.courses.find((c) => c.id === enr.courseId);
      if (!course) return null;
      const totalLessons = getCourseLessonCount(course);
      const done = state.progress.filter(
        (p) => p.userId === session.profile.id && p.courseId === course.id,
      ).length;
      const pct = totalLessons > 0 ? Math.round((done / totalLessons) * 100) : 0;
      return { course, done, totalLessons, pct };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="space-y-6">
      <section className="lumio-card bg-amber-soft/55 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full border-2 border-ink bg-white px-3 py-0.5 text-xs font-bold">
              Level {levelInfo.level} · {xp} verified XP
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold">
              Welcome, {session.profile.displayName}
            </h1>
            <p className="mt-1 text-sm text-muted">
              <strong className="inline-flex items-center gap-1 text-ink">
                <Flame className="h-4 w-4 text-coral" aria-hidden="true" />
                {streak?.currentStreak ?? 0}-day streak
              </strong>{' '}
              · {myCourses.length} enrolled course{myCourses.length === 1 ? '' : 's'}
            </p>
          </div>
          <Link href="/courses" className="lumio-btn bg-coral px-4 py-2.5 text-sm text-ink">
            Explore Courses
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-5 h-4 overflow-hidden rounded-full border-2 border-ink bg-white">
          <div
            className="h-full bg-gradient-to-r from-amber to-coral"
            style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
          />
        </div>
        <p className="mt-2 text-xs font-semibold text-muted">
          {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP toward Level {levelInfo.level + 1}
        </p>
      </section>

      {myCourses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-extrabold">My Learning</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {myCourses.map(({ course, done, totalLessons, pct }) => (
              <div key={course.id} className="lumio-card space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold">{course.title}</h3>
                    <p className="text-xs text-muted">
                      {done} / {totalLessons} lessons completed ({pct}%)
                    </p>
                  </div>
                  <Link
                    href={`/learn/${course.slug}`}
                    className="lumio-btn bg-teal px-3 py-1.5 text-xs text-white"
                  >
                    Resume
                  </Link>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full border border-ink bg-cream">
                  <div className="h-full bg-teal" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/achievements" className="lumio-card block p-5 hover:bg-cream">
          <Trophy className="h-6 w-6 text-amber" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold">Badges &amp; XP</h2>
          <p className="mt-1 text-xs text-muted">View ledger, streaks &amp; certificates.</p>
        </Link>
        <Link href="/courses" className="lumio-card block p-5 hover:bg-cream">
          <BookOpen className="h-6 w-6 text-teal" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold">Catalog</h2>
          <p className="mt-1 text-xs text-muted">Browse published courses &amp; preview lessons.</p>
        </Link>
        <Link href="/orders" className="lumio-card block p-5 hover:bg-cream">
          <Receipt className="h-6 w-6 text-violet" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold">Orders</h2>
          <p className="mt-1 text-xs text-muted">Immutable demo checkout receipts.</p>
        </Link>
        <Link href="/settings/privacy" className="lumio-card block p-5 hover:bg-cream">
          <Shield className="h-6 w-6 text-coral" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold">Privacy</h2>
          <p className="mt-1 text-xs text-muted">
            Profile: {session.privacy.showPublicProfile ? 'Public' : 'Hidden'} ·{' '}
            <UserCheck className="inline h-3.5 w-3.5" aria-hidden="true" />
          </p>
        </Link>
      </section>
    </div>
  );
}
