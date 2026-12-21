import { redirect } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform } from '@/lib/data/platformStore';
import { hasCapability } from '@/lib/validation/identity';
import { InstructorStudio } from '@/components/InstructorStudio';

export const dynamic = 'force-dynamic';

export default async function InstructorPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  const state = await readPlatform();
  const isAdmin = hasCapability(session.profile.capabilities, 'admin');
  const mine = state.courses.filter((c) => isAdmin || c.ownerId === session.profile.id);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-violet-soft px-3 py-0.5 text-xs font-bold">
          Instructor Studio
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Course Authoring</h1>
        <p className="mt-1 text-sm text-muted">
          Create drafts, control publication, and keep unpublished material private until ready.
        </p>
      </div>
      <InstructorStudio categories={state.categories} initialCourses={mine} />
    </div>
  );
}
