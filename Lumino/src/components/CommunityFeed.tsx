'use client';

import { useState } from 'react';
import { Heart, MessageSquare, ShieldAlert, Ban } from 'lucide-react';

export interface SafeCommunityPost {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  tag: string;
  body: string;
  reactionCount: number;
  viewerReacted: boolean;
  comments: {
    id: string;
    authorUsername: string;
    authorDisplayName: string;
    body: string;
    createdAt: string;
  }[];
  createdAt: string;
}

export function CommunityFeed({
  initialPosts,
  isAuthenticated,
  currentUserId,
}: {
  initialPosts: SafeCommunityPost[];
  isAuthenticated: boolean;
  currentUserId: string | null;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [tag, setTag] = useState('Study Tip');
  const [body, setBody] = useState('');
  const [msg, setMsg] = useState('');

  async function refresh() {
    const res = await fetch('/api/community');
    if (res.ok) {
      const data = (await res.json()) as { posts: SafeCommunityPost[] };
      setPosts(data.posts);
    }
  }

  async function createPost(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag, body }),
    });
    if (!res.ok) {
      setMsg('Log in to publish a post.');
      return;
    }
    setBody('');
    setMsg('Post shared with the community.');
    await refresh();
  }

  async function act(payload: Record<string, string>, feedback?: string) {
    const res = await fetch('/api/community', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      if (feedback) setMsg(feedback);
      await refresh();
    } else {
      setMsg('Log in to interact with community posts.');
    }
  }

  return (
    <div className="space-y-6">
      {isAuthenticated && (
        <form onSubmit={createPost} className="lumio-card space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="post-tag" className="text-xs font-bold uppercase text-muted">
              Topic
            </label>
            <select
              id="post-tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold"
            >
              <option>Study Tip</option>
              <option>HTML &amp; CSS</option>
              <option>Python</option>
              <option>JavaScript</option>
              <option>Java</option>
              <option>Milestone</option>
            </select>
          </div>
          <label htmlFor="post-body" className="sr-only">
            Share a reflection or tip
          </label>
          <textarea
            id="post-body"
            required
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share a learning win, tip, or question (email & private history are never shown)…"
            className="w-full rounded-xl border-2 border-ink bg-white p-3 text-sm"
          />
          <div className="flex items-center gap-3">
            <button type="submit" className="lumio-btn bg-coral px-5 py-2 text-xs text-ink">
              Post
            </button>
            {msg && (
              <span role="status" aria-live="polite" className="text-xs font-bold text-teal">
                {msg}
              </span>
            )}
          </div>
        </form>
      )}

      {!isAuthenticated && msg && (
        <p role="status" className="rounded-xl border-2 border-ink bg-amber-soft px-4 py-2 text-xs font-bold">
          {msg}
        </p>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className="lumio-card space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border-2 border-ink bg-amber-soft px-2.5 py-0.5 text-xs font-bold">
                  {post.tag}
                </span>
                <strong className="text-sm">{post.authorDisplayName}</strong>
                <span className="text-xs text-muted">@{post.authorUsername}</span>
              </div>
              <span className="text-xs text-muted">{post.createdAt.slice(0, 10)}</span>
            </div>
            <p className="text-sm leading-relaxed">{post.body}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => act({ action: 'react', postId: post.id })}
                className={`lumio-btn px-3 py-1.5 text-xs ${
                  post.viewerReacted ? 'bg-amber-soft text-ink' : 'bg-white text-ink'
                }`}
              >
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                {post.reactionCount}
              </button>
              <span className="inline-flex items-center gap-1 px-2 text-xs font-semibold text-muted">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {post.comments.length} {post.comments.length === 1 ? 'reply' : 'replies'}
              </span>
              {currentUserId && post.authorId !== currentUserId && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      act(
                        { action: 'report', targetId: post.id, text: 'Reported by community member' },
                        'Report submitted privately for moderation.',
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-ink/20 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Report
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      act(
                        { action: 'block', targetId: post.authorId },
                        'User blocked. Their content is now hidden from your feed.',
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-ink/20 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Block
                  </button>
                </>
              )}
            </div>
            {post.comments.length > 0 && (
              <div className="space-y-2 border-t border-ink/10 pt-3">
                {post.comments.map((c) => (
                  <p key={c.id} className="text-xs text-muted">
                    <strong className="text-ink">{c.authorDisplayName}:</strong> {c.body}
                  </p>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
