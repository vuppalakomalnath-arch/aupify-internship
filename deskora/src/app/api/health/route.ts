import { NextResponse } from 'next/server';
import { getDataMode } from '@/lib/db/config';

export async function GET() {
  try {
    const dataMode = getDataMode();
    return NextResponse.json({
      ok: true,
      service: 'deskora',
      dataMode,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Configuration error',
      },
      { status: 500 },
    );
  }
}
