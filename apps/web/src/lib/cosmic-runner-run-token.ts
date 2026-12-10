import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { getUtcDateKey } from './leaderboard-store';
import {
  isPassportSigningConfigured,
  signPassportChallengePayload,
  verifyPassportChallengeToken,
} from './passport-signing';

export const COSMIC_RUNNER_MODES = ['classic', 'daily', 'zen'] as const;
export type CosmicRunnerMode = (typeof COSMIC_RUNNER_MODES)[number];

/**
 * Upper-bound score rate. Must stay equal to COSMIC_MAX_SCORE_PER_SECOND in
 * src/lib/game/cosmic-runner-engine.ts (asserted in tests/cosmic-runner-api.test.ts).
 */
export const MAX_SCORE_PER_SECOND = 10_000;
export const SCORE_PLAUSIBILITY_BUFFER = 10_000;
export const MAX_RUN_TOKEN_AGE_MS = 3 * 60 * 60 * 1000;
export const CLOCK_SKEW_TOLERANCE_MS = 5_000;
export const DAILY_MIDNIGHT_GRACE_MS = 10 * 60 * 1000;

const TOKEN_DOMAIN_PREFIX = 'cosmic-runner-v1:';
const TOKEN_SHAPE_REGEX = /^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)?$/;

const RunTokenPayloadSchema = z.object({
  v: z.literal(1),
  runId: z.string().regex(/^[a-f0-9]{16,64}$/),
  listenerId: z.string().min(1).max(128).nullable(),
  mode: z.enum(COSMIC_RUNNER_MODES),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  issuedAt: z.number().int().positive(),
});

export type CosmicRunTokenPayload = z.infer<typeof RunTokenPayloadSchema>;

export type CosmicRunEligibilityReason = 'not_enrolled' | 'not_configured' | 'zen_mode';

export interface IssuedCosmicRunToken {
  token: string;
  runId: string;
  mode: CosmicRunnerMode;
  dateKey: string;
  issuedAt: number;
  eligible: boolean;
  reason?: CosmicRunEligibilityReason;
}

export type VerifyCosmicRunTokenResult =
  | { ok: true; payload: CosmicRunTokenPayload }
  | { ok: false; reason: 'not_configured' | 'malformed_token' | 'invalid_signature' };

/**
 * Issues a signed (or unsigned local-play fallback) Cosmic Beat Runner run token.
 */
export function issueCosmicRunToken(params: {
  mode: CosmicRunnerMode;
  listenerId: string | null;
  nowMs?: number;
}): IssuedCosmicRunToken {
  const issuedAt = Math.floor(params.nowMs ?? Date.now());
  const dateKey = getUtcDateKey(new Date(issuedAt));
  const runId = randomBytes(16).toString('hex');

  const payload: CosmicRunTokenPayload = {
    v: 1,
    runId,
    listenerId: params.listenerId,
    mode: params.mode,
    dateKey,
    issuedAt,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingConfigured = isPassportSigningConfigured();
  const sig = signingConfigured
    ? signPassportChallengePayload(`${TOKEN_DOMAIN_PREFIX}${encodedPayload}`)
    : null;
  const token = sig ? `${encodedPayload}.${sig}` : encodedPayload;

  let eligible = true;
  let reason: CosmicRunEligibilityReason | undefined;

  if (!signingConfigured || !sig) {
    eligible = false;
    reason = 'not_configured';
  } else if (!params.listenerId) {
    eligible = false;
    reason = 'not_enrolled';
  } else if (params.mode === 'zen') {
    eligible = false;
    reason = 'zen_mode';
  }

  return {
    token,
    runId,
    mode: params.mode,
    dateKey,
    issuedAt,
    eligible,
    ...(reason ? { reason } : {}),
  };
}

/**
 * Verifies HMAC signature and decodes a Cosmic Beat Runner run token.
 */
export function verifyCosmicRunToken(rawToken: string): VerifyCosmicRunTokenResult {
  const trimmed = rawToken.trim();
  if (trimmed.length < 10 || trimmed.length > 2048 || !TOKEN_SHAPE_REGEX.test(trimmed)) {
    return { ok: false, reason: 'malformed_token' };
  }

  if (!isPassportSigningConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  const verification = verifyPassportChallengeToken(`${TOKEN_DOMAIN_PREFIX}${trimmed}`);
  if (!verification.valid || !verification.verified) {
    return { ok: false, reason: 'invalid_signature' };
  }

  if (!verification.payload.startsWith(TOKEN_DOMAIN_PREFIX)) {
    return { ok: false, reason: 'malformed_token' };
  }

  const encodedPayload = verification.payload.slice(TOKEN_DOMAIN_PREFIX.length);
  try {
    const jsonText = Buffer.from(encodedPayload, 'base64url').toString('utf8');
    const parsedJson = JSON.parse(jsonText) as unknown;
    const parsedPayload = RunTokenPayloadSchema.safeParse(parsedJson);
    if (!parsedPayload.success) {
      return { ok: false, reason: 'malformed_token' };
    }
    return { ok: true, payload: parsedPayload.data };
  } catch {
    return { ok: false, reason: 'malformed_token' };
  }
}

/**
 * Validates that a daily run token matches today's UTC dateKey, allowing up to
 * 10 minutes past UTC midnight for runs started on the previous UTC day.
 */
export function isDailyTokenDateValid(
  tokenDateKey: string,
  nowDate: Date = new Date(),
): boolean {
  const todayKey = getUtcDateKey(nowDate);
  if (tokenDateKey === todayKey) {
    return true;
  }

  const yesterdayDate = new Date(
    Date.UTC(
      nowDate.getUTCFullYear(),
      nowDate.getUTCMonth(),
      nowDate.getUTCDate() - 1,
      12,
      0,
      0,
      0,
    ),
  );
  const yesterdayKey = getUtcDateKey(yesterdayDate);
  if (tokenDateKey !== yesterdayKey) {
    return false;
  }

  const utcMidnightMs = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate(),
    0,
    0,
    0,
    0,
  );
  const msSinceMidnight = nowDate.getTime() - utcMidnightMs;
  return msSinceMidnight >= 0 && msSinceMidnight <= DAILY_MIDNIGHT_GRACE_MS;
}

/**
 * Derives a non-identifying fallback display name from a listenerId.
 */
export function makeFallbackDisplayName(listenerId: string): string {
  const alnum = listenerId.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const suffix = alnum.slice(-4).padStart(4, '0');
  return `Explorer-${suffix}`;
}
