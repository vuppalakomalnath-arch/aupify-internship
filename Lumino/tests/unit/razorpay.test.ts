import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '@/lib/commerce/razorpay';

describe('Razorpay HMAC-SHA256 signature verification', () => {
  const testSecret = 'test_secret_not_real_123456';

  it('verifies a valid payment callback signature and rejects tampering', () => {
    const orderId = 'order_Test123456';
    const paymentId = 'pay_Test987654';
    const validSig = createHmac('sha256', testSecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig,
        secretOverride: testSecret,
      }),
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig.slice(0, -1) + (validSig.endsWith('0') ? '1' : '0'),
        secretOverride: testSecret,
      }),
    ).toBe(false);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId: 'pay_OtherUser',
        signature: validSig,
        secretOverride: testSecret,
      }),
    ).toBe(false);
  });

  it('verifies a valid webhook signature and rejects wrong secret', () => {
    const rawBody = JSON.stringify({ event: 'payment.captured', id: 'evt_1' });
    const sig = createHmac('sha256', testSecret).update(rawBody).digest('hex');

    expect(verifyRazorpayWebhookSignature(rawBody, sig, testSecret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(rawBody, sig, 'wrong_secret')).toBe(false);
    expect(verifyRazorpayWebhookSignature(rawBody + ' ', sig, testSecret)).toBe(false);
  });
});
