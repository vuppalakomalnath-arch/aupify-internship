import { NextResponse } from 'next/server';
import { getActiveSession } from '@/lib/auth/session';
import { logAudit, readPlatform, writePlatform } from '@/lib/data/platformStore';
import { hasCapability } from '@/lib/validation/identity';

export async function GET() {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!hasCapability(session.profile.capabilities, 'admin')) {
    return NextResponse.json({ error: 'Admin capability required.' }, { status: 403 });
  }
  const state = await readPlatform();
  return NextResponse.json({
    stats: {
      courses: state.courses.length,
      enrollments: state.enrollments.length,
      orders: state.orders.length,
      openReports: state.reports.filter((r) => r.status === 'open').length,
      certificates: state.certificates.length,
    },
    reports: state.reports,
    auditLogs: state.auditLogs.slice(0, 50),
    courses: state.courses.map((c) => ({ id: c.id, title: c.title, status: c.status, slug: c.slug })),
  });
}

export async function PATCH(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (!hasCapability(session.profile.capabilities, 'admin')) {
    return NextResponse.json({ error: 'Admin capability required.' }, { status: 403 });
  }

  let body: { reportId?: string; resolution?: 'resolved' | 'dismissed'; removePost?: boolean };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  if (!body.reportId || !body.resolution) {
    return NextResponse.json({ error: 'Invalid moderation action.' }, { status: 400 });
  }

  const state = await readPlatform();
  const report = state.reports.find((r) => r.id === body.reportId);
  if (!report) return NextResponse.json({ error: 'Report not found.' }, { status: 404 });

  report.status = body.resolution;
  if (body.removePost && report.targetType === 'post') {
    const post = state.posts.find((p) => p.id === report.targetId);
    if (post) post.status = 'removed';
  }

  logAudit(
    state,
    session.profile.id,
    session.profile.displayName,
    body.removePost ? 'remove_reported_post' : `report_${body.resolution}`,
    report.targetType,
    report.targetId,
    report.reason,
  );
  await writePlatform(state);
  return NextResponse.json({ ok: true });
}
