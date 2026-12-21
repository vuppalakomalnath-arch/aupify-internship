import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import {
  addXpIdempotent,
  readPlatform,
  recordActivityAndStreak,
  writePlatform,
} from '@/lib/data/platformStore';
import { XP_VALUES } from '@/lib/gamification/engine';

const submitQuizSchema = z
  .object({
    answers: z.record(z.string(), z.string()),
  })
  .strict();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = submitQuizSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid quiz submission.' }, { status: 400 });

  const state = await readPlatform();
  const quiz = state.quizzes.find((q) => q.id === id);
  if (!quiz) return NextResponse.json({ error: 'Quiz not found.' }, { status: 404 });

  const priorAttempts = state.quizAttempts.filter(
    (a) => a.quizId === quiz.id && a.userId === session.profile.id,
  ).length;
  if (priorAttempts >= quiz.maxAttempts) {
    return NextResponse.json({ error: 'Maximum quiz attempts reached.' }, { status: 429 });
  }

  // Server-side grading — answer key NEVER left the server
  let correctCount = 0;
  const feedback = quiz.questions.map((q) => {
    const chosen = parsed.data.answers[q.id];
    const isCorrect = chosen === q.correctOptionId;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalCount = quiz.questions.length;
  const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = scorePct >= quiz.passScorePct;

  const attempt = {
    id: randomUUID(),
    quizId: quiz.id,
    userId: session.profile.id,
    scorePct,
    passed,
    correctCount,
    totalCount,
    submittedAt: new Date().toISOString(),
  };
  state.quizAttempts.push(attempt);

  let xpAwarded = 0;
  if (passed) {
    const xpRes = addXpIdempotent(state, {
      userId: session.profile.id,
      sourceType: 'quiz_pass',
      sourceId: quiz.id,
      amount: XP_VALUES.quiz_pass,
      idempotencyKey: `quiz:${quiz.id}`,
      label: `Passed quiz: ${quiz.title}`,
    });
    if (xpRes.awarded) xpAwarded = XP_VALUES.quiz_pass;
    recordActivityAndStreak(state, session.profile.id, session.profile.timezone);
  }

  await writePlatform(state);
  return NextResponse.json({
    ok: true,
    scorePct,
    passed,
    correctCount,
    totalCount,
    xpAwarded,
    attemptsRemaining: Math.max(0, quiz.maxAttempts - (priorAttempts + 1)),
    feedback,
  });
}
