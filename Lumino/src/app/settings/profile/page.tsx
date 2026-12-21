import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getActiveSession } from '@/lib/auth/session';
import { ProfileForm } from '@/components/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfileSettingsPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Profile settings</h1>
          <p className="mt-1 text-sm text-muted">
            Private login email: <strong className="text-ink">{session.profile.email}</strong> (never
            shown publicly)
          </p>
        </div>
        <Link
          href={`/u/${session.profile.username}`}
          className="text-sm font-bold text-teal underline"
        >
          Preview public URL →
        </Link>
      </div>
      <ProfileForm initial={session.profile} />
    </div>
  );
}
