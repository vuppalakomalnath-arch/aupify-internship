import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  cookieOptions,
  getGuestCartToken,
  getServerSession,
  SESSION_COOKIE,
  signSessionToken,
} from '@/lib/auth/session';
import {
  hashPassword,
  isConfiguredAdminEmail,
  mutateLocalDb,
  readLocalDb,
  sha256Hex,
  verifyPassword,
} from '@/lib/db/localStore';

const AuthSchema = z.object({
  action: z.enum(['signup', 'signin', 'signout']),
  email: z.string().trim().email().max(160).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(120).optional(),
  displayName: z.string().trim().min(2).max(120).optional(),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      id: session.userId,
      email: session.email,
      displayName: session.displayName,
      role: session.role,
    },
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = AuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid auth request.' },
      { status: 400 },
    );
  }

  const { action } = parsed.data;
  if (action === 'signout') {
    const res = NextResponse.json({ ok: true, user: null });
    res.cookies.set(SESSION_COOKIE, '', cookieOptions(0));
    return res;
  }

  if (!parsed.data.email || !parsed.data.password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  if (action === 'signup') {
    const displayName = parsed.data.displayName?.trim() || email.split('@')[0] || 'DESKORA Member';
    const existing = readLocalDb().users.find((u) => u.email === email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const { salt, hash } = hashPassword(password);
    const userId = crypto.randomUUID();
    const role = isConfiguredAdminEmail(email) ? 'admin' : 'customer';
    const guestCartToken = await getGuestCartToken();

    mutateLocalDb((db) => {
      db.users.push({
        id: userId,
        email,
        displayName,
        role,
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: new Date().toISOString(),
      });

      // Merge any active guest cart into the new user's cart
      if (guestCartToken) {
        const gHash = sha256Hex(guestCartToken);
        const guestCart = db.carts.find((c) => c.guestTokenHash === gHash);
        if (guestCart && guestCart.items.length > 0) {
          db.carts.push({
            key: `owner:${userId}`,
            ownerId: userId,
            guestTokenHash: null,
            expiresAt: null,
            items: guestCart.items,
            updatedAt: new Date().toISOString(),
          });
          guestCart.items = [];
        }
      }
    });

    const token = signSessionToken({
      userId,
      email,
      displayName,
      role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const res = NextResponse.json(
      { user: { id: userId, email, displayName, role } },
      { status: 201 },
    );
    res.cookies.set(SESSION_COOKIE, token, cookieOptions(7 * 24 * 60 * 60));
    return res;
  }

  // signin
  const user = readLocalDb().users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  const guestCartToken = await getGuestCartToken();
  if (guestCartToken) {
    const gHash = sha256Hex(guestCartToken);
    mutateLocalDb((db) => {
      const guestCart = db.carts.find((c) => c.guestTokenHash === gHash);
      if (!guestCart || guestCart.items.length === 0) return;
      let ownerCart = db.carts.find((c) => c.ownerId === user.id);
      if (!ownerCart) {
        ownerCart = {
          key: `owner:${user.id}`,
          ownerId: user.id,
          guestTokenHash: null,
          expiresAt: null,
          items: [],
          updatedAt: new Date().toISOString(),
        };
        db.carts.push(ownerCart);
      }
      for (const gi of guestCart.items) {
        const hit = ownerCart.items.find(
          (i) => i.productId === gi.productId && i.variantId === gi.variantId,
        );
        if (hit) {
          hit.quantity = Math.min(99, hit.quantity + gi.quantity);
        } else {
          ownerCart.items.push({ ...gi });
        }
      }
      ownerCart.updatedAt = new Date().toISOString();
      guestCart.items = [];
    });
  }

  const role = user.role === 'admin' || isConfiguredAdminEmail(user.email) ? 'admin' : 'customer';
  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });

  const res = NextResponse.json({
    user: { id: user.id, email: user.email, displayName: user.displayName, role },
  });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions(7 * 24 * 60 * 60));
  return res;
}
