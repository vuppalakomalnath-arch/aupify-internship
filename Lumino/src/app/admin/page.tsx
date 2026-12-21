import { redirect } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform } from '@/lib/data/platformStore';
import { hasCapability } from '@/lib/validation/identity';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  if (!hasCapability(session.profile.capabilities, 'admin')) {
    return (
      <div className="lumio-card mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-extrabold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted">
          Your account ({session.profile.username}) holds capabilities:{' '}
          <strong className="text-ink">{session.profile.capabilities.join(', ')}</strong>.
        </p>
      </div>
    );
  }

  const state = await readPlatform();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold">Admin &amp; Moderation</h1>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="lumio-card p-4"><span className="text-xs font-bold text-muted">Courses</span><p className="font-display text-3xl font-extrabold">{state.courses.length}</p></div>
        <div className="lumio-card p-4"><span className="text-xs font-bold text-muted">Enrollments</span><p className="font-display text-3xl font-extrabold">{state.enrollments.length}</p></div>
        <div className="lumio-card p-4"><span className="text-xs font-bold text-muted">Demo Orders</span><p className="font-display text-3xl font-extrabold">{state.orders.length}</p></div>
        <div className="lumio-card p-4"><span className="text-xs font-bold text-muted">Open Reports</span><p className="font-display text-3xl font-extrabold">{state.reports.filter((r) => r.status === 'open').length}</p></div>
      </div>
    </div>
  );
}
