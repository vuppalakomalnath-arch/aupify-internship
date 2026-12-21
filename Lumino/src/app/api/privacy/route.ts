import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';
import { updateLocalPrivacy } from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { updatePrivacySchema } from '@/lib/validation/identity';

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  return NextResponse.json({ privacy: session.privacy });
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

  const parsed = updatePrivacySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid privacy settings.' },
      { status: 400 },
    );
  }

  if (session.mode === 'supabase') {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { error: privErr } = await supabase
      .from('user_privacy_settings')
      .update({
        show_public_profile: parsed.data.showPublicProfile,
        show_public_achievements: parsed.data.showPublicAchievements,
        leaderboard_opt_in: parsed.data.leaderboardOptIn,
        dm_policy: parsed.data.dmPolicy,
      })
      .eq('user_id', user.id);

    if (privErr) {
      return NextResponse.json({ error: 'Unable to save privacy settings.' }, { status: 500 });
    }

    if (
      parsed.data.inAppReplies !== undefined ||
      parsed.data.inAppFollows !== undefined ||
      parsed.data.inAppCourse !== undefined ||
      parsed.data.emailDigest !== undefined ||
      parsed.data.emailAnnouncements !== undefined
    ) {
      await supabase
        .from('user_notification_preferences')
        .update({
          in_app_replies: parsed.data.inAppReplies ?? session.privacy.inAppReplies,
          in_app_follows: parsed.data.inAppFollows ?? session.privacy.inAppFollows,
          in_app_course: parsed.data.inAppCourse ?? session.privacy.inAppCourse,
          email_digest: parsed.data.emailDigest ?? session.privacy.emailDigest,
          email_announcements: parsed.data.emailAnnouncements ?? session.privacy.emailAnnouncements,
        })
        .eq('user_id', user.id);
    }

    return NextResponse.json({ ok: true, privacy: { ...session.privacy, ...parsed.data } });
  }

  const next = await updateLocalPrivacy(session.profile.id, parsed.data);
  if (!next) {
    return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, privacy: next });
}
