import { NextRequest, NextResponse } from 'next/server';
import { readLocalDb, sha256Hex } from '@/lib/db/localStore';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!token || token.length < 20) {
    return NextResponse.json({ error: 'Invalid share link.' }, { status: 400 });
  }

  const hash = sha256Hex(token);
  const ws = readLocalDb().workspaces.find(
    (w) =>
      w.shareTokenHash === hash &&
      w.isPublicReadonly &&
      (!w.shareExpiresAt || new Date(w.shareExpiresAt).getTime() > Date.now()),
  );

  if (!ws) {
    return NextResponse.json({ error: 'Shared workspace not found or expired.' }, { status: 404 });
  }

  // Strictly non-PII read-only view
  return NextResponse.json({
    workspace: {
      workspaceId: ws.workspaceId,
      name: ws.name,
      themeKey: ws.themeKey,
      handedness: ws.handedness,
      cameraState: ws.cameraState,
      schemaVersion: ws.schemaVersion,
      items: ws.items,
      updatedAt: ws.updatedAt,
    },
  });
}
