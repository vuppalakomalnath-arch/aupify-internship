import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import {
  createLocalUser,
  isSecureRequest,
  LOCAL_SESSION_COOKIE,
  signSessionTokenAsync,
} from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { registerSchema } from '@/lib/validation/identity';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid registration details.' },
      { status: 400 },
    );
  }

  const env = getEnv();
  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { display_name: parsed.data.displayName },
        emailRedirectTo: `${env.appUrl}/auth/callback?next=/dashboard`,
      },
    });
    if (error) {
      return NextResponse.json(
        { error: 'Unable to create account. Check your details and try again.' },
        { status: 400 },
      );
    }
    return NextResponse.json(
      {
        mode: 'supabase',
        requiresVerification: !data.session,
        message: data.session
          ? 'Account created.'
          : 'Account created. Check your email to verify your address.',
      },
      { status: 201 },
    );
  }

  const result = await createLocalUser(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const res = NextResponse.json(
    {
      mode: 'local',
      user: {
        username: result.user.username,
        displayName: result.user.displayName,
        capabilities: result.user.capabilities,
      },
    },
    { status: 201 },
  );

  res.cookies.set(LOCAL_SESSION_COOKIE, await signSessionTokenAsync(result.user.id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
