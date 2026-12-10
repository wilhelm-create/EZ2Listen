export type CosmicRunnerMode = 'classic' | 'daily' | 'zen';
export type CosmicRunnerBoard = 'daily' | 'weekly' | 'alltime';

export type CosmicRunEligibilityReason = 'not_enrolled' | 'not_configured' | 'zen_mode';

export interface StartCosmicRunSuccess {
  ok: true;
  token: string;
  runId: string;
  mode: CosmicRunnerMode;
  dateKey: string;
  issuedAt: number;
  eligible: boolean;
  reason?: CosmicRunEligibilityReason;
}

export interface StartCosmicRunFailure {
  ok: false;
  reason: 'network' | 'http_error' | 'invalid_response';
  status?: number;
  error?: string;
}

export type StartCosmicRunResult = StartCosmicRunSuccess | StartCosmicRunFailure;

export interface CosmicRunnerScoreSubmission {
  score: number;
  distance: number;
  elapsedSec: number;
  orbs: number;
  maxCombo: number;
  bossesDefeated: number;
  perfectShots: number;
  ufosDestroyed: number;
  shipId: string;
  pilotId: string;
}

export interface CosmicRunnerBoardPlacement {
  rank: number;
  best: number;
  improved: boolean;
}

export interface CosmicRunnerScoreBoards {
  daily?: CosmicRunnerBoardPlacement;
  weekly?: CosmicRunnerBoardPlacement;
  alltime?: CosmicRunnerBoardPlacement;
}

export type CosmicScoreRejectionReason =
  | 'not_enrolled'
  | 'not_configured'
  | 'invalid_payload'
  | 'malformed_token'
  | 'invalid_signature'
  | 'wrong_listener'
  | 'zen_mode'
  | 'daily_expired'
  | 'token_expired'
  | 'elapsed_mismatch'
  | 'implausible_score'
  | 'replayed_token'
  | 'rate_limit'
  | 'network'
  | 'http_error'
  | 'invalid_response';

export interface SubmitCosmicScoreResult {
  ok: boolean;
  accepted: boolean;
  reason?: CosmicScoreRejectionReason | string;
  error?: string;
  status?: number;
  boards: CosmicRunnerScoreBoards;
}

export interface CosmicRunnerLeaderboardEntry {
  rank: number;
  displayName: string;
  score: number;
  distance: number;
  maxCombo: number;
  bossesDefeated: number;
  perfectShots: number;
  shipId: string;
  pilotId: string;
  isMe: boolean;
}

export interface CosmicRunnerLeaderboardMe {
  rank: number;
  score: number;
}

export interface FetchCosmicLeaderboardOptions {
  limit?: number;
  date?: string;
  signal?: AbortSignal;
}

export interface FetchCosmicLeaderboardSuccess {
  ok: true;
  board: CosmicRunnerBoard;
  periodKey: string;
  entries: CosmicRunnerLeaderboardEntry[];
  me: CosmicRunnerLeaderboardMe | null;
  configured: boolean;
  persistence: 'redis' | 'memory';
}

export interface FetchCosmicLeaderboardFailure {
  ok: false;
  reason: 'network' | 'http_error' | 'invalid_response';
  status?: number;
  error?: string;
}

export type FetchCosmicLeaderboardResult =
  | FetchCosmicLeaderboardSuccess
  | FetchCosmicLeaderboardFailure;

async function safeParseJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function startCosmicRun(mode: CosmicRunnerMode): Promise<StartCosmicRunResult> {
  try {
    const response = await fetch('/api/game/cosmic-runner/run', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
      cache: 'no-store',
    });

    const data = await safeParseJson<{
      token?: string;
      runId?: string;
      mode?: CosmicRunnerMode;
      dateKey?: string;
      issuedAt?: number;
      eligible?: boolean;
      reason?: CosmicRunEligibilityReason;
      error?: string;
    }>(response);

    if (!response.ok) {
      return {
        ok: false,
        reason: 'http_error',
        status: response.status,
        error: data?.error,
      };
    }

    if (
      !data ||
      typeof data.token !== 'string' ||
      typeof data.runId !== 'string' ||
      typeof data.mode !== 'string' ||
      typeof data.dateKey !== 'string' ||
      typeof data.issuedAt !== 'number' ||
      typeof data.eligible !== 'boolean'
    ) {
      return {
        ok: false,
        reason: 'invalid_response',
        status: response.status,
      };
    }

    return {
      ok: true,
      token: data.token,
      runId: data.runId,
      mode: data.mode,
      dateKey: data.dateKey,
      issuedAt: data.issuedAt,
      eligible: data.eligible,
      ...(data.reason ? { reason: data.reason } : {}),
    };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function submitCosmicScore(
  token: string,
  result: CosmicRunnerScoreSubmission,
): Promise<SubmitCosmicScoreResult> {
  try {
    const response = await fetch('/api/game/cosmic-runner/score', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, ...result }),
      cache: 'no-store',
    });

    const data = await safeParseJson<{
      accepted?: boolean;
      reason?: string;
      error?: string;
      boards?: CosmicRunnerScoreBoards;
    }>(response);

    if (!data || typeof data.accepted !== 'boolean') {
      return {
        ok: false,
        accepted: false,
        reason: response.ok ? 'invalid_response' : 'http_error',
        error: data?.error,
        status: response.status,
        boards: {},
      };
    }

    const accepted = response.ok && data.accepted;
    return {
      ok: accepted,
      accepted,
      ...(data.reason ? { reason: data.reason } : accepted ? {} : { reason: 'http_error' }),
      ...(data.error ? { error: data.error } : {}),
      status: response.status,
      boards: data.boards ?? {},
    };
  } catch {
    return {
      ok: false,
      accepted: false,
      reason: 'network',
      boards: {},
    };
  }
}

export async function fetchCosmicLeaderboard(
  board: CosmicRunnerBoard,
  opts?: FetchCosmicLeaderboardOptions,
): Promise<FetchCosmicLeaderboardResult> {
  try {
    const params = new URLSearchParams({ board });
    if (opts?.limit !== undefined && Number.isFinite(opts.limit)) {
      params.set('limit', String(Math.floor(opts.limit)));
    }
    if (opts?.date && board === 'daily') {
      params.set('date', opts.date);
    }

    const response = await fetch(`/api/game/cosmic-runner/leaderboard?${params.toString()}`, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: opts?.signal,
    });

    const data = await safeParseJson<{
      board?: CosmicRunnerBoard;
      periodKey?: string;
      entries?: CosmicRunnerLeaderboardEntry[];
      me?: CosmicRunnerLeaderboardMe | null;
      configured?: boolean;
      persistence?: 'redis' | 'memory';
      error?: string;
    }>(response);

    if (!response.ok) {
      return {
        ok: false,
        reason: 'http_error',
        status: response.status,
        error: data?.error,
      };
    }

    if (
      !data ||
      typeof data.board !== 'string' ||
      typeof data.periodKey !== 'string' ||
      !Array.isArray(data.entries) ||
      typeof data.configured !== 'boolean' ||
      (data.persistence !== 'redis' && data.persistence !== 'memory')
    ) {
      return {
        ok: false,
        reason: 'invalid_response',
        status: response.status,
      };
    }

    return {
      ok: true,
      board: data.board,
      periodKey: data.periodKey,
      entries: data.entries,
      me: data.me ?? null,
      configured: data.configured,
      persistence: data.persistence,
    };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
