import { getActiveSession } from '@/lib/auth/session';
import { isBlockedBetween, readPlatform } from '@/lib/data/platformStore';
import { CommunityFeed } from '@/components/CommunityFeed';

export const dynamic = 'force-dynamic';

export default async function CommunityPage() {
  const [state, session] = await Promise.all([readPlatform(), getActiveSession()]);
  const viewerId = session?.profile.id ?? null;

  const posts = state.posts
    .filter((p) => p.status === 'visible')
    .filter((p) => (viewerId ? !isBlockedBetween(state, viewerId, p.authorId) : true))
    .map((p) => ({
      id: p.id,
      authorId: p.authorId,
      authorUsername: p.authorUsername,
      authorDisplayName: p.authorDisplayName,
      tag: p.tag,
      body: p.body,
      reactionCount: p.reactionUserIds.length,
      viewerReacted: viewerId ? p.reactionUserIds.includes(viewerId) : false,
      comments: p.comments
        .filter((c) => (viewerId ? !isBlockedBetween(state, viewerId, c.authorId) : true))
        .map((c) => ({
          id: c.id,
          authorUsername: c.authorUsername,
          authorDisplayName: c.authorDisplayName,
          body: c.body,
          createdAt: c.createdAt,
        })),
      createdAt: p.createdAt,
    }));

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-amber-soft px-3 py-0.5 text-xs font-bold">
          Privacy-Conscious Community
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Learner Feed</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Share wins and tips safely. Emails, private notes, and enrollment histories are never
          exposed. Direct Messaging is sequenced behind a separate security sub-gate.
        </p>
      </div>
      <CommunityFeed
        initialPosts={posts}
        isAuthenticated={Boolean(session)}
        currentUserId={viewerId}
      />
    </div>
  );
}
