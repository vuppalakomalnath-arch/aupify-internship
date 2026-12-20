import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/data/products/catalog';
import { getServerSession } from '@/lib/auth/session';
import { mutateLocalDb, readLocalDb } from '@/lib/db/localStore';
import { SerializedWorkspaceV1Schema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required to access cloud/account workspaces.' }, { status: 401 });
  }
  const workspaces = readLocalDb()
    .workspaces.filter((w) => w.ownerId === session.userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(({ shareTokenHash: _h, ...safe }) => safe);
  return NextResponse.json({ workspaces });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = SerializedWorkspaceV1Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid workspace payload.', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Validate product + variant pairs against server catalog
  for (const item of parsed.data.items) {
    const prod = getProductById(item.productId);
    if (!prod || !prod.variants.some((v) => v.id === item.variantId)) {
      return NextResponse.json(
        { error: `Invalid product or variant reference (${item.instanceKey}).` },
        { status: 400 },
      );
    }
  }

  const now = new Date().toISOString();
  const saved = mutateLocalDb((db) => {
    const existingIdx = db.workspaces.findIndex(
      (w) => w.workspaceId === parsed.data.workspaceId,
    );
    if (existingIdx >= 0) {
      const existing = db.workspaces[existingIdx]!;
      if (existing.ownerId !== session.userId) {
        return null;
      }
      const updated = {
        ...parsed.data,
        ownerId: session.userId,
        shareTokenHash: existing.shareTokenHash,
        shareExpiresAt: existing.shareExpiresAt,
        isPublicReadonly: existing.isPublicReadonly,
        createdAt: existing.createdAt,
        updatedAt: now,
      };
      db.workspaces[existingIdx] = updated;
      return updated;
    }

    const created = {
      ...parsed.data,
      ownerId: session.userId,
      shareTokenHash: null,
      shareExpiresAt: null,
      isPublicReadonly: false,
      createdAt: now,
      updatedAt: now,
    };
    db.workspaces.push(created);
    return created;
  });

  if (!saved) {
    return NextResponse.json({ error: 'Workspace ID conflict.' }, { status: 403 });
  }

  const { shareTokenHash: _h, ...safe } = saved;
  return NextResponse.json({ workspace: safe }, { status: 201 });
}
