import { describe, expect, it } from 'vitest';
import {
  advanceStreak,
  deriveLevel,
  evaluateUnlockedBadges,
  formatInrMinor,
  toLocalDateString,
  totalXp,
  XP_VALUES,
} from '@/lib/gamification/engine';
import {
  addXpIdempotent,
  isBlockedBetween,
  type PlatformState,
} from '@/lib/data/platformStore';
import { SEED_BADGES } from '@/lib/data/seed';

function emptyState(): PlatformState {
  return {
    categories: [],
    courses: [],
    quizzes: [],
    quizAttempts: [],
    challenges: [],
    codeDrafts: [],
    enrollments: [],
    progress: [],
    bookmarks: [],
    notes: [],
    orders: [],
    xpLedger: [],
    streaks: [],
    posts: [],
    follows: [],
    blocks: [],
    reports: [],
    notifications: [],
    certificates: [],
    auditLogs: [],
    processedWebhookEventIds: [],
  };
}

describe('Gamification XP Ledger & Idempotency', () => {
  it('awards XP once per idempotency key and blocks replay farming', () => {
    const state = emptyState();
    const first = addXpIdempotent(state, {
      userId: 'u1',
      sourceType: 'lesson_complete',
      sourceId: 'les-1',
      amount: XP_VALUES.lesson_complete,
      idempotencyKey: 'lesson:les-1',
      label: 'Lesson 1',
    });
    const replay = addXpIdempotent(state, {
      userId: 'u1',
      sourceType: 'lesson_complete',
      sourceId: 'les-1',
      amount: XP_VALUES.lesson_complete,
      idempotencyKey: 'lesson:les-1',
      label: 'Lesson 1',
    });
    expect(first.awarded).toBe(true);
    expect(replay.awarded).toBe(false);
    expect(totalXp(state.xpLedger)).toBe(20);
  });

  it('derives level deterministically from verified XP', () => {
    expect(deriveLevel(0)).toEqual({
      level: 1,
      currentLevelXp: 0,
      nextLevelXp: 200,
      progressPct: 0,
    });
    expect(deriveLevel(250)).toEqual({
      level: 2,
      currentLevelXp: 50,
      nextLevelXp: 200,
      progressPct: 25,
    });
  });

  it('handles streak increments, same-day deduplication, and missed-day resets', () => {
    const day1 = new Date('2026-12-10T10:00:00Z');
    const s1 = advanceStreak(null, 'u1', day1, 'UTC');
    expect(s1.currentStreak).toBe(1);

    const sameDay = advanceStreak(s1, 'u1', new Date('2026-12-10T22:00:00Z'), 'UTC');
    expect(sameDay.currentStreak).toBe(1);

    const day2 = advanceStreak(s1, 'u1', new Date('2026-12-11T09:00:00Z'), 'UTC');
    expect(day2.currentStreak).toBe(2);
    expect(day2.longestStreak).toBe(2);

    const afterGap = advanceStreak(day2, 'u1', new Date('2026-12-14T09:00:00Z'), 'UTC');
    expect(afterGap.currentStreak).toBe(1);
    expect(afterGap.longestStreak).toBe(2);
  });

  it('respects user timezone when computing local day boundary', () => {
    const lateUtc = new Date('2026-12-19T20:00:00Z');
    expect(toLocalDateString(lateUtc, 'UTC')).toBe('2026-12-19');
    expect(toLocalDateString(lateUtc, 'Asia/Kolkata')).toBe('2026-12-20');
  });

  it('unlocks badges accurately from verified metrics', () => {
    const evaluated = evaluateUnlockedBadges(SEED_BADGES, {
      lessonsCompleted: 1,
      quizzesPassed: 1,
      coursesCompleted: 0,
      xpTotal: 120,
      longestStreak: 3,
    });
    expect(evaluated.find((b) => b.slug === 'first-spark')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.slug === 'sharp-mind')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.slug === 'rising-learner')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.slug === 'seven-day-rhythm')?.unlocked).toBe(false);
    expect(evaluated.find((b) => b.slug === 'track-finisher')?.unlocked).toBe(false);
  });
});

describe('Commerce formatting & Community blocking', () => {
  it('formats integer paise minor units accurately', () => {
    expect(formatInrMinor(0)).toBe('Free');
    expect(formatInrMinor(149900)).toContain('1,499');
  });

  it('enforces bidirectional blocking between learners', () => {
    const state = emptyState();
    state.blocks.push({ blockerId: 'alice', blockedId: 'bob' });
    expect(isBlockedBetween(state, 'alice', 'bob')).toBe(true);
    expect(isBlockedBetween(state, 'bob', 'alice')).toBe(true);
    expect(isBlockedBetween(state, 'alice', 'carol')).toBe(false);
  });
});
