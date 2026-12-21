import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import { getLocalUserByUsername } from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { toPublicProfile } from '@/lib/validation/identity';

export async function GET(
  _req: Request,
  context: { params: Promise<{ username: string }> },
) {
  const { username } = await context.params;
  const normalized = username.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{2,29}$/.test(normalized)) {
    return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
  }

  const env = getEnv();
  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    // RLS ensures only opted-in public profiles are returned; strict column projection hides private fields.
    const { data, error } = await supabase
      .from('profiles')
      .select('username, display_name, bio, skills')
      .eq('username', normalized)
      .eq('is_deactivated', false)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
    }
    return NextResponse.json({
      profile: {
        username: data.username,
        displayName: data.display_name,
        bio: data.bio ?? '',
        skills: (data.skills as string[] | null) ?? [],
        showAchievements: false,
      },
    });
  }

  const found = await getLocalUserByUsername(normalized);
  if (!found) {
    return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
  }

  const publicView = toPublicProfile(found.profile, found.privacy);
  if (!publicView) {
    return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
  }

  return NextResponse.json({ profile: publicView });
}
