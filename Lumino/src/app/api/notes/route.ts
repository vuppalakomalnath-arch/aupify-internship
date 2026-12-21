import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform, writePlatform } from '@/lib/data/platformStore';

const noteSchema = z
  .object({
    courseId: z.string().min(1),
    lessonId: z.string().min(1),
    content: z.string().trim().max(4000),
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

  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid note.' }, { status: 400 });

  const state = await readPlatform();
  const idx = state.notes.findIndex(
    (n) => n.userId === session.profile.id && n.lessonId === parsed.data.lessonId,
  );
  const now = new Date().toISOString();
  if (idx === -1) {
    state.notes.push({
      id: randomUUID(),
      userId: session.profile.id,
      courseId: parsed.data.courseId,
      lessonId: parsed.data.lessonId,
      content: parsed.data.content,
      updatedAt: now,
    });
  } else {
    const existing = state.notes[idx];
    if (existing) {
      state.notes[idx] = { ...existing, content: parsed.data.content, updatedAt: now };
    }
  }
  await writePlatform(state);
  return NextResponse.json({ ok: true, updatedAt: now });
}
