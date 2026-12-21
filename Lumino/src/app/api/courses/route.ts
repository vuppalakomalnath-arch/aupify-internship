import { NextResponse } from 'next/server';
import { readPlatform } from '@/lib/data/platformStore';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const category = (url.searchParams.get('category') ?? '').trim().toLowerCase();
  const difficulty = (url.searchParams.get('difficulty') ?? '').trim().toLowerCase();
  const price = (url.searchParams.get('price') ?? '').trim().toLowerCase();
  const sort = (url.searchParams.get('sort') ?? 'newest').trim().toLowerCase();

  const state = await readPlatform();
  // ONLY published courses appear in the public catalog
  let courses = state.courses.filter((c) => c.status === 'published');

  if (q) {
    courses = courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.shortDescription.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q),
    );
  }
  if (category && category !== 'all') {
    courses = courses.filter((c) => c.categorySlug === category);
  }
  if (difficulty && difficulty !== 'all') {
    courses = courses.filter((c) => c.difficulty === difficulty);
  }
  if (price === 'free') {
    courses = courses.filter((c) => c.priceMinor === 0);
  } else if (price === 'paid') {
    courses = courses.filter((c) => c.priceMinor > 0);
  }

  if (sort === 'price_asc') courses.sort((a, b) => a.priceMinor - b.priceMinor);
  else if (sort === 'price_desc') courses.sort((a, b) => b.priceMinor - a.priceMinor);
  else if (sort === 'title') courses.sort((a, b) => a.title.localeCompare(b.title));
  else courses.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return NextResponse.json({
    categories: state.categories,
    courses: courses.map((c) => ({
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
    })),
  });
}
