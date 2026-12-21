import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import {
  isEnrolled,
  pushNotification,
  readPlatform,
  writePlatform,
} from '@/lib/data/platformStore';

const enrollSchema = z.object({ courseId: z.string().min(1) }).strict();

export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid course.' }, { status: 400 });

  const state = await readPlatform();
  const course = state.courses.find(
    (c) => c.id === parsed.data.courseId && c.status === 'published',
  );
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });

  // Paid courses CANNOT be enrolled through the free endpoint
  if (course.priceMinor > 0) {
    return NextResponse.json(
      { error: 'This course requires checkout before enrollment.' },
      { status: 402 },
    );
  }

  if (isEnrolled(state, session.profile.id, course.id)) {
    return NextResponse.json({ ok: true, alreadyEnrolled: true });
  }

  state.enrollments.push({
    id: randomUUID(),
    userId: session.profile.id,
    courseId: course.id,
    source: 'free',
    status: 'active',
    createdAt: new Date().toISOString(),
  });
  pushNotification(
    state,
    session.profile.id,
    'Enrolled successfully',
    `You enrolled in ${course.title}. Start learning anytime.`,
  );
  await writePlatform(state);
  return NextResponse.json({ ok: true, courseSlug: course.slug }, { status: 201 });
}
