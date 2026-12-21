import { redirect } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { PrivacyForm } from '@/components/PrivacyForm';

export const dynamic = 'force-dynamic';

export default async function PrivacySettingsPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Privacy &amp; visibility</h1>
        <p className="mt-1 text-sm text-muted">
          You control what other learners can see. Sensitive account fields are never exposed.
        </p>
      </div>
      <PrivacyForm initial={session.privacy} />
    </div>
  );
}
