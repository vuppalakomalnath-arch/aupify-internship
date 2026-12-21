import type { Metadata } from 'next';
import { readPlatform } from '@/lib/data/platformStore';
import { CoursesBrowser } from '@/components/CoursesBrowser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Explore Courses',
  description:
    'Discover published courses in Web Development, Python, and Java with hands-on practice inside LUMIO.',
};

export default async function CoursesPage() {
  const state = await readPlatform();
  const published = state.courses
    .filter((c) => c.status === 'published')
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      categorySlug: c.categorySlug,
      instructorName: c.instructorName,
      title: c.title,
      shortDescription: c.shortDescription,
      difficulty: c.difficulty,
      priceMinor: c.priceMinor,
      currency: c.currency,
      estimatedMinutes: c.estimatedMinutes,
      lessonCount: c.sections.reduce((acc, s) => acc + s.lessons.length, 0),
    }));

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-amber-soft px-3 py-0.5 text-xs font-bold">
          Published Catalog
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Explore Courses</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Only published, available courses appear here. Every paid course uses transparent integer
          INR pricing. Reviews are shown only from verified enrolled learners.
        </p>
      </div>
      <CoursesBrowser categories={state.categories} initialCourses={published} />
    </div>
  );
}
