import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  COSMIC_RUNNER_MODES,
  issueCosmicRunToken,
} from '../../../../../lib/cosmic-runner-run-token';
import { readListenerIdentity } from '../../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RunBodySchema = z.object({
  mode: z.enum(COSMIC_RUNNER_MODES),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = RunBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid game mode.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const identity = readListenerIdentity(request);
    const issued = issueCosmicRunToken({
      mode: parsed.data.mode,
      listenerId: identity?.listenerId ?? null,
    });

    return NextResponse.json(issued, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to issue run token.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
