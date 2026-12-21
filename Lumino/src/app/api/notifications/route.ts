import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform, writePlatform } from '@/lib/data/platformStore';

export async function GET() {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const state = await readPlatform();
  const items = state.notifications.filter((n) => n.userId === session.profile.id);
  return NextResponse.json({ notifications: items });
}

export async function PATCH() {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const state = await readPlatform();
  for (const n of state.notifications) {
    if (n.userId === session.profile.id) n.isRead = true;
  }
  await writePlatform(state);
  return NextResponse.json({ ok: true });
}
