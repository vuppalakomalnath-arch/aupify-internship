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

const checkoutSchema = z
  .object({
    courseId: z.string().min(1),
    idempotencyKey: z.string().min(8).max(120),
  })
  .strict();

export async function GET() {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const state = await readPlatform();
  const orders = state.orders.filter((o) => o.userId === session.profile.id);
  return NextResponse.json({ orders });
}

/**
 * Clearly labeled DEMO checkout:
 * - Never trusts browser-supplied price or payment status.
 * - Uses integer minor units (paise) from server catalog data.
 * - Deduplicates via idempotencyKey.
 */
export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid checkout request.' }, { status: 400 });

  const state = await readPlatform();
  const existingOrder = state.orders.find(
    (o) =>
      o.userId === session.profile.id && o.idempotencyKey === parsed.data.idempotencyKey,
  );
  if (existingOrder) {
    return NextResponse.json({ ok: true, idempotentReplay: true, order: existingOrder });
  }

  const course = state.courses.find(
    (c) => c.id === parsed.data.courseId && c.status === 'published',
  );
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });

  const order = {
    id: randomUUID(),
    orderRef: `LUM-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomUUID()
      .slice(0, 6)
      .toUpperCase()}`,
    userId: session.profile.id,
    status: 'demo_paid' as const,
    mode: 'demo' as const,
    subtotalMinor: course.priceMinor,
    totalMinor: course.priceMinor,
    currency: 'INR' as const,
    idempotencyKey: parsed.data.idempotencyKey,
    items: [
      {
        courseId: course.id,
        courseSlug: course.slug,
        courseTitle: course.title,
        unitPriceMinor: course.priceMinor,
        currency: 'INR' as const,
      },
    ],
    createdAt: new Date().toISOString(),
  };

  state.orders.unshift(order);

  if (!isEnrolled(state, session.profile.id, course.id)) {
    state.enrollments.push({
      id: randomUUID(),
      userId: session.profile.id,
      courseId: course.id,
      source: 'demo_order',
      status: 'active',
      createdAt: new Date().toISOString(),
    });
  }

  pushNotification(
    state,
    session.profile.id,
    'Demo order recorded',
    `Order ${order.orderRef} unlocked ${course.title} (demo checkout — no real payment charged).`,
  );
  await writePlatform(state);
  return NextResponse.json({ ok: true, order }, { status: 201 });
}
