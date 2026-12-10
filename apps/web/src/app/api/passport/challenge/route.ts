import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  decodePassportChallenge,
  encodePassportChallenge,
  type PassportBadgeId,
  type PassportChallengeSnapshot,
  type PassportLevelId,
} from '@ez2listen/core';
import {
  signPassportChallengePayload,
  verifyPassportChallengeToken,
} from '../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ChallengeSnapshotSchema = z.object({
  v: z.literal(1),
  name: z.string().min(1).max(32),
  minutes: z.number().int().min(0).max(5_000_000),
  hours: z.string().min(1).max(16),
  countries: z.number().int().min(0).max(300),
  streak: z.number().int().min(0).max(3650),
  mbSaved: z.number().int().min(0).max(10_000_000),
  xp: z.number().int().min(0).max(10_000_000),
  level: z.number().int().min(1).max(10),
  levelId: z.string().min(1).max(32),
  badges: z.array(z.string().min(1).max(32)).max(16),
  createdAt: z.string().min(1).max(64),
});

const PostChallengeBodySchema = z.object({
  snapshot: ChallengeSnapshotSchema,
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = PostChallengeBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid challenge snapshot.' }, { status: 400 });
    }

    const snapshot: PassportChallengeSnapshot = {
      ...parsed.data.snapshot,
      levelId: parsed.data.snapshot.levelId as PassportLevelId,
      badges: parsed.data.snapshot.badges as PassportBadgeId[],
    };

    const payload = encodePassportChallenge(snapshot);
    const sig = signPassportChallengePayload(payload);
    const token = sig ? `${payload}.${sig}` : payload;

    return NextResponse.json(
      {
        token,
        verified: Boolean(sig),
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  } catch {
    return NextResponse.json({ error: 'Failed to create challenge token.' }, { status: 400 });
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const rawToken = request.nextUrl.searchParams.get('token') ?? '';
  if (!rawToken) {
    return NextResponse.json({ error: 'Missing challenge token.' }, { status: 400 });
  }

  const verification = verifyPassportChallengeToken(rawToken);
  if (!verification.valid) {
    return NextResponse.json({ error: 'Invalid challenge signature.' }, { status: 400 });
  }

  const decoded = decodePassportChallenge(verification.payload);
  if (!decoded) {
    return NextResponse.json({ error: 'Malformed challenge token.' }, { status: 400 });
  }

  return NextResponse.json(
    {
      snapshot: decoded.snapshot,
      verified: verification.verified,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}
