import { makeFallbackDisplayName } from './cosmic-runner-run-token';

export const COSMIC_RUNNER_BOARDS = ['daily', 'weekly', 'alltime'] as const;
export type CosmicRunnerBoard = (typeof COSMIC_RUNNER_BOARDS)[number];

export const COSMIC_DAILY_TTL_SECONDS = 8 * 24 * 60 * 60;
export const COSMIC_WEEKLY_TTL_SECONDS = 5 * 7 * 24 * 60 * 60;
export const COSMIC_RUN_REPLAY_TTL_SECONDS = 4 * 60 * 60;
export const COSMIC_RATE_LIMIT_MAX_PER_HOUR = 30;
export const COSMIC_RATE_LIMIT_WINDOW_SECONDS = 60 * 60;

export interface CosmicRunnerScoreEntryMetadata {
  displayName: string;
  score: number;
  distance: number;
  maxCombo: number;
  bossesDefeated: number;
  perfectShots: number;
  shipId: string;
  pilotId: string;
  achievedAt: number;
}

export interface CosmicRunnerBoardPlacement {
  rank: number;
  best: number;
  improved: boolean;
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

export interface CosmicRunnerLeaderboardSnapshot {
  board: CosmicRunnerBoard;
  periodKey: string;
  entries: CosmicRunnerLeaderboardEntry[];
  me: CosmicRunnerLeaderboardMe | null;
}

export interface CosmicRunnerLeaderboardStore {
  claimRunId(runId: string, ttlSeconds: number, nowMs?: number): Promise<boolean>;
  consumeRateLimit(
    listenerId: string,
    limit: number,
    windowSeconds: number,
    nowMs?: number,
  ): Promise<{ allowed: boolean; count: number }>;
  submitBoardScore(
    board: CosmicRunnerBoard,
    periodKey: string,
    listenerId: string,
    metadata: CosmicRunnerScoreEntryMetadata,
    ttlSeconds: number | null,
  ): Promise<CosmicRunnerBoardPlacement>;
  getLeaderboard(
    board: CosmicRunnerBoard,
    periodKey: string,
    limit: number,
    currentListenerId: string | null,
  ): Promise<CosmicRunnerLeaderboardSnapshot>;
}

interface MemoryStoredScore extends CosmicRunnerScoreEntryMetadata {
  listenerId: string;
}

interface MemoryRateLimitBucket {
  count: number;
  expiresAtMs: number;
}

interface MemoryStoreState {
  boards: Map<string, Map<string, MemoryStoredScore>>;
  usedRunIds: Map<string, number>;
  rateLimits: Map<string, MemoryRateLimitBucket>;
}

function getMemoryStoreState(): MemoryStoreState {
  const g = globalThis as typeof globalThis & {
    __ez2lCosmicRunnerMemoryStoreState?: MemoryStoreState;
  };
  if (!g.__ez2lCosmicRunnerMemoryStoreState) {
    g.__ez2lCosmicRunnerMemoryStoreState = {
      boards: new Map<string, Map<string, MemoryStoredScore>>(),
      usedRunIds: new Map<string, number>(),
      rateLimits: new Map<string, MemoryRateLimitBucket>(),
    };
  }
  return g.__ez2lCosmicRunnerMemoryStoreState;
}

function sortMemoryEntries(entries: Iterable<MemoryStoredScore>): MemoryStoredScore[] {
  return Array.from(entries).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.achievedAt !== b.achievedAt) return a.achievedAt - b.achievedAt;
    return a.listenerId.localeCompare(b.listenerId);
  });
}

function toPublicEntry(
  stored: CosmicRunnerScoreEntryMetadata,
  rank: number,
  isMe: boolean,
): CosmicRunnerLeaderboardEntry {
  return {
    rank,
    displayName: stored.displayName,
    score: stored.score,
    distance: stored.distance,
    maxCombo: stored.maxCombo,
    bossesDefeated: stored.bossesDefeated,
    perfectShots: stored.perfectShots,
    shipId: stored.shipId,
    pilotId: stored.pilotId,
    isMe,
  };
}

