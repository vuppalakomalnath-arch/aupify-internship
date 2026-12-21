import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import { verifyRazorpayPaymentSignature } from '@/lib/commerce/razorpay';
import {
  isEnrolled,
  pushNotification,
  readPlatform,
  writePlatform,
} from '@/lib/data/platformStore';

const verifySchema = z
  .object({
    razorpay_order_id: z.string().min(5),
    razorpay_payment_id: z.string().min(5),
    razorpay_signature: z.string().min(10),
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

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payment verification payload.' }, { status: 400 });
  }

  const valid = verifyRazorpayPaymentSignature({
    orderId: parsed.data.razorpay_order_id,
    paymentId: parsed.data.razorpay_payment_id,
    signature: parsed.data.razorpay_signature,
  });

  if (!valid) {
    return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
  }

  const state = await readPlatform();
  const order = state.orders.find(
    (o) =>
      o.providerOrderId === parsed.data.razorpay_order_id &&
      o.userId === session.profile.id,
  );
  if (!order) {
    return NextResponse.json({ error: 'Matching order not found.' }, { status: 404 });
  }

  order.status = 'paid';
  order.providerPaymentId = parsed.data.razorpay_payment_id;

  const firstItem = order.items[0];
  if (firstItem && !isEnrolled(state, session.profile.id, firstItem.courseId)) {
    state.enrollments.push({
      id: randomUUID(),
      userId: session.profile.id,
      courseId: firstItem.courseId,
      source: 'order',
      status: 'active',
      createdAt: new Date().toISOString(),
    });
    pushNotification(
      state,
      session.profile.id,
      'Payment verified',
      `Order ${order.orderRef} unlocked ${firstItem.courseTitle} (${order.mode === 'razorpay_test' ? 'Razorpay Test Mode' : 'Paid'}).`,
    );
  }

  await writePlatform(state);
  return NextResponse.json({
    ok: true,
    orderRef: order.orderRef,
    courseSlug: firstItem?.courseSlug ?? null,
  });
}
