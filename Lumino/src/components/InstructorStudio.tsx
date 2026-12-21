'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatInrMinor } from '@/lib/gamification/engine';
import type { CourseCategory, CourseRecord } from '@/lib/data/types';

export function InstructorStudio({
  categories,
  initialCourses,
}: {
  categories: CourseCategory[];
  initialCourses: CourseRecord[];
}) {
  const router = useRouter();
  const [courses, setCourses] = useState(initialCourses);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? 'web-development');
  const [shortDescription, setShortDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [priceRupees, setPriceRupees] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function createCourse(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          categorySlug,
          shortDescription,
          difficulty,
          priceRupees: Number(priceRupees) || 0,
          status: 'draft',
        }),
      });
      const data = (await res.json()) as { course?: CourseRecord; error?: string };
      if (!res.ok || !data.course) {
        setError(data.error ?? 'Could not create course.');
        return;
      }
      setCourses([data.course, ...courses]);
      setTitle('');
      setSlug('');
      setShortDescription('');
      setPriceRupees(0);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(course: CourseRecord) {
    const nextStatus = course.status === 'published' ? 'draft' : 'published';
    const res = await fetch('/api/instructor/courses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: course.id, status: nextStatus }),
    });
    if (res.ok) {
      setCourses(courses.map((c) => (c.id === course.id ? { ...c, status: nextStatus } : c)));
      router.refresh();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={createCourse} className="lumio-card space-y-4 p-6">
        <h2 className="font-display text-xl font-extrabold">Create Draft Course</h2>
        <div>
          <label htmlFor="ic-title" className="block text-sm font-bold">Title</label>
          <input
            id="ic-title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slug) {
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                );
              }
            }}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="ic-slug" className="block text-sm font-bold">URL Slug</label>
          <input
            id="ic-slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ic-cat" className="block text-sm font-bold">Category</label>
            <select
              id="ic-cat"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ic-diff" className="block text-sm font-bold">Difficulty</label>
            <select
              id="ic-diff"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="ic-price" className="block text-sm font-bold">Price (INR, 0 for Free)</label>
          <input
            id="ic-price"
            type="number"
            min={0}
            value={priceRupees}
            onChange={(e) => setPriceRupees(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="ic-desc" className="block text-sm font-bold">Short description</label>
          <textarea
            id="ic-desc"
            required
            rows={3}
            minLength={10}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-xl border-2 border-ink bg-coral/20 px-3 py-2 text-sm font-bold">
            {error}
          </p>
        )}
        <button type="submit" disabled={saving} className="lumio-btn w-full bg-coral py-2.5 text-sm text-ink">
          {saving ? 'Creating…' : 'Create Draft'}
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold">Your Courses ({courses.length})</h2>
        {courses.length === 0 ? (
          <div className="lumio-card-calm p-6 text-sm text-muted">
            No authored courses yet. Create your first draft on the left—only published courses
            appear in the public catalog.
          </div>
        ) : (
          courses.map((course) => (
            <article key={course.id} className="lumio-card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${
                      course.status === 'published' ? 'bg-teal-soft' : 'bg-amber-soft'
                    }`}
                  >
                    {course.status}
                  </span>
                  <span className="text-xs font-bold text-muted">
                    {formatInrMinor(course.priceMinor)}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-extrabold">{course.title}</h3>
              </div>
              <div className="flex gap-2">
                {course.status === 'published' && (
                  <Link
                    href={`/courses/${course.slug}`}
                    className="lumio-btn bg-white px-3 py-1.5 text-xs text-ink"
                  >
                    View
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => toggleStatus(course)}
                  className="lumio-btn bg-teal px-3 py-1.5 text-xs text-white"
                >
                  {course.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
