import type { Capability } from '@/lib/validation/identity';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'in_review' | 'published' | 'archived';
export type LessonType = 'video' | 'article' | 'download' | 'coding' | 'quiz';
export type CodingLanguage = 'python' | 'java' | 'javascript' | 'html_css';

export interface CourseCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface LessonItem {
  id: string;
  sectionId: string;
  title: string;
  type: LessonType;
  durationMinutes: number;
  isPreview: boolean;
  isPublished: boolean;
  position: number;
  contentMd: string;
  challengeId?: string;
  quizId?: string;
}

export interface CourseSection {
  id: string;
  title: string;
  position: number;
  lessons: LessonItem[];
}

export interface CourseRecord {
  id: string;
  slug: string;
  categorySlug: string;
  ownerId: string;
  instructorName: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  difficulty: Difficulty;
  priceMinor: number; // integer paise (INR)
  currency: 'INR';
  status: CourseStatus;
  outcomes: string[];
  prerequisites: string[];
  estimatedMinutes: number;
  sections: CourseSection[];
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string; // SERVER-ONLY — never return to client!
  explanation: string;
}

export interface QuizRecord {
  id: string;
  courseId: string;
  lessonId: string;
  title: string;
  passScorePct: number;
  maxAttempts: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  scorePct: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  submittedAt: string;
}

export interface CodingChallenge {
  id: string;
  slug: string;
  title: string;
  language: CodingLanguage;
  difficulty: Difficulty;
  topic: string;
  instructionsMd: string;
  starterCode: string;
  exampleInput: string;
  exampleOutput: string;
  isPublished: boolean;
}

export interface CodeDraft {
  userId: string;
  challengeId: string;
  code: string;
  updatedAt: string;
}

export interface EnrollmentRecord {
  id: string;
  userId: string;
  courseId: string;
  source: 'free' | 'order' | 'demo_order' | 'admin_grant';
  status: 'active' | 'completed';
  createdAt: string;
}

export interface LessonProgressRecord {
  userId: string;
  courseId: string;
  lessonId: string;
  completedAt: string;
}

export interface BookmarkRecord {
  userId: string;
  courseId: string;
  lessonId: string;
  createdAt: string;
}

export interface NoteRecord {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  content: string;
  updatedAt: string;
}

export interface OrderItemSnapshot {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  unitPriceMinor: number;
  currency: 'INR';
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  userId: string;
  status: 'pending' | 'paid' | 'demo_paid' | 'failed' | 'refunded';
  mode: 'demo' | 'razorpay_test' | 'razorpay_live';
  providerOrderId?: string;
  providerPaymentId?: string;
  subtotalMinor: number;
  totalMinor: number;
  currency: 'INR';
  idempotencyKey: string;
  items: OrderItemSnapshot[];
  createdAt: string;
}

export interface XpLedgerEntry {
  id: string;
  userId: string;
  sourceType:
    | 'lesson_complete'
    | 'quiz_pass'
    | 'challenge_solve'
    | 'course_complete'
    | 'streak_bonus'
    | 'daily_goal'
    | 'admin_adjustment';
  sourceId: string;
  amount: number;
  idempotencyKey: string;
  label: string;
  createdAt: string;
}

export interface StreakRecord {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveLocalDate: string | null; // YYYY-MM-DD in user timezone
}

export interface BadgeDefinition {
  id: string;
  slug: string;
  name: string;
  description: string;
  thresholdType: 'lessons' | 'xp' | 'streak' | 'courses' | 'quizzes';
  thresholdValue: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  tag: string;
  body: string;
  status: 'visible' | 'removed';
  reactionUserIds: string[];
  comments: {
    id: string;
    authorId: string;
    authorUsername: string;
    authorDisplayName: string;
    body: string;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface FollowRecord {
  followerId: string;
  followingId: string;
}

export interface BlockRecord {
  blockerId: string;
  blockedId: string;
}

export interface ContentReport {
  id: string;
  reporterId: string; // NEVER exposed to reported user
  targetType: 'post' | 'user';
  targetId: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface CertificateRecord {
  id: string;
  verificationId: string;
  userId: string;
  displayNameSnapshot: string;
  courseId: string;
  courseTitleSnapshot: string;
  issuerNameSnapshot: string;
  issuedAt: string;
  revokedAt: string | null;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string;
  createdAt: string;
}

export interface PlatformUserSummary {
  id: string;
  username: string;
  displayName: string;
  capabilities: Capability[];
  leaderboardOptIn: boolean;
}
