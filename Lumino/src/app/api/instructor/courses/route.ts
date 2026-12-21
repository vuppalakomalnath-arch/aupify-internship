import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform, writePlatform } from '@/lib/data/platformStore';
import { hasCapability } from '@/lib/validation/identity';

const createCourseSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    categorySlug: z.string().trim().min(2),
    shortDescription: z.string().trim().min(10).max(320),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    priceRupees: z.number().min(0).max(100000),
    status: z.enum(['draft', 'published']).optional().default('draft'),
  })
  .strict();

export async function GET() {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const state = await readPlatform();
  const isAdmin = hasCapability(session.profile.capabilities, 'admin');
  const courses = state.courses.filter((c) => isAdmin || c.ownerId === session.profile.id);
  return NextResponse.json({ courses });
}

export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = createCourseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid course details.' },
      { status: 400 },
    );
  }

  const state = await readPlatform();
  if (state.courses.some((c) => c.slug === parsed.data.slug)) {
    return NextResponse.json({ error: 'Course slug already exists.' }, { status: 409 });
  }

  const sectionId = randomUUID();
  const lessonId = randomUUID();
  const course = {
    id: randomUUID(),
    slug: parsed.data.slug,
    categorySlug: parsed.data.categorySlug,
    ownerId: session.profile.id,
    instructorName: session.profile.displayName,
    title: parsed.data.title,
    shortDescription: parsed.data.shortDescription,
    fullDescription: parsed.data.shortDescription,
    difficulty: parsed.data.difficulty,
    priceMinor: Math.round(parsed.data.priceRupees * 100),
    currency: 'INR' as const,
    status: parsed.data.status,
    outcomes: ['Understand core concepts through guided practice.'],
    prerequisites: ['No strict prerequisites listed.'],
    estimatedMinutes: 60,
    updatedAt: new Date().toISOString(),
    sections: [
      {
        id: sectionId,
        title: 'Module 1 · Getting Started',
        position: 1,
        lessons: [
          {
            id: lessonId,
            sectionId,
            title: 'Welcome & Course Overview',
            type: 'article' as const,
            durationMinutes: 10,
            isPreview: true,
            isPublished: true,
            position: 1,
            contentMd: 'Edit this lesson content inside your instructor studio.',
          },
        ],
      },
    ],
  };

  state.courses.push(course);
  await writePlatform(state);
  return NextResponse.json({ course }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: { id?: string; status?: 'draft' | 'published' | 'archived' };
  try {
    body = (await req.json()) as { id?: string; status?: 'draft' | 'published' | 'archived' };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }
  if (!body.id || !body.status || !['draft', 'published', 'archived'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status update.' }, { status: 400 });
  }

  const state = await readPlatform();
  const course = state.courses.find((c) => c.id === body.id);
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });

  const isAdmin = hasCapability(session.profile.capabilities, 'admin');
  if (!isAdmin && course.ownerId !== session.profile.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  course.status = body.status;
  course.updatedAt = new Date().toISOString();
  await writePlatform(state);
  return NextResponse.json({ course });
}
