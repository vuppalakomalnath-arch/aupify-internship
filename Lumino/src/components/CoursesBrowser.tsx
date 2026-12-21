'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, Clock, BookOpen } from 'lucide-react';
import { formatInrMinor } from '@/lib/gamification/engine';
import type { CourseCategory } from '@/lib/data/types';

export interface CatalogCourseSummary {
  id: string;
  slug: string;
  categorySlug: string;
  instructorName: string;
  title: string;
  shortDescription: string;
  difficulty: string;
  priceMinor: number;
  currency: string;
  estimatedMinutes: number;
  lessonCount: number;
}

export function CoursesBrowser({
  categories,
  initialCourses,
}: {
  categories: CourseCategory[];
  initialCourses: CatalogCourseSummary[];
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [price, setPrice] = useState('all');
  const [sort, setSort] = useState('newest');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialCourses.filter((c) => {
      if (q && !`${c.title} ${c.shortDescription} ${c.instructorName}`.toLowerCase().includes(q)) {
        return false;
      }
      if (category !== 'all' && c.categorySlug !== category) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      if (price === 'free' && c.priceMinor !== 0) return false;
      if (price === 'paid' && c.priceMinor === 0) return false;
      return true;
    });
    if (sort === 'price_asc') list.sort((a, b) => a.priceMinor - b.priceMinor);
    else if (sort === 'price_desc') list.sort((a, b) => b.priceMinor - a.priceMinor);
    else if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [initialCourses, query, category, difficulty, price, sort]);

  return (
    <div className="space-y-6">
      <div className="lumio-card grid gap-3 p-4 md:grid-cols-[1.8fr_repeat(4,minmax(0,1fr))]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
            className="w-full rounded-xl border-2 border-ink bg-white py-2 pr-3 pl-9 text-sm"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border-2 border-ink bg-white px-2.5 py-2 text-xs font-semibold sm:text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-medium"
        >
          <option value="all">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          aria-label="Filter by price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-medium"
        >
          <option value="all">Free &amp; paid</option>
          <option value="free">Free only</option>
          <option value="paid">Paid only</option>
        </select>
        <select
          aria-label="Sort courses"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-medium"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low–High</option>
          <option value="price_desc">Price: High–Low</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="lumio-card p-10 text-center">
          <p className="font-display text-xl font-bold">No matching courses found</p>
          <p className="mt-1 text-sm text-muted">Try clearing your search or filters.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <article key={course.id} className="lumio-card flex flex-col p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border-2 border-ink bg-amber-soft px-2.5 py-0.5 text-xs font-bold capitalize">
                  {course.difficulty}
                </span>
                <span
                  className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${
                    course.priceMinor === 0 ? 'bg-teal-soft text-ink' : 'bg-violet-soft text-ink'
                  }`}
                >
                  {formatInrMinor(course.priceMinor)}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-extrabold leading-snug">
                {course.title}
              </h2>
              <p className="mt-2 text-sm text-muted">{course.shortDescription}</p>
              <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-muted">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {course.lessonCount} {course.lessonCount === 1 ? 'lesson' : 'lessons'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {Math.max(1, Math.round(course.estimatedMinutes / 60))} hrs
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">Instructor: {course.instructorName}</p>
              <Link
                href={`/courses/${course.slug}`}
                className="lumio-btn mt-5 bg-coral py-2.5 text-sm text-ink"
              >
                View course →
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
