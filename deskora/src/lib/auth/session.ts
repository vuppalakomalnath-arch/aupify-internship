import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'deskora_session';
export const GUEST_CART_COOKIE = 'deskora_guest_cart';
export const GUEST_ORDER_COOKIE = 'deskora_guest_order';

let ephemeralDevSecret: string | null = null;

function getSessionSecret(): string {
  const envSecret = process.env.DESKORA_SESSION_SECRET;
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (process.env.NODE_ENV === 'production') {
    return (
      ephemeralDevSecret ??
      (ephemeralDevSecret = crypto.randomBytes(32).toString('hex'))
    );
  }
  return 'deskora-local-dev-only-secret-change-in-prod';
}

export interface SessionPayload {
  userId: string;
  email: string;
  displayName: string;
  role: 'customer' | 'admin';
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest();
  const actual = Buffer.from(sig, 'base64url');
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (!parsed.userId || !parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
    return {
      userId: parsed.userId,
      email: parsed.email,
      displayName: parsed.displayName ?? parsed.email,
      role: parsed.role === 'admin' ? 'admin' : 'customer',
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function getGuestCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_CART_COOKIE)?.value ?? null;
}

export async function getGuestOrderToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_ORDER_COOKIE)?.value ?? null;
}
