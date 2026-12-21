import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveSession } from '@/lib/auth/session';
import {
  isBlockedBetween,
  pushNotification,
  readPlatform,
  writePlatform,
} from '@/lib/data/platformStore';

const postSchema = z
  .object({
    tag: z.string().trim().min(2).max(32).default('General'),
    body: z.string().trim().min(3).max(2000),
  })
  .strict();

export async function GET() {
  const session = await getActiveSession();
  const state = await readPlatform();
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

  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });

  const state = await readPlatform();
  const created = {
    id: randomUUID(),
    authorId: session.profile.id,
    authorUsername: session.profile.username,
    authorDisplayName: session.profile.displayName,
    tag: parsed.data.tag,
    body: parsed.data.body,
    status: 'visible' as const,
    reactionUserIds: [],
    comments: [],
    createdAt: new Date().toISOString(),
  };
  state.posts.unshift(created);
  await writePlatform(state);
  return NextResponse.json({ ok: true, post: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: {
    action?: 'react' | 'comment' | 'block' | 'report';
    postId?: string;
    targetId?: string;
    text?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const state = await readPlatform();

  if (body.action === 'react' && body.postId) {
    const post = state.posts.find((p) => p.id === body.postId && p.status === 'visible');
    if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    if (isBlockedBetween(state, session.profile.id, post.authorId)) {
      return NextResponse.json({ error: 'Action blocked.' }, { status: 403 });
    }
    const exists = post.reactionUserIds.includes(session.profile.id);
    post.reactionUserIds = exists
      ? post.reactionUserIds.filter((id) => id !== session.profile.id)
      : [...post.reactionUserIds, session.profile.id];
    await writePlatform(state);
    return NextResponse.json({ ok: true, reactionCount: post.reactionUserIds.length });
  }

  if (body.action === 'comment' && body.postId && body.text?.trim()) {
    const post = state.posts.find((p) => p.id === body.postId && p.status === 'visible');
    if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    if (isBlockedBetween(state, session.profile.id, post.authorId)) {
      return NextResponse.json({ error: 'Action blocked.' }, { status: 403 });
    }
    post.comments.push({
      id: randomUUID(),
      authorId: session.profile.id,
      authorUsername: session.profile.username,
      authorDisplayName: session.profile.displayName,
      body: body.text.trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
    });
    if (post.authorId !== session.profile.id) {
      pushNotification(
        state,
        post.authorId,
        'New reply on your post',
        `${session.profile.displayName} commented on your ${post.tag} post.`,
      );
    }
    await writePlatform(state);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'block' && body.targetId && body.targetId !== session.profile.id) {
    const already = state.blocks.some(
      (b) => b.blockerId === session.profile.id && b.blockedId === body.targetId,
    );
    if (!already) {
      state.blocks.push({ blockerId: session.profile.id, blockedId: body.targetId });
    }
    await writePlatform(state);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'report' && body.targetId && body.text?.trim()) {
    state.reports.unshift({
      id: randomUUID(),
      reporterId: session.profile.id, // NEVER returned to reported user
      targetType: 'post',
      targetId: body.targetId,
      reason: body.text.trim().slice(0, 500),
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    await writePlatform(state);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Invalid community action.' }, { status: 400 });
}