class MemoryCosmicRunnerLeaderboardStore implements CosmicRunnerLeaderboardStore {
  private readonly state = getMemoryStoreState();

  clear(): void {
    this.state.boards.clear();
    this.state.usedRunIds.clear();
    this.state.rateLimits.clear();
  }

  private boardMapKey(board: CosmicRunnerBoard, periodKey: string): string {
    return `${board}:${periodKey}`;
  }

  async claimRunId(
    runId: string,
    ttlSeconds: number,
    nowMs: number = Date.now(),
  ): Promise<boolean> {
    const existingExpiry = this.state.usedRunIds.get(runId);
    if (existingExpiry !== undefined && existingExpiry > nowMs) {
      return false;
    }
    this.state.usedRunIds.set(runId, nowMs + ttlSeconds * 1000);
    return true;
  }

  async consumeRateLimit(
    listenerId: string,
    limit: number,
    windowSeconds: number,
    nowMs: number = Date.now(),
  ): Promise<{ allowed: boolean; count: number }> {
    const existing = this.state.rateLimits.get(listenerId);
    if (!existing || existing.expiresAtMs <= nowMs) {
      const next: MemoryRateLimitBucket = {
        count: 1,
        expiresAtMs: nowMs + windowSeconds * 1000,
      };
      this.state.rateLimits.set(listenerId, next);
      return { allowed: 1 <= limit, count: 1 };
    }

    existing.count += 1;
    return { allowed: existing.count <= limit, count: existing.count };
  }

  async submitBoardScore(
    board: CosmicRunnerBoard,
    periodKey: string,
    listenerId: string,
    metadata: CosmicRunnerScoreEntryMetadata,
    _ttlSeconds: number | null,
  ): Promise<CosmicRunnerBoardPlacement> {
    const key = this.boardMapKey(board, periodKey);
    let boardEntries = this.state.boards.get(key);
    if (!boardEntries) {
      boardEntries = new Map<string, MemoryStoredScore>();
      this.state.boards.set(key, boardEntries);
    }

    const existing = boardEntries.get(listenerId);
    let improved = false;
    if (!existing || metadata.score > existing.score) {
      boardEntries.set(listenerId, { ...metadata, listenerId });
      improved = true;
    }

    const sorted = sortMemoryEntries(boardEntries.values());
    const idx = sorted.findIndex((item) => item.listenerId === listenerId);
    const current = idx >= 0 ? sorted[idx] : undefined;

    return {
      rank: idx >= 0 ? idx + 1 : 1,
      best: current?.score ?? metadata.score,
      improved,
    };
  }

  async getLeaderboard(
    board: CosmicRunnerBoard,
    periodKey: string,
    limit: number,
    currentListenerId: string | null,
  ): Promise<CosmicRunnerLeaderboardSnapshot> {
    const key = this.boardMapKey(board, periodKey);
    const boardEntries = this.state.boards.get(key);
    const sorted = boardEntries ? sortMemoryEntries(boardEntries.values()) : [];
    const cappedLimit = Math.min(50, Math.max(1, Math.floor(limit)));

    const entries: CosmicRunnerLeaderboardEntry[] = [];
    let me: CosmicRunnerLeaderboardMe | null = null;

    sorted.forEach((item, index) => {
      const rank = index + 1;
      const isMe = currentListenerId !== null && item.listenerId === currentListenerId;
      if (index < cappedLimit) {
        entries.push(toPublicEntry(item, rank, isMe));
      }
      if (isMe) {
        me = { rank, score: item.score };
      }
    });

    return {
      board,
      periodKey,
      entries,
      me,
    };
  }
}

class UpstashCosmicRunnerLeaderboardStore implements CosmicRunnerLeaderboardStore {
  private readonly url: string;
  private readonly token: string;

  constructor(url: string, token: string) {
    this.url = url.replace(/\/+$/, '');
    this.token = token;
  }

