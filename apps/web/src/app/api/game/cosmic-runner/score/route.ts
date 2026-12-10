import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  COSMIC_DAILY_TTL_SECONDS,
  COSMIC_RATE_LIMIT_MAX_PER_HOUR,
  COSMIC_RATE_LIMIT_WINDOW_SECONDS,
  COSMIC_RUN_REPLAY_TTL_SECONDS,
  COSMIC_WEEKLY_TTL_SECONDS,
  getCosmicRunnerLeaderboardStore,
  type CosmicRunnerBoardPlacement,
  type CosmicRunnerScoreEntryMetadata,
} from '../../../../../lib/cosmic-runner-leaderboard-store';
import {
  CLOCK_SKEW_TOLERANCE_MS,
  MAX_RUN_TOKEN_AGE_MS,
  MAX_SCORE_PER_SECOND,
  SCORE_PLAUSIBILITY_BUFFER,
  isDailyTokenDateValid,
  makeFallbackDisplayName,
  verifyCosmicRunToken,
} from '../../../../../lib/cosmic-runner-run-token';
import { getIsoWeekKey, getLeaderboardStore } from '../../../../../lib/leaderboard-store';
import { readListenerIdentity } from '../../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ScoreBodySchema = z.object({
  token: z.string().trim().min(10).max(2048),
  score: z.number().int().min(0).max(100_000_000),
  distance: z.number().finite().min(0).max(10_000_000),
  elapsedSec: z.number().finite().min(0).max(10_800),
  orbs: z.number().int().min(0).max(1_000_000),
  maxCombo: z.number().int().min(0).max(100_000),
  bossesDefeated: z.number().int().min(0).max(1_000),
  perfectShots: z.number().int().min(0).max(1_000_000),
  ufosDestroyed: z.number().int().min(0).max(100_000),
  shipId: z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9._:-]+$/),
  pilotId: z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9._:-]+$/),
});

interface ScoreBoardsResponse {
  daily?: CosmicRunnerBoardPlacement;
  weekly?: CosmicRunnerBoardPlacement;
  alltime?: CosmicRunnerBoardPlacement;
}

function rejectScore(
  status: number,
  reason: string,
  error: string,
): NextResponse {
  return NextResponse.json(
    {
      accepted: false,
      reason,
      error,
      boards: {} satisfies ScoreBoardsResponse,
    },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const identity = readListenerIdentity(request);
  if (!identity) {
    return rejectScore(
      401,
      'not_enrolled',
      'Listening Passport enrollment required to submit scores.',
    );
  }

  let parsedBody: z.infer<typeof ScoreBodySchema>;
  try {
    const rawBody = await request.json();
    const parsed = ScoreBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return rejectScore(400, 'invalid_payload', 'Invalid score submission payload.');
    }
    parsedBody = parsed.data;
  } catch {
    return rejectScore(400, 'invalid_payload', 'Malformed JSON body.');
  }

  const verified = verifyCosmicRunToken(parsedBody.token);
  if (!verified.ok) {
    return rejectScore(
      verified.reason === 'not_configured' ? 503 : 400,
      verified.reason,
      verified.reason === 'not_configured'
        ? 'Server run signing is not configured.'
        : 'Invalid or tampered run token.',
    );
  }

  const tokenPayload = verified.payload;
  if (!tokenPayload.listenerId || tokenPayload.listenerId !== identity.listenerId) {
    return rejectScore(403, 'wrong_listener', 'Run token does not belong to current listener.');
  }

  if (tokenPayload.mode === 'zen') {
    return rejectScore(400, 'zen_mode', 'Zen mode runs are not eligible for leaderboards.');
  }

  const { store } = getCosmicRunnerLeaderboardStore();
  const nowMs = Date.now();
  const nowDate = new Date(nowMs);

  const rateLimit = await store.consumeRateLimit(
    identity.listenerId,
    COSMIC_RATE_LIMIT_MAX_PER_HOUR,
    COSMIC_RATE_LIMIT_WINDOW_SECONDS,
    nowMs,
  );
  if (!rateLimit.allowed) {
    return rejectScore(
      429,
      'rate_limit',
      'Hourly score submission limit reached. Please try again later.',
    );
  }

  const tokenAgeMs = nowMs - tokenPayload.issuedAt;
  if (tokenAgeMs > MAX_RUN_TOKEN_AGE_MS || tokenAgeMs < -CLOCK_SKEW_TOLERANCE_MS) {
    return rejectScore(400, 'token_expired', 'Run token has expired.');
  }

  if (tokenAgeMs < parsedBody.elapsedSec * 1000 - CLOCK_SKEW_TOLERANCE_MS) {
    return rejectScore(
      400,
      'elapsed_mismatch',
      'Reported run duration exceeds wall-clock time since run start.',
    );
  }

  if (tokenPayload.mode === 'daily' && !isDailyTokenDateValid(tokenPayload.dateKey, nowDate)) {
    return rejectScore(
      400,
      'daily_expired',
      'Daily challenge submission window has expired.',
    );
  }

  const maxPlausibleScore =
    MAX_SCORE_PER_SECOND * parsedBody.elapsedSec + SCORE_PLAUSIBILITY_BUFFER;
  if (parsedBody.score > maxPlausibleScore) {
    return rejectScore(
      400,
      'implausible_score',
      'Submitted score exceeds plausibility bounds.',
    );
  }

  const claimed = await store.claimRunId(
    tokenPayload.runId,
    COSMIC_RUN_REPLAY_TTL_SECONDS,
    nowMs,
  );
  if (!claimed) {
    return rejectScore(409, 'replayed_token', 'This run token has already been submitted.');
  }

  const { store: passportStore } = getLeaderboardStore();
  const profile = await passportStore.getProfile(identity.listenerId);
  const displayName =
    profile?.nickname?.trim() || makeFallbackDisplayName(identity.listenerId);

  const metadata: CosmicRunnerScoreEntryMetadata = {
    displayName,
    score: parsedBody.score,
    distance: parsedBody.distance,
    maxCombo: parsedBody.maxCombo,
    bossesDefeated: parsedBody.bossesDefeated,
    perfectShots: parsedBody.perfectShots,
    shipId: parsedBody.shipId,
    pilotId: parsedBody.pilotId,
    achievedAt: nowMs,
  };

  const boards: ScoreBoardsResponse = {};
  if (tokenPayload.mode === 'daily') {
    boards.daily = await store.submitBoardScore(
      'daily',
      tokenPayload.dateKey,
      identity.listenerId,
      metadata,
      COSMIC_DAILY_TTL_SECONDS,
    );
  } else {
    const weekKey = getIsoWeekKey(nowDate);
    const [weekly, alltime] = await Promise.all([
      store.submitBoardScore(
        'weekly',
        weekKey,
        identity.listenerId,
        metadata,
        COSMIC_WEEKLY_TTL_SECONDS,
      ),
      store.submitBoardScore(
        'alltime',
        'alltime',
        identity.listenerId,
        metadata,
        null,
      ),
    ]);
    boards.weekly = weekly;
    boards.alltime = alltime;
  }

  return NextResponse.json(
    {
      accepted: true,
      boards,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
