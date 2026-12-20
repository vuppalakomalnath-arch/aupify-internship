import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/data/products/catalog';
import { getServerSession } from '@/lib/auth/session';
import { mutateLocalDb } from '@/lib/db/localStore';
import { WorkspaceMergeSchema } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required to merge workspaces.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = WorkspaceMergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid workspace list.', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const report = mutateLocalDb((db) => {
    let imported = 0;
    let duplicated = 0;
    let skippedInvalid = 0;
    const now = new Date().toISOString();

    for (const guestWs of parsed.data.guestWorkspaces) {
      const validItems = guestWs.items.filter((i) => {
        const prod = getProductById(i.productId);
        return prod && prod.variants.some((v) => v.id === i.variantId);
      });
      if (guestWs.items.length > 0 && validItems.length === 0) {
        skippedInvalid++;
        continue;
      }

      // Check collision: same workspaceId owned by another user -> generate fresh ID
      const collidesOther = db.workspaces.some(
        (w) => w.workspaceId === guestWs.workspaceId && w.ownerId !== session.userId,
      );
      const alreadyOwned = db.workspaces.find(
        (w) => w.workspaceId === guestWs.workspaceId && w.ownerId === session.userId,
      );

      if (alreadyOwned) {
        const samePayload =
          alreadyOwned.updatedAt === guestWs.updatedAt &&
          alreadyOwned.items.length === validItems.length;
        if (samePayload) {
          duplicated++;
          continue;
        }
        // Keep both safely by cloning with a suffix
        db.workspaces.push({
          ...guestWs,
          workspaceId: crypto.randomUUID(),
          name: `${guestWs.name} (Imported)`,
          ownerId: session.userId,
          items: validItems,
          shareTokenHash: null,
          shareExpiresAt: null,
          isPublicReadonly: false,
          createdAt: now,
          updatedAt: now,
        });
        imported++;
        continue;
      }

      db.workspaces.push({
        ...guestWs,
        workspaceId: collidesOther ? crypto.randomUUID() : guestWs.workspaceId,
        ownerId: session.userId,
        items: validItems,
        shareTokenHash: null,
        shareExpiresAt: null,
        isPublicReadonly: false,
        createdAt: guestWs.createdAt || now,
        updatedAt: now,
      });
      imported++;
    }

    return { imported, duplicated, skippedInvalid };
  });

  return NextResponse.json({ ok: true, report });
}
