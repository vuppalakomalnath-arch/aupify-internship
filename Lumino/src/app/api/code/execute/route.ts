import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnv } from '@/lib/env';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform, writePlatform } from '@/lib/data/platformStore';

const draftSchema = z
  .object({
    challengeId: z.string().min(1),
    code: z.string().max(65536),
  })
  .strict();

export async function PUT(req: Request) {
  const session = await getActiveSession();
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = draftSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid draft.' }, { status: 400 });

  const state = await readPlatform();
  const idx = state.codeDrafts.findIndex(
    (d) => d.userId === session.profile.id && d.challengeId === parsed.data.challengeId,
  );
  const now = new Date().toISOString();
  if (idx === -1) {
    state.codeDrafts.push({
      userId: session.profile.id,
      challengeId: parsed.data.challengeId,
      code: parsed.data.code,
      updatedAt: now,
    });
  } else {
    state.codeDrafts[idx] = {
      userId: session.profile.id,
      challengeId: parsed.data.challengeId,
      code: parsed.data.code,
      updatedAt: now,
    };
  }
  await writePlatform(state);
  return NextResponse.json({ ok: true, updatedAt: now });
}

const execSchema = z
  .object({
    language: z.enum(['python', 'java', 'javascript', 'html_css']),
    code: z.string().max(65536),
  })
  .strict();

/**
 * Mandatory security rule (Spec Section 4.7):
 * - NEVER execute arbitrary learner code inside Next.js or host shell.
 * - HTML/CSS runs exclusively in a sandboxed browser iframe.
 * - Python/Java/JS require CODE_RUNNER_URL pointing to an isolated Judge0/Piston service.
 * - Otherwise return honest 503 RUNNER_UNAVAILABLE — NEVER fake execution.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = execSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid execution request.' }, { status: 400 });
  }

  if (parsed.data.language === 'html_css') {
    return NextResponse.json({
      mode: 'iframe_sandbox',
      message: 'HTML & CSS execute inside the isolated browser preview iframe.',
    });
  }

  const env = getEnv();
  if (!env.codeRunnerConfigured) {
    return NextResponse.json(
      {
        code: 'RUNNER_UNAVAILABLE',
        error:
          'Isolated server-side code execution runner is not configured in this environment. No code was executed. Configure CODE_RUNNER_URL (self-hosted Judge0 CE or Piston) to enable Python, Java, and JavaScript grading.',
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      code: 'RUNNER_ADAPTER_PENDING',
      error: 'External runner endpoint configured but runtime adapter verification is pending.',
    },
    { status: 503 },
  );
}
