import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import { isSecureRequest, LOCAL_SESSION_COOKIE } from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const env = getEnv();
  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(LOCAL_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
    maxAge: 0,
  });
  return res;
}
