import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Lock, PlayCircle } from 'lucide-react';
import { getActiveSession } from '@/lib/auth/session';
import { isEnrolled, readPlatform } from '@/lib/data/platformStore';
import { formatInrMinor } from '@/lib/gamification/engine';
import { EnrollButton } from '@/components/EnrollButton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const state = await readPlatform();
  const course = state.courses.find((c) => c.slug === slug && c.status === 'published');
  if (!course) return { title: 'Course Not Found' };
  return {
    title: course.title,
    description: course.shortDescription,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [state, session] = await Promise.all([readPlatform(), getActiveSession()]);
  const course = state.courses.find((c) => c.slug === slug && c.status === 'published');
  if (!course) notFound();

  const enrolled = session ? isEnrolled(state, session.profile.id, course.id) : false;

  return (
    <div className="space-y-8">
      <div className="lumio-card grid gap-6 bg-amber-soft/35 p-7 md:grid-cols-[1.35fr_0.65fr]">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border-2 border-ink bg-white px-3 py-0.5 text-xs font-bold capitalize">
              {course.difficulty}
            </span>
            <span className="rounded-full border-2 border-ink bg-teal-soft px-3 py-0.5 text-xs font-bold">
              {formatInrMinor(course.priceMinor)}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{course.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {course.fullDescription}
          </p>
          <p className="mt-3 text-xs font-bold text-ink">
            Instructor: {course.instructorName} · Est.{' '}
            {Math.max(1, Math.round(course.estimatedMinutes / 60))} hours
          </p>
          <div className="mt-6">
            <EnrollButton
              courseId={course.id}
              courseSlug={course.slug}
              priceMinor={course.priceMinor}
              isAuthenticated={Boolean(session)}
              alreadyEnrolled={enrolled}
            />
          </div>
        </div>

        <aside className="lumio-card-calm space-y-4 p-5">
          <h2 className="font-display text-lg font-extrabold">What you&apos;ll learn</h2>
          <ul className="space-y-2 text-sm">
            {course.outcomes.map((o) => (
              <li key={o} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <span>{o}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink/10 pt-3">
            <p className="text-xs font-bold text-muted">Prerequisites</p>
            <p className="mt-1 text-xs text-muted">{course.prerequisites.join(' ')}</p>
          </div>
        </aside>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold">Curriculum</h2>
        {course.sections.map((section) => (
          <div key={section.id} className="lumio-card-calm overflow-hidden">
            <div className="border-b border-ink/10 bg-white px-5 py-3 font-display text-base font-bold">
              {section.title}
            </div>
            <ul className="divide-y divide-ink/10">
              {section.lessons.map((lesson) => {
                const canOpen = enrolled || lesson.isPreview;
                return (
                  <li
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      {canOpen ? (
                        <PlayCircle className="h-4 w-4 text-teal" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4 text-muted" aria-hidden="true" />
                      )}
                      <span className="font-semibold">{lesson.title}</span>
                      <span className="rounded-full border border-ink/20 bg-cream px-2 py-0.5 text-[11px] font-bold uppercase text-muted">
                        {lesson.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span>{lesson.durationMinutes} min</span>
                      {canOpen ? (
                        <Link
                          href={`/learn/${course.slug}?lesson=${lesson.id}`}
                          className="font-bold text-teal underline"
                        >
                          {lesson.isPreview && !enrolled ? 'Preview' : 'Open'}
                        </Link>
                      ) : (
                        <span>Enroll to unlock</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
