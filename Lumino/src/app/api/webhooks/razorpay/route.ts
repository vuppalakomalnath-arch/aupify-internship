import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  getRazorpayWebhookSecret,
  verifyRazorpayWebhookSignature,
} from '@/lib/commerce/razorpay';
import {
  isEnrolled,
  pushNotification,
  readPlatform,
  writePlatform,
} from '@/lib/data/platformStore';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  if (!getRazorpayWebhookSecret()) {
    return NextResponse.json(
      { error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' },
      { status: 503 },
    );
  }

  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const eventId = req.headers.get('x-razorpay-event-id') ?? '';
  const rawBody = await req.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  let data: RazorpayWebhookPayload;
  try {
    data = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const state = await readPlatform();
  if (eventId && state.processedWebhookEventIds.includes(eventId)) {
    return NextResponse.json({ ok: true, idempotentReplay: true });
  }

  const eventName = data.event ?? '';
  const paymentEntity = data.payload?.payment?.entity;
  if (
    (eventName === 'payment.captured' || eventName === 'order.paid') &&
    paymentEntity?.order_id
  ) {
    const order = state.orders.find((o) => o.providerOrderId === paymentEntity.order_id);
    if (order) {
      order.status = 'paid';
      order.providerPaymentId = paymentEntity.id ?? order.providerPaymentId;
      const item = order.items[0];
      if (item && !isEnrolled(state, order.userId, item.courseId)) {
        state.enrollments.push({
          id: randomUUID(),
          userId: order.userId,
          courseId: item.courseId,
          source: 'order',
          status: 'active',
          createdAt: new Date().toISOString(),
        });
        pushNotification(
          state,
          order.userId,
          'Order confirmed',
          `Payment verified for ${item.courseTitle} (${order.orderRef}).`,
        );
      }
    }
  }

  if (eventId) {
    state.processedWebhookEventIds.push(eventId);
  }
  await writePlatform(state);
  return NextResponse.json({ ok: true });
}
