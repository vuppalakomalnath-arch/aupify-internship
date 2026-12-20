import { NextRequest, NextResponse } from 'next/server';
import { WorkspaceProfileSchema } from '@/lib/validation/schemas';
import { generateRecommendations } from '@/features/recommendations/engine';
import type { WorkspaceProfile } from '@/types/domain';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = WorkspaceProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid workspace profile.', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const profile: WorkspaceProfile = {
    ...parsed.data,
    id: parsed.data.id ?? crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  const result = generateRecommendations(profile);
  return NextResponse.json({ profile, recommendation: result });
}
