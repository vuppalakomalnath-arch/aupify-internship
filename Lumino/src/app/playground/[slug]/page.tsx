import { notFound } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform } from '@/lib/data/platformStore';
import { ChallengeEditor } from '@/components/ChallengeEditor';

export const dynamic = 'force-dynamic';

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [state, session] = await Promise.all([readPlatform(), getActiveSession()]);
  const challenge = state.challenges.find((c) => c.slug === slug && c.isPublished);
  if (!challenge) notFound();

  const savedDraft = session
    ? state.codeDrafts.find(
        (d) => d.userId === session.profile.id && d.challengeId === challenge.id,
      )?.code
    : undefined;

  return (
    <ChallengeEditor
      challenge={challenge}
      initialCode={savedDraft ?? challenge.starterCode}
      isAuthenticated={Boolean(session)}
    />
  );
}
