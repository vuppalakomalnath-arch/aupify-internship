import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  SEED_BADGES,
  SEED_CATEGORIES,
  SEED_CHALLENGES,
  SEED_COURSES,
  SEED_POSTS,
  SEED_QUIZZES,
} from '@/lib/data/seed';
import { advanceStreak, XP_VALUES } from '@/lib/gamification/engine';
import type {
  AuditLogRecord,
  BlockRecord,
  BookmarkRecord,
  CertificateRecord,
  CodeDraft,
  CodingChallenge,
  CommunityPost,
  ContentReport,
  CourseCategory,
  CourseRecord,
  EnrollmentRecord,
  FollowRecord,
  LessonProgressRecord,
  NoteRecord,
  NotificationItem,
  OrderRecord,
  QuizAttempt,
  QuizRecord,
  StreakRecord,
  XpLedgerEntry,
} from '@/lib/data/types';

export interface PlatformState {
  categories: CourseCategory[];
  courses: CourseRecord[];
  quizzes: QuizRecord[];
  quizAttempts: QuizAttempt[];
  challenges: CodingChallenge[];
  codeDrafts: CodeDraft[];
  enrollments: EnrollmentRecord[];
  progress: LessonProgressRecord[];
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  orders: OrderRecord[];
  xpLedger: XpLedgerEntry[];
  streaks: StreakRecord[];
  posts: CommunityPost[];
  follows: FollowRecord[];
  blocks: BlockRecord[];
  reports: ContentReport[];
  notifications: NotificationItem[];
  certificates: CertificateRecord[];
  auditLogs: AuditLogRecord[];
  processedWebhookEventIds: string[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const PLATFORM_DB_PATH = path.join(DATA_DIR, 'lumio-platform.json');

function createInitialState(): PlatformState {
  return {
    categories: SEED_CATEGORIES,
    courses: SEED_COURSES,
    quizzes: SEED_QUIZZES,
    quizAttempts: [],
    challenges: SEED_CHALLENGES,
    codeDrafts: [],
    enrollments: [],
    progress: [],
    bookmarks: [],
    notes: [],
    orders: [],
    xpLedger: [],
    streaks: [],
    posts: SEED_POSTS,
    follows: [],
    blocks: [],
    reports: [],
    notifications: [],
    certificates: [],
    auditLogs: [],
    processedWebhookEventIds: [],
  };
}

export async function readPlatform(): Promise<PlatformState> {
  try {
    const raw = await readFile(PLATFORM_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    return { ...createInitialState(), ...parsed };
  } catch {
    const fresh = createInitialState();
    await writePlatform(fresh);
    return fresh;
  }
}

export async function writePlatform(state: PlatformState): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(PLATFORM_DB_PATH, JSON.stringify(state, null, 2), 'utf8');
}

export function getBadges() {
  return SEED_BADGES;
}

export function addXpIdempotent(
  state: PlatformState,
  entry: Omit<XpLedgerEntry, 'id' | 'createdAt'>,
): { awarded: boolean; entry?: XpLedgerEntry } {
  if (
    state.xpLedger.some(
      (e) => e.userId === entry.userId && e.idempotencyKey === entry.idempotencyKey,
    )
  ) {
    return { awarded: false };
  }
  const created: XpLedgerEntry = {
    ...entry,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  state.xpLedger.push(created);
  return { awarded: true, entry: created };
}

export function recordActivityAndStreak(
  state: PlatformState,
  userId: string,
  timeZone: string,
): { streak: StreakRecord; bonusAwarded: boolean } {
  const existing = state.streaks.find((s) => s.userId === userId) ?? null;
  const next = advanceStreak(existing, userId, new Date(), timeZone);
  const idx = state.streaks.findIndex((s) => s.userId === userId);
  if (idx === -1) state.streaks.push(next);
  else state.streaks[idx] = next;

  let bonusAwarded = false;
  if (next.currentStreak === 7) {
    bonusAwarded = addXpIdempotent(state, {
      userId,
      sourceType: 'streak_bonus',
      sourceId: 'streak-7',
      amount: XP_VALUES.streak_7_bonus,
      idempotencyKey: `streak-7-${next.lastActiveLocalDate}`,
      label: '7-day learning streak bonus',
    }).awarded;
  }
  return { streak: next, bonusAwarded };
}

export function isEnrolled(state: PlatformState, userId: string, courseId: string): boolean {
  return state.enrollments.some((e) => e.userId === userId && e.courseId === courseId);
}

export function getCourseLessonCount(course: CourseRecord): number {
  return course.sections.reduce((acc, s) => acc + s.lessons.filter((l) => l.isPublished).length, 0);
}

export function pushNotification(
  state: PlatformState,
  userId: string,
  title: string,
  message: string,
): void {
  state.notifications.unshift({
    id: randomUUID(),
    userId,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  });
  if (state.notifications.length > 500) {
    state.notifications = state.notifications.slice(0, 500);
  }
}

export function logAudit(
  state: PlatformState,
  actorId: string,
  actorName: string,
  action: string,
  targetType: string,
  targetId: string,
  reason: string,
): void {
  state.auditLogs.unshift({
    id: randomUUID(),
    actorId,
    actorName,
    action,
    targetType,
    targetId,
    reason,
    createdAt: new Date().toISOString(),
  });
}

export function isBlockedBetween(
  state: PlatformState,
  userA: string,
  userB: string,
): boolean {
  return state.blocks.some(
    (b) =>
      (b.blockerId === userA && b.blockedId === userB) ||
      (b.blockerId === userB && b.blockedId === userA),
  );
}
