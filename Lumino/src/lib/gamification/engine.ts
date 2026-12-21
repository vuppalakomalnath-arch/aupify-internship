import type { BadgeDefinition, StreakRecord, XpLedgerEntry } from '@/lib/data/types';

export const XP_VALUES = {
  lesson_complete: 20,
  quiz_pass: 30,
  challenge_solve: 40,
  course_complete: 200,
  streak_7_bonus: 100,
  daily_goal: 25,
} as const;

export function totalXp(entries: readonly XpLedgerEntry[]): number {
  return entries.reduce((sum, e) => sum + e.amount, 0);
}

/** Deterministic level curve derived strictly from verified XP ledger totals. */
export function deriveLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const perLevel = 200;
  const level = Math.floor(safeXp / perLevel) + 1;
  const currentLevelXp = safeXp % perLevel;
  return {
    level,
    currentLevelXp,
    nextLevelXp: perLevel,
    progressPct: Math.min(100, Math.round((currentLevelXp / perLevel) * 100)),
  };
}

/** Formats a UTC timestamp into YYYY-MM-DD in the learner's IANA timezone. */
export function toLocalDateString(date: Date, timeZone = 'UTC'): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function diffDays(prevYmd: string, nextYmd: string): number {
  const prev = Date.parse(`${prevYmd}T00:00:00Z`);
  const next = Date.parse(`${nextYmd}T00:00:00Z`);
  return Math.round((next - prev) / (1000 * 60 * 60 * 24));
}

export function advanceStreak(
  existing: StreakRecord | null,
  userId: string,
  now: Date,
  timeZone = 'UTC',
): StreakRecord {
  const today = toLocalDateString(now, timeZone);
  if (!existing || !existing.lastActiveLocalDate) {
    return {
      userId,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveLocalDate: today,
    };
  }

  const gap = diffDays(existing.lastActiveLocalDate, today);
  if (gap <= 0) {
    return existing; // Same local day (or clock drift): deduplicate cleanly
  }
  const currentStreak = gap === 1 ? existing.currentStreak + 1 : 1;
  return {
    userId,
    currentStreak,
    longestStreak: Math.max(existing.longestStreak, currentStreak),
    lastActiveLocalDate: today,
  };
}

export function evaluateUnlockedBadges(
  badges: readonly BadgeDefinition[],
  metrics: {
    lessonsCompleted: number;
    quizzesPassed: number;
    coursesCompleted: number;
    xpTotal: number;
    longestStreak: number;
  },
): Array<BadgeDefinition & { unlocked: boolean }> {
  return badges.map((badge) => {
    let unlocked = false;
    switch (badge.thresholdType) {
      case 'lessons':
        unlocked = metrics.lessonsCompleted >= badge.thresholdValue;
        break;
      case 'quizzes':
        unlocked = metrics.quizzesPassed >= badge.thresholdValue;
        break;
      case 'courses':
        unlocked = metrics.coursesCompleted >= badge.thresholdValue;
        break;
      case 'xp':
        unlocked = metrics.xpTotal >= badge.thresholdValue;
        break;
      case 'streak':
        unlocked = metrics.longestStreak >= badge.thresholdValue;
        break;
    }
    return { ...badge, unlocked };
  });
}

export function formatInrMinor(amountMinor: number): string {
  if (amountMinor === 0) return 'Free';
  const rupees = amountMinor / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
  }).format(rupees);
}
