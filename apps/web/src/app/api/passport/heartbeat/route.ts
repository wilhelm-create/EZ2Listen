import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getLeaderboardStore } from '../../../../lib/leaderboard-store';
import { readListenerIdentity } from '../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HeartbeatBodySchema = z.object({
  stationId: z.string().trim().min(1).max(128),
  countryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/)
    .optional()
    .nullable(),
  isZeroMbSoundscape: z.boolean().optional(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const identity = readListenerIdentity(request);
  if (!identity) {
    return NextResponse.json({ error: 'Not enrolled in competition.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = HeartbeatBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid heartbeat payload.' }, { status: 400 });
    }

    const { store } = getLeaderboardStore();
    const result = await store.recordHeartbeat(identity.listenerId, {
      stationId: parsed.data.stationId,
      countryCode: parsed.data.countryCode ?? null,
      isZeroMbSoundscape: Boolean(parsed.data.isZeroMbSoundscape),
    });

    if (result.reason === 'not_enrolled') {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 401 });
    }

    return NextResponse.json(
      {
        accepted: result.accepted,
        ...(result.reason ? { reason: result.reason } : {}),
        stats: result.stats,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json({ error: 'Failed to process heartbeat.' }, { status: 400 });
  }
}
