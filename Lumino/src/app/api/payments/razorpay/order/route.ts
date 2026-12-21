import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  getRazorpayMode,
  isRazorpayConfigured,
} from '@/lib/commerce/razorpay';
import { readPlatform, writePlatform } from '@/lib/data/platformStore';

const createOrderSchema = z
  .object({
    courseId: z.string().min(1),
    idempotencyKey: z.string().min(8).max(120),
  })
  .strict();

/**
 * Server-side Razorpay order creation:
 * - Always reads course price from catalog (integer paise), NEVER from client.
 * - Returns ONLY public RAZORPAY_KEY_ID, never RAZORPAY_KEY_SECRET.
 */
export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: 'Razorpay credentials are not configured on the server.' },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order request.' }, { status: 400 });
  }

  const state = await readPlatform();
  const course = state.courses.find(
    (c) => c.id === parsed.data.courseId && c.status === 'published',
  );
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  if (course.priceMinor <= 0) {
    return NextResponse.json({ error: 'Free courses do not require payment.' }, { status: 400 });
  }

  const rzpMode = getRazorpayMode();
  const existing = state.orders.find(
    (o) => o.userId === session.profile.id && o.idempotencyKey === parsed.data.idempotencyKey,
  );
  if (existing && existing.providerOrderId) {
    return NextResponse.json({
      keyId: getRazorpayKeyId(),
      mode: rzpMode,
      razorpayOrderId: existing.providerOrderId,
      amount: existing.totalMinor,
      currency: existing.currency,
      localOrderRef: existing.orderRef,
    });
  }

  const receipt = `LUM-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomUUID()
    .slice(0, 6)
    .toUpperCase()}`;

  let rzpOrder;
  try {
    rzpOrder = await createRazorpayOrder({
      amountMinor: course.priceMinor,
      currency: 'INR',
      receipt,
      notes: {
        courseId: course.id,
        courseSlug: course.slug,
        userId: session.profile.id,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create Razorpay order.' },
      { status: 502 },
    );
  }

  state.orders.unshift({
    id: randomUUID(),
    orderRef: receipt,
    userId: session.profile.id,
    status: 'pending',
    mode: rzpMode === 'live' ? 'razorpay_live' : 'razorpay_test',
    providerOrderId: rzpOrder.id,
    subtotalMinor: course.priceMinor,
    totalMinor: course.priceMinor,
    currency: 'INR',
    idempotencyKey: parsed.data.idempotencyKey,
    items: [
      {
        courseId: course.id,
        courseSlug: course.slug,
        courseTitle: course.title,
        unitPriceMinor: course.priceMinor,
        currency: 'INR',
      },
    ],
    createdAt: new Date().toISOString(),
  });
  await writePlatform(state);

  return NextResponse.json(
    {
      keyId: getRazorpayKeyId(),
      mode: rzpMode,
      razorpayOrderId: rzpOrder.id,
      amount: course.priceMinor,
      currency: 'INR',
      localOrderRef: receipt,
    },
    { status: 201 },
  );
}
