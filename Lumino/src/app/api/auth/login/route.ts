import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import {
  authenticateLocalUser,
  isSecureRequest,
  LOCAL_SESSION_COOKIE,
  signSessionTokenAsync,
} from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/identity';

const GENERIC_AUTH_ERROR = 'Invalid email or password.';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 400 });
  }

  const env = getEnv();
  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }
    return NextResponse.json({ mode: 'supabase', ok: true });
  }

  const user = await authenticateLocalUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
  }

  const res = NextResponse.json({
    mode: 'local',
    ok: true,
    user: {
      username: user.username,
      displayName: user.displayName,
      capabilities: user.capabilities,
    },
  });

  res.cookies.set(LOCAL_SESSION_COOKIE, await signSessionTokenAsync(user.id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
