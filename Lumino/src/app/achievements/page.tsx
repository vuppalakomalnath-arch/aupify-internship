import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Award, Flame, Trophy } from 'lucide-react';
import { getActiveSession } from '@/lib/auth/session';
import { getBadges, readPlatform } from '@/lib/data/platformStore';
import { deriveLevel, evaluateUnlockedBadges, totalXp } from '@/lib/gamification/engine';

export const dynamic = 'force-dynamic';

export default async function AchievementsPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  const state = await readPlatform();
  const entries = state.xpLedger.filter((e) => e.userId === session.profile.id);
  const xp = totalXp(entries);
  const levelInfo = deriveLevel(xp);
  const streak = state.streaks.find((s) => s.userId === session.profile.id);

  const lessonsCompleted = state.progress.filter((p) => p.userId === session.profile.id).length;
  const quizzesPassed = new Set(
    state.quizAttempts.filter((a) => a.userId === session.profile.id && a.passed).map((a) => a.quizId),
  ).size;
  const coursesCompleted = state.certificates.filter(
    (c) => c.userId === session.profile.id && !c.revokedAt,
  ).length;

  const badges = evaluateUnlockedBadges(getBadges(), {
    lessonsCompleted,
    quizzesPassed,
    coursesCompleted,
    xpTotal: xp,
    longestStreak: streak?.longestStreak ?? 0,
  });

  const certs = state.certificates.filter((c) => c.userId === session.profile.id);

  return (
    <div className="space-y-8">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-amber-soft px-3 py-0.5 text-xs font-bold">
          Verified Progress
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
          Achievements &amp; XP Ledger
        </h1>
      </div>
      <section className="lumio-card grid gap-6 bg-violet-soft/45 p-6 sm:grid-cols-3">
        <div>
          <span className="text-xs font-bold uppercase text-muted">Level</span>
          <p className="mt-1 font-display text-4xl font-extrabold">Level {levelInfo.level}</p>
          <p className="text-xs font-semibold text-muted">
            {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP to next level
          </p>
          <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
            <div
              className="h-full bg-gradient-to-r from-amber to-coral"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-muted">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Verified XP
          </span>
          <p className="mt-1 font-display text-4xl font-extrabold">{xp}</p>
          <p className="text-xs text-muted">Derived strictly from append-only XP ledger.</p>
        </div>
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-muted">
            <Flame className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
            Daily Streak
          </span>
          <p className="mt-1 font-display text-4xl font-extrabold">
            {streak?.currentStreak ?? 0} {(streak?.currentStreak ?? 0) === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs text-muted">
            Longest: {streak?.longestStreak ?? 0}{' '}
            {(streak?.longestStreak ?? 0) === 1 ? 'day' : 'days'} · TZ: {session.profile.timezone}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold">Badges</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`lumio-card p-5 ${b.unlocked ? 'bg-amber-soft/55' : 'bg-white opacity-60'}`}
            >
              <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold">
                {b.unlocked ? 'Unlocked' : 'Locked'}
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold">{b.name}</h3>
              <p className="mt-1 text-xs text-muted">{b.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold">Certificates ({certs.length})</h2>
          <Link href="/orders" className="text-xs font-bold text-teal underline">
            View Demo Orders →
          </Link>
        </div>
        {certs.length === 0 ? (
          <p className="lumio-card-calm p-5 text-sm text-muted">
            Complete all lessons in a course to earn a verifiable certificate.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {certs.map((cert) => (
              <div key={cert.id} className="lumio-card p-5">
                <Award className="h-5 w-5 text-teal" aria-hidden="true" />
                <h3 className="mt-2 font-display text-lg font-extrabold">
                  {cert.courseTitleSnapshot}
                </h3>
                <p className="text-xs text-muted">ID: {cert.verificationId}</p>
                <Link
                  href={`/verify/${cert.verificationId}`}
                  className="mt-2 inline-block text-xs font-bold text-teal underline"
                >
                  Open public verification →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold">Append-Only XP Ledger</h2>
        {entries.length === 0 ? (
          <p className="lumio-card-calm p-5 text-sm text-muted">
            No XP events recorded yet. Complete a lesson or quiz to earn verified XP.
          </p>
        ) : (
          <div className="lumio-card-calm divide-y divide-ink/10">
            {entries
              .slice()
              .reverse()
              .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{entry.label}</p>
                    <p className="text-xs text-muted">{entry.createdAt.slice(0, 10)}</p>
                  </div>
                  <span className="rounded-full border-2 border-ink bg-teal-soft px-3 py-0.5 text-xs font-extrabold">
                    +{entry.amount} XP
                  </span>
                </div>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