  private async pipeline(commands: unknown[][]): Promise<Array<{ result: unknown }>> {
    const response = await fetch(`${this.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Upstash pipeline failed with status ${response.status}`);
    }
    return (await response.json()) as Array<{ result: unknown }>;
  }

  private zsetKey(board: CosmicRunnerBoard, periodKey: string): string {
    if (board === 'alltime') return 'ez2l:game:cosmic-runner:lb:alltime';
    return `ez2l:game:cosmic-runner:lb:${board}:${periodKey}`;
  }

  private metaHashKey(board: CosmicRunnerBoard, periodKey: string): string {
    if (board === 'alltime') return 'ez2l:game:cosmic-runner:meta:alltime';
    return `ez2l:game:cosmic-runner:meta:${board}:${periodKey}`;
  }

  private runClaimKey(runId: string): string {
    return `ez2l:game:cosmic-runner:run:${runId}`;
  }

  private rateLimitKey(listenerId: string): string {
    return `ez2l:game:cosmic-runner:rl:${listenerId}`;
  }

  async claimRunId(runId: string, ttlSeconds: number): Promise<boolean> {
    const [res] = await this.pipeline([
      ['SET', this.runClaimKey(runId), '1', 'EX', ttlSeconds, 'NX'],
    ]);
    return res?.result === 'OK';
  }

  async consumeRateLimit(
    listenerId: string,
    limit: number,
    windowSeconds: number,
  ): Promise<{ allowed: boolean; count: number }> {
    const key = this.rateLimitKey(listenerId);
    const [incrRes, ttlRes] = await this.pipeline([
      ['INCR', key],
      ['TTL', key],
    ]);
    const count = Number(incrRes?.result ?? 0) || 0;
    const ttl = Number(ttlRes?.result ?? -1);
    if (count === 1 || ttl < 0) {
      await this.pipeline([['EXPIRE', key, windowSeconds]]);
    }
    return { allowed: count <= limit, count };
  }

  async submitBoardScore(
    board: CosmicRunnerBoard,
    periodKey: string,
    listenerId: string,
    metadata: CosmicRunnerScoreEntryMetadata,
    ttlSeconds: number | null,
  ): Promise<CosmicRunnerBoardPlacement> {
    const zKey = this.zsetKey(board, periodKey);
    const mKey = this.metaHashKey(board, periodKey);

    const [zaddRes] = await this.pipeline([
      ['ZADD', zKey, 'GT', 'CH', metadata.score, listenerId],
    ]);
    const improved = Number(zaddRes?.result ?? 0) > 0;

    const postCmds: unknown[][] = [];
    if (improved) {
      postCmds.push(['HSET', mKey, listenerId, JSON.stringify(metadata)]);
    }
    if (ttlSeconds !== null) {
      postCmds.push(['EXPIRE', zKey, ttlSeconds]);
      postCmds.push(['EXPIRE', mKey, ttlSeconds]);
    }
    postCmds.push(['ZREVRANK', zKey, listenerId]);
    postCmds.push(['ZSCORE', zKey, listenerId]);

    const postRes = await this.pipeline(postCmds);
    const rankRaw = postRes[postRes.length - 2]?.result;
    const scoreRaw = postRes[postRes.length - 1]?.result;

    return {
      rank: rankRaw !== null && rankRaw !== undefined ? Number(rankRaw) + 1 : 1,
      best: Number(scoreRaw ?? metadata.score) || metadata.score,
      improved,
    };
  }

  async getLeaderboard(
    board: CosmicRunnerBoard,
    periodKey: string,
    limit: number,
    currentListenerId: string | null,
  ): Promise<CosmicRunnerLeaderboardSnapshot> {
    const zKey = this.zsetKey(board, periodKey);
    const mKey = this.metaHashKey(board, periodKey);
    const cappedLimit = Math.min(50, Math.max(1, Math.floor(limit)));

    const commands: unknown[][] = [
      ['ZREVRANGE', zKey, 0, cappedLimit - 1, 'WITHSCORES'],
    ];
    if (currentListenerId) {
      commands.push(['ZREVRANK', zKey, currentListenerId]);
      commands.push(['ZSCORE', zKey, currentListenerId]);
    }

    const responses = await this.pipeline(commands);
    const rawList = Array.isArray(responses[0]?.result) ? (responses[0].result as string[]) : [];

    const idScorePairs: Array<{ listenerId: string; score: number }> = [];
    for (let i = 0; i < rawList.length; i += 2) {
      const listenerId = rawList[i];
      const score = Number(rawList[i + 1] ?? 0) || 0;
      if (listenerId) {
        idScorePairs.push({ listenerId, score });
      }
    }

    const metaMap = new Map<string, CosmicRunnerScoreEntryMetadata>();
    if (idScorePairs.length > 0) {
      const [hmgetRes] = await this.pipeline([
        ['HMGET', mKey, ...idScorePairs.map((pair) => pair.listenerId)],
      ]);
      const rawMetaList = Array.isArray(hmgetRes?.result)
        ? (hmgetRes.result as Array<string | null>)
        : [];
      idScorePairs.forEach((pair, idx) => {
        const raw = rawMetaList[idx];
        if (typeof raw === 'string' && raw) {
          try {
            metaMap.set(pair.listenerId, JSON.parse(raw) as CosmicRunnerScoreEntryMetadata);
          } catch {
            // Skip malformed hash entry and use fallback fields below
          }
        }
      });
    }

    const entries: CosmicRunnerLeaderboardEntry[] = idScorePairs.map((pair, idx) => {
      const meta = metaMap.get(pair.listenerId);
      const isMe = currentListenerId !== null && pair.listenerId === currentListenerId;
      return {
        rank: idx + 1,
        displayName: meta?.displayName ?? makeFallbackDisplayName(pair.listenerId),
        score: pair.score,
        distance: meta?.distance ?? 0,
        maxCombo: meta?.maxCombo ?? 0,
        bossesDefeated: meta?.bossesDefeated ?? 0,
        perfectShots: meta?.perfectShots ?? 0,
        shipId: meta?.shipId ?? 'unknown',
        pilotId: meta?.pilotId ?? 'unknown',
        isMe,
      };
    });

    const inEntriesMe = entries.find((entry) => entry.isMe);
    let me: CosmicRunnerLeaderboardMe | null = inEntriesMe
      ? { rank: inEntriesMe.rank, score: inEntriesMe.score }
      : null;

    if (!me && currentListenerId) {
      const rankRaw = responses[1]?.result;
      const scoreRaw = responses[2]?.result;
      if (rankRaw !== null && rankRaw !== undefined && scoreRaw !== null && scoreRaw !== undefined) {
        me = {
          rank: Number(rankRaw) + 1,
          score: Number(scoreRaw) || 0,
        };
      }
    }

    return {
      board,
      periodKey,
      entries,
      me,
    };
  }
}

function getMemoryStoreSingleton(): MemoryCosmicRunnerLeaderboardStore {
  const g = globalThis as typeof globalThis & {
    __ez2lCosmicRunnerMemoryStore?: MemoryCosmicRunnerLeaderboardStore;
  };
  if (!g.__ez2lCosmicRunnerMemoryStore) {
    g.__ez2lCosmicRunnerMemoryStore = new MemoryCosmicRunnerLeaderboardStore();
  }
  return g.__ez2lCosmicRunnerMemoryStore;
}

export function resetMemoryCosmicRunnerStoreForTests(): void {
  getMemoryStoreSingleton().clear();
}

export function getCosmicRunnerLeaderboardStore(): {
  store: CosmicRunnerLeaderboardStore;
  persistence: 'redis' | 'memory';
  configured: boolean;
} {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ''
  ).trim();

  if (url && token) {
    return {
      store: new UpstashCosmicRunnerLeaderboardStore(url, token),
      persistence: 'redis',
      configured: true,
    };
  }

  return {
    store: getMemoryStoreSingleton(),
    persistence: 'memory',
    configured: false,
  };
}
