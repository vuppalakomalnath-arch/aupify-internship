import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';
import { updateLocalProfile } from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { updateProfileSchema } from '@/lib/validation/identity';

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  return NextResponse.json({ profile: session.profile });
}

export async function PATCH(req: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid profile update.' },
      { status: 400 },
    );
  }

  if (session.mode === 'supabase') {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: parsed.data.displayName,
        username: parsed.data.username,
        bio: parsed.data.bio,
        skills: parsed.data.skills,
        timezone: parsed.data.timezone,
      })
      .eq('id', session.profile.id);

    if (error) {
      return NextResponse.json(
        { error: 'Unable to update profile (username may already be taken).' },
        { status: 409 },
      );
    }

    return NextResponse.json({
      ok: true,
      profile: {
        ...session.profile,
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      },
    });
  }

  const updated = await updateLocalProfile(session.profile.id, parsed.data);
  if (!updated.ok) {
    return NextResponse.json({ error: updated.error }, { status: 409 });
  }

  return NextResponse.json({ ok: true, profile: updated.profile });
}
