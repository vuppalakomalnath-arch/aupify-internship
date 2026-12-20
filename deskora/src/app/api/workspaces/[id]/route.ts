import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from '@/lib/auth/session';
import { generateSecureToken, mutateLocalDb, readLocalDb } from '@/lib/db/localStore';
import { sanitizePlainText } from '@/lib/utilities/format';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const ws = readLocalDb().workspaces.find(
    (w) => w.workspaceId === id && w.ownerId === session.userId,
  );
  if (!ws) {
    return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
  }
  const { shareTokenHash: _h, ...safe } = ws;
  return NextResponse.json({ workspace: safe });
}

const PatchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  enableShare: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
  }

  const result = mutateLocalDb((db) => {
    const ws = db.workspaces.find((w) => w.workspaceId === id && w.ownerId === session.userId);
    if (!ws) return null;

    if (parsed.data.name) {
      ws.name = sanitizePlainText(parsed.data.name, 120);
    }
    let rawShareToken: string | undefined;
    if (parsed.data.enableShare === true) {
      const token = generateSecureToken();
      ws.isPublicReadonly = true;
      ws.shareTokenHash = token.hash;
      ws.shareExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      rawShareToken = token.raw;
    } else if (parsed.data.enableShare === false) {
      ws.isPublicReadonly = false;
      ws.shareTokenHash = null;
      ws.shareExpiresAt = null;
    }
    ws.updatedAt = new Date().toISOString();
    const { shareTokenHash: _h, ...safe } = ws;
    return { workspace: safe, shareToken: rawShareToken };
  });

  if (!result) {
    return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
  }
  return NextResponse.json(result);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const removed = mutateLocalDb((db) => {
    const before = db.workspaces.length;
    db.workspaces = db.workspaces.filter(
      (w) => !(w.workspaceId === id && w.ownerId === session.userId),
    );
    return db.workspaces.length < before;
  });

  if (!removed) {
    return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
