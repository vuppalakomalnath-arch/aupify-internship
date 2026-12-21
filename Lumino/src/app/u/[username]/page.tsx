import { notFound } from 'next/navigation';
import { getEnv } from '@/lib/env';
import { getLocalUserByUsername } from '@/lib/auth/localStore';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { toPublicProfile, type PublicProfileView } from '@/lib/validation/identity';

export const dynamic = 'force-dynamic';

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const normalized = username.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{2,29}$/.test(normalized)) {
    notFound();
  }

  let view: PublicProfileView | null = null;
  const env = getEnv();

  if (env.isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('profiles')
      .select('username, display_name, bio, skills')
      .eq('username', normalized)
      .eq('is_deactivated', false)
      .maybeSingle();

    if (data) {
      view = {
        username: data.username,
        displayName: data.display_name,
        bio: data.bio ?? '',
        skills: (data.skills as string[] | null) ?? [],
        showAchievements: false,
      };
    }
  } else {
    const found = await getLocalUserByUsername(normalized);
    if (found) {
      view = toPublicProfile(found.profile, found.privacy);
    }
  }

  if (!view) {
    notFound();
  }

  return (
    <div className="lumio-card mx-auto max-w-2xl p-7">
      <span className="rounded-full border-2 border-ink bg-teal-soft px-3 py-0.5 text-xs font-bold">
        Public Learner Profile
      </span>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{view.displayName}</h1>
      <p className="text-sm font-semibold text-muted">@{view.username}</p>
      {view.bio && <p className="mt-4 text-sm leading-relaxed text-ink">{view.bio}</p>}
      {view.skills.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {view.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border-2 border-ink bg-amber-soft/60 px-3 py-1 text-xs font-bold"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
