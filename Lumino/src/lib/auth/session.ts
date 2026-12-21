import { cookies } from 'next/headers';
import { getEnv } from '@/lib/env';
import {
  getLocalUserById,
  LOCAL_SESSION_COOKIE,
  verifySessionTokenAsync,
} from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  Capability,
  PrivacySettingsRecord,
  PrivateProfileRecord,
} from '@/lib/validation/identity';

export interface ActiveSession {
  mode: 'supabase' | 'local';
  profile: PrivateProfileRecord;
  privacy: PrivacySettingsRecord;
}

export async function getActiveSession(): Promise<ActiveSession | null> {
  const env = getEnv();

  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const [{ data: profileRow }, { data: capRows }, { data: privacyRow }, { data: notifRow }] =
      await Promise.all([
        supabase
          .from('profiles')
          .select('id, username, display_name, bio, skills, timezone, created_at, updated_at')
          .eq('auth_user_id', user.id)
          .maybeSingle(),
        supabase.from('user_capabilities').select('capability').eq('user_id', user.id),
        supabase
          .from('user_privacy_settings')
          .select('show_public_profile, show_public_achievements, leaderboard_opt_in, dm_policy')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('user_notification_preferences')
          .select('in_app_replies, in_app_follows, in_app_course, email_digest, email_announcements')
          .eq('user_id', user.id)
          .maybeSingle(),
      ]);

    const capabilities: Capability[] = (capRows ?? []).map((r) => r.capability as Capability);

    return {
      mode: 'supabase',
      profile: {
        id: profileRow?.id ?? user.id,
        email: user.email ?? '',
        username: profileRow?.username ?? `learner-${user.id.slice(0, 6)}`,
        displayName: profileRow?.display_name ?? 'LUMIO Learner',
        bio: profileRow?.bio ?? '',
        skills: (profileRow?.skills as string[] | null) ?? [],
        timezone: profileRow?.timezone ?? 'UTC',
        capabilities: capabilities.length > 0 ? capabilities : ['learner'],
        createdAt: profileRow?.created_at ?? user.created_at,
        updatedAt: profileRow?.updated_at ?? user.created_at,
      },
      privacy: {
        showPublicProfile: Boolean(privacyRow?.show_public_profile ?? false),
        showPublicAchievements: Boolean(privacyRow?.show_public_achievements ?? false),
        leaderboardOptIn: Boolean(privacyRow?.leaderboard_opt_in ?? false),
        dmPolicy: (privacyRow?.dm_policy as 'everyone' | 'following' | 'nobody') ?? 'following',
        inAppReplies: Boolean(notifRow?.in_app_replies ?? true),
        inAppFollows: Boolean(notifRow?.in_app_follows ?? true),
        inAppCourse: Boolean(notifRow?.in_app_course ?? true),
        emailDigest: Boolean(notifRow?.email_digest ?? false),
        emailAnnouncements: Boolean(notifRow?.email_announcements ?? false),
      },
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
  const userId = await verifySessionTokenAsync(token);
  if (!userId) return null;

  const found = await getLocalUserById(userId);
  if (!found) return null;
  return { mode: 'local', ...found };
}
