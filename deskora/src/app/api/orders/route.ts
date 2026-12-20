import { NextResponse } from 'next/server';
import { getGuestOrderToken, getServerSession } from '@/lib/auth/session';
import { parseGuestOrderReceipts, readLocalDb, sha256Hex } from '@/lib/db/localStore';

export async function GET() {
  const session = await getServerSession();
  const db = readLocalDb();

  if (session) {
    const orders = db.orders
      .filter((o) => o.ownerId === session.userId && !o.isUserDeleted)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe }) => safe);
    return NextResponse.json({ orders });
  }

  // Multi-order guest receipt cookie verification (up to 20 recent orders)
  const receipts = parseGuestOrderReceipts(await getGuestOrderToken());
  if (receipts.length > 0) {
    const now = Date.now();
    const matched = db.orders
      .filter((o) =>
        receipts.some(
          (r) =>
            r.orderId === o.id &&
            o.guestOrderSecretHash === sha256Hex(r.rawSecret) &&
            (!o.guestTokenExpiresAt || new Date(o.guestTokenExpiresAt).getTime() > now),
        ),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ guestOrderSecretHash: _h, guestTokenExpiresAt: _e, ...safe }) => safe);

    if (matched.length > 0) {
      return NextResponse.json({ orders: matched });
    }
  }

  return NextResponse.json({ orders: [] }, { status: 401 });
}
