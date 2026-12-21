import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import {
  addXpIdempotent,
  getCourseLessonCount,
  isEnrolled,
  pushNotification,
  readPlatform,
  recordActivityAndStreak,
  writePlatform,
} from '@/lib/data/platformStore';
import { XP_VALUES } from '@/lib/gamification/engine';

const progressSchema = z
  .object({
    courseId: z.string().min(1),
    lessonId: z.string().min(1),
  })
  .strict();

export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid progress request.' }, { status: 400 });

  const state = await readPlatform();
  const course = state.courses.find((c) => c.id === parsed.data.courseId);
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });

  const lesson = course.sections
    .flatMap((s) => s.lessons)
    .find((l) => l.id === parsed.data.lessonId);
  if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });

  if (!lesson.isPreview && !isEnrolled(state, session.profile.id, course.id)) {
    return NextResponse.json({ error: 'Enroll to track progress in this course.' }, { status: 403 });
  }

  const already = state.progress.some(
    (p) => p.userId === session.profile.id && p.lessonId === lesson.id,
  );
  if (!already) {
    state.progress.push({
      userId: session.profile.id,
      courseId: course.id,
      lessonId: lesson.id,
      completedAt: new Date().toISOString(),
    });
  }

  const xpResult = addXpIdempotent(state, {
    userId: session.profile.id,
    sourceType: 'lesson_complete',
    sourceId: lesson.id,
    amount: XP_VALUES.lesson_complete,
    idempotencyKey: `lesson:${lesson.id}`,
    label: `Completed lesson: ${lesson.title}`,
  });

  const { streak } = recordActivityAndStreak(state, session.profile.id, session.profile.timezone);

  // Check if entire course is now completed → award +200 XP & issue certificate once
  const totalLessons = getCourseLessonCount(course);
  const doneCount = state.progress.filter(
    (p) => p.userId === session.profile.id && p.courseId === course.id,
  ).length;
  let certificateIssued: string | null = null;
  if (totalLessons > 0 && doneCount >= totalLessons) {
    addXpIdempotent(state, {
      userId: session.profile.id,
      sourceType: 'course_complete',
      sourceId: course.id,
      amount: XP_VALUES.course_complete,
      idempotencyKey: `course:${course.id}`,
      label: `Completed course: ${course.title}`,
    });

    const existingCert = state.certificates.find(
      (c) => c.userId === session.profile.id && c.courseId === course.id,
    );
    if (!existingCert) {
      const verificationId = `LUM-CERT-${randomUUID().slice(0, 8).toUpperCase()}`;
      state.certificates.push({
        id: randomUUID(),
        verificationId,
        userId: session.profile.id,
        displayNameSnapshot: session.profile.displayName,
        courseId: course.id,
        courseTitleSnapshot: course.title,
        issuerNameSnapshot: course.instructorName,
        issuedAt: new Date().toISOString(),
        revokedAt: null,
      });
      certificateIssued = verificationId;
      pushNotification(
        state,
        session.profile.id,
        'Certificate earned!',
        `You completed ${course.title}. Verification ID: ${verificationId}`,
      );
    }
  }

  await writePlatform(state);
  return NextResponse.json({
    ok: true,
    xpAwarded: xpResult.awarded ? XP_VALUES.lesson_complete : 0,
    streak: streak.currentStreak,
    completedCount: doneCount,
    totalLessons,
    certificateIssued,
  });
}
