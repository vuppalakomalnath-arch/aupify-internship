import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    mode: session.mode,
    profile: session.profile,
    privacy: session.privacy,
  });
}
