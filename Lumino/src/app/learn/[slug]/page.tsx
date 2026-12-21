import { notFound, redirect } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { isEnrolled, readPlatform } from '@/lib/data/platformStore';
import { LessonPlayer, type SafeQuizView } from '@/components/LessonPlayer';

export const dynamic = 'force-dynamic';

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { slug } = await params;
  const { lesson: lessonQuery } = await searchParams;
  const [state, session] = await Promise.all([readPlatform(), getActiveSession()]);

  const course = state.courses.find((c) => c.slug === slug && c.status === 'published');
  if (!course) notFound();

  const allLessons = course.sections.flatMap((s) => s.lessons);
  const activeLesson = allLessons.find((l) => l.id === lessonQuery) ?? allLessons[0];
  if (!activeLesson) notFound();

  const enrolled = session ? isEnrolled(state, session.profile.id, course.id) : false;
  if (!activeLesson.isPreview && !enrolled) {
    if (!session) redirect('/login');
    redirect(`/courses/${course.slug}`);
  }

  const completedLessonIds = session
    ? state.progress
        .filter((p) => p.userId === session.profile.id && p.courseId === course.id)
        .map((p) => p.lessonId)
    : [];

  const initialNote = session
    ? state.notes.find((n) => n.userId === session.profile.id && n.lessonId === activeLesson.id)
        ?.content ?? ''
    : '';

  // Strip correctOptionId before passing quiz to client!
  let safeQuiz: SafeQuizView | null = null;
  if (activeLesson.quizId) {
    const rawQuiz = state.quizzes.find((q) => q.id === activeLesson.quizId);
    if (rawQuiz) {
      safeQuiz = {
        id: rawQuiz.id,
        title: rawQuiz.title,
        passScorePct: rawQuiz.passScorePct,
        maxAttempts: rawQuiz.maxAttempts,
        questions: rawQuiz.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: q.options,
        })),
      };
    }
  }

  const challengeSlug = activeLesson.challengeId
    ? state.challenges.find((ch) => ch.id === activeLesson.challengeId)?.slug ?? null
    : null;

  return (
    <LessonPlayer
      key={activeLesson.id}
      course={course}
      activeLesson={activeLesson}
      completedLessonIds={completedLessonIds}
      enrolled={enrolled}
      initialNote={initialNote}
      quiz={safeQuiz}
      challengeSlug={challengeSlug}
    />
  );
}
