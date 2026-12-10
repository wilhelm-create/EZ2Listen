import {
  EXPLORER_MIN_COUNTRY_MINUTES,
  computePassportLevel,
  sanitizeChallengerName,
  type PassportLevelId,
} from '@ez2listen/core';

export type LeaderboardBoard = 'weekly' | 'explorers' | 'streaks' | 'xp';

export const HEARTBEAT_COOLDOWN_MS = 50_000;
export const HEARTBEAT_DAILY_CAP_MINUTES = 960;
const ESTIMATED_MB_PER_ZERO_MB_MIN = 1.44;

export interface ListenerProfileRecord {
  listenerId: string;
  nickname: string;
  countryCode: string | null;
  totalMinutes: number;
  weeklyMinutes: number;
  weekKey: string;
  zeroMbMinutes: number;
  streakDays: number;
  lastActiveDay: string | null;
  dailyDateKey: string | null;
  dailyMinutes: number;
  lastHeartbeatMs: number;
  countryMinutes: Record<string, number>;
  qualifiedCountries: number;
  xp: number;
  level: number;
  levelId: PassportLevelId;
  updatedAtIso: string;
}

export interface LeaderboardEntry {
  rank: number;
  listenerId: string;
  nickname: string;
  countryCode: string | null;
  score: number;
  level: number;
  levelId: PassportLevelId;
  qualifiedCountries: number;
  streakDays: number;
  totalMinutes: number;
  isCurrentUser: boolean;
}

export interface HeartbeatInput {
  stationId: string;
  countryCode?: string | null;
  isZeroMbSoundscape?: boolean;
}

export interface HeartbeatResult {
  accepted: boolean;
  reason?: 'cooldown' | 'daily_cap' | 'not_enrolled';
  stats: ListenerProfileRecord | null;
}

export interface LeaderboardSnapshot {
  board: LeaderboardBoard;
  periodKey: string;
  totalParticipants: number;
  entries: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
}

export interface LeaderboardStore {
  getProfile(listenerId: string): Promise<ListenerProfileRecord | null>;
  upsertProfile(
    listenerId: string,
    input: { nickname: string; countryCode?: string | null },
    nowMs?: number,
  ): Promise<ListenerProfileRecord>;
  deleteProfile(listenerId: string): Promise<void>;
  recordHeartbeat(
    listenerId: string,
    input: HeartbeatInput,
    nowMs?: number,
  ): Promise<HeartbeatResult>;
  getLeaderboard(
    board: LeaderboardBoard,
    limit: number,
    currentListenerId: string | null,
    nowDate?: Date,
  ): Promise<LeaderboardSnapshot>;
}

export function getUtcDateKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousUtcDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0, 0));
  return getUtcDateKey(dt);
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function countQualifiedCountries(countryMinutes: Record<string, number>): number {
  let count = 0;
  for (const minutes of Object.values(countryMinutes)) {
    if (typeof minutes === 'number' && minutes >= EXPLORER_MIN_COUNTRY_MINUTES) {
      count += 1;
    }
  }
  return count;
}

function computeServerXp(record: {
  totalMinutes: number;
  qualifiedCountries: number;
  streakDays: number;
  zeroMbMinutes: number;
}): number {
  const estimatedMbSaved = Math.round(record.zeroMbMinutes * ESTIMATED_MB_PER_ZERO_MB_MIN);
  return (
    Math.max(0, record.totalMinutes) +
    Math.max(0, record.qualifiedCountries) * 25 +
    Math.max(0, record.streakDays) * 15 +
    Math.floor(Math.max(0, estimatedMbSaved) / 5)
  );
}

function applyHeartbeatToRecord(
  existing: ListenerProfileRecord,
  input: HeartbeatInput,
  nowMs: number,
): HeartbeatResult {
  if (existing.lastHeartbeatMs > 0 && nowMs - existing.lastHeartbeatMs < HEARTBEAT_COOLDOWN_MS) {
    return {
      accepted: false,
      reason: 'cooldown',
      stats: existing,
    };
  }

  const nowDate = new Date(nowMs);
  const todayKey = getUtcDateKey(nowDate);
  const currentWeekKey = getIsoWeekKey(nowDate);

  const dailyMinutes = existing.dailyDateKey === todayKey ? existing.dailyMinutes : 0;
  if (dailyMinutes >= HEARTBEAT_DAILY_CAP_MINUTES) {
    return {
      accepted: false,
      reason: 'daily_cap',
      stats: existing,
    };
  }

  const nextCountryMinutes: Record<string, number> = { ...existing.countryMinutes };
  const normalizedCountry =
    typeof input.countryCode === 'string' && /^[A-Za-z]{2}$/.test(input.countryCode.trim())
      ? input.countryCode.trim().toUpperCase()
      : null;
  if (normalizedCountry) {
    nextCountryMinutes[normalizedCountry] = (nextCountryMinutes[normalizedCountry] ?? 0) + 1;
  }

  let nextStreak = existing.streakDays;
  if (existing.lastActiveDay === todayKey) {
    nextStreak = Math.max(1, existing.streakDays);
  } else if (existing.lastActiveDay === getPreviousUtcDateKey(todayKey)) {
    nextStreak = Math.max(1, existing.streakDays) + 1;
  } else {
    nextStreak = 1;
  }

  const nextWeeklyMinutes =
    existing.weekKey === currentWeekKey ? existing.weeklyMinutes + 1 : 1;
  const nextTotalMinutes = existing.totalMinutes + 1;
  const nextZeroMbMinutes = existing.zeroMbMinutes + (input.isZeroMbSoundscape ? 1 : 0);
  const qualifiedCountries = countQualifiedCountries(nextCountryMinutes);
  const xp = computeServerXp({
    totalMinutes: nextTotalMinutes,
    qualifiedCountries,
    streakDays: nextStreak,
    zeroMbMinutes: nextZeroMbMinutes,
  });
  const levelInfo = computePassportLevel(xp);

  const updated: ListenerProfileRecord = {
    ...existing,
    totalMinutes: nextTotalMinutes,
    weeklyMinutes: nextWeeklyMinutes,
    weekKey: currentWeekKey,
    zeroMbMinutes: nextZeroMbMinutes,
    streakDays: nextStreak,
    lastActiveDay: todayKey,
    dailyDateKey: todayKey,
    dailyMinutes: dailyMinutes + 1,
    lastHeartbeatMs: nowMs,
    countryMinutes: nextCountryMinutes,
    qualifiedCountries,
    xp,
    level: levelInfo.level,
    levelId: levelInfo.id,
    updatedAtIso: nowDate.toISOString(),
  };

  return {
    accepted: true,
    stats: updated,
  };
}

function getScoreForBoard(
  record: ListenerProfileRecord,
  board: LeaderboardBoard,
  currentWeekKey: string,
): number {
  if (board === 'weekly') {
    return record.weekKey === currentWeekKey ? record.weeklyMinutes : 0;
  }
  if (board === 'explorers') {
    return record.qualifiedCountries;
  }
  if (board === 'streaks') {
    return record.streakDays;
  }
  return record.xp;
}

class MemoryLeaderboardStore implements LeaderboardStore {
  private profiles = new Map<string, ListenerProfileRecord>();

  clear(): void {
    this.profiles.clear();
  }

  async getProfile(listenerId: string): Promise<ListenerProfileRecord | null> {
    return this.profiles.get(listenerId) ?? null;
  }

  async upsertProfile(
    listenerId: string,
    input: { nickname: string; countryCode?: string | null },
    nowMs: number = Date.now(),
  ): Promise<ListenerProfileRecord> {
    const existing = this.profiles.get(listenerId);
    const nowDate = new Date(nowMs);
    const cleanName = sanitizeChallengerName(input.nickname);
    const normalizedCountry =
      typeof input.countryCode === 'string' && /^[A-Za-z]{2}$/.test(input.countryCode.trim())
        ? input.countryCode.trim().toUpperCase()
        : existing?.countryCode ?? null;

    if (existing) {
      const updated: ListenerProfileRecord = {
        ...existing,
        nickname: cleanName,
        countryCode: normalizedCountry,
        updatedAtIso: nowDate.toISOString(),
      };
      this.profiles.set(listenerId, updated);
      return updated;
    }

    const levelInfo = computePassportLevel(0);
    const created: ListenerProfileRecord = {
      listenerId,
      nickname: cleanName,
      countryCode: normalizedCountry,
      totalMinutes: 0,
      weeklyMinutes: 0,
      weekKey: getIsoWeekKey(nowDate),
      zeroMbMinutes: 0,
      streakDays: 0,
      lastActiveDay: null,
      dailyDateKey: null,
      dailyMinutes: 0,
      lastHeartbeatMs: 0,
      countryMinutes: {},
      qualifiedCountries: 0,
      xp: 0,
      level: levelInfo.level,
      levelId: levelInfo.id,
      updatedAtIso: nowDate.toISOString(),
    };
    this.profiles.set(listenerId, created);
    return created;
  }

  async deleteProfile(listenerId: string): Promise<void> {
    this.profiles.delete(listenerId);
  }

  async recordHeartbeat(
    listenerId: string,
    input: HeartbeatInput,
    nowMs: number = Date.now(),
  ): Promise<HeartbeatResult> {
    const existing = this.profiles.get(listenerId);
    if (!existing) {
      return { accepted: false, reason: 'not_enrolled', stats: null };
    }
    const result = applyHeartbeatToRecord(existing, input, nowMs);
    if (result.accepted && result.stats) {
      this.profiles.set(listenerId, result.stats);
    }
    return result;
  }

  async getLeaderboard(
    board: LeaderboardBoard,
    limit: number,
    currentListenerId: string | null,
    nowDate: Date = new Date(),
  ): Promise<LeaderboardSnapshot> {
    const periodKey = board === 'weekly' ? getIsoWeekKey(nowDate) : 'all-time';
    const currentWeekKey = getIsoWeekKey(nowDate);
    const all = Array.from(this.profiles.values());

    const sorted = all
      .map((record) => ({
        record,
        score: getScoreForBoard(record, board, currentWeekKey),
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.record.xp !== a.record.xp) return b.record.xp - a.record.xp;
        return a.record.nickname.localeCompare(b.record.nickname);
      });

    const capped = Math.min(100, Math.max(1, limit));
    let currentUser: LeaderboardEntry | null = null;
    const entries: LeaderboardEntry[] = [];

    sorted.forEach((item, index) => {
      const isCurrentUser = currentListenerId !== null && item.record.listenerId === currentListenerId;
      const entry: LeaderboardEntry = {
        rank: index + 1,
        listenerId: item.record.listenerId,
        nickname: item.record.nickname,
        countryCode: item.record.countryCode,
        score: item.score,
        level: item.record.level,
        levelId: item.record.levelId,
        qualifiedCountries: item.record.qualifiedCountries,
        streakDays: item.record.streakDays,
        totalMinutes: item.record.totalMinutes,
        isCurrentUser,
      };
      if (index < capped) {
        entries.push(entry);
      }
      if (isCurrentUser) {
        currentUser = entry;
      }
    });

    return {
      board,
      periodKey,
      totalParticipants: sorted.length,
      entries,
      currentUser,
    };
  }
}

class UpstashLeaderboardStore implements LeaderboardStore {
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

  private profileKey(listenerId: string): string {
    return `ez2l:passport:profile:${listenerId}`;
  }

  private boardKey(board: LeaderboardBoard, weekKey: string): string {
    if (board === 'weekly') return `ez2l:passport:lb:weekly:${weekKey}`;
    return `ez2l:passport:lb:${board}`;
  }

  async getProfile(listenerId: string): Promise<ListenerProfileRecord | null> {
    const [res] = await this.pipeline([['GET', this.profileKey(listenerId)]]);
    if (typeof res?.result !== 'string' || !res.result) return null;
    try {
      return JSON.parse(res.result) as ListenerProfileRecord;
    } catch {
      return null;
    }
  }

  private async saveProfileAndScores(record: ListenerProfileRecord): Promise<void> {
    const serialized = JSON.stringify(record);
    await this.pipeline([
      ['SET', this.profileKey(record.listenerId), serialized],
      ['ZADD', this.boardKey('weekly', record.weekKey), record.weeklyMinutes, record.listenerId],
      ['ZADD', this.boardKey('explorers', record.weekKey), record.qualifiedCountries, record.listenerId],
      ['ZADD', this.boardKey('streaks', record.weekKey), record.streakDays, record.listenerId],
      ['ZADD', this.boardKey('xp', record.weekKey), record.xp, record.listenerId],
    ]);
  }

  async upsertProfile(
    listenerId: string,
    input: { nickname: string; countryCode?: string | null },
    nowMs: number = Date.now(),
  ): Promise<ListenerProfileRecord> {
    const existing = await this.getProfile(listenerId);
    const nowDate = new Date(nowMs);
    const cleanName = sanitizeChallengerName(input.nickname);
    const normalizedCountry =
      typeof input.countryCode === 'string' && /^[A-Za-z]{2}$/.test(input.countryCode.trim())
        ? input.countryCode.trim().toUpperCase()
        : existing?.countryCode ?? null;

    if (existing) {
      const updated: ListenerProfileRecord = {
        ...existing,
        nickname: cleanName,
        countryCode: normalizedCountry,
        updatedAtIso: nowDate.toISOString(),
      };
      await this.saveProfileAndScores(updated);
      return updated;
    }

    const levelInfo = computePassportLevel(0);
    const created: ListenerProfileRecord = {
      listenerId,
      nickname: cleanName,
      countryCode: normalizedCountry,
      totalMinutes: 0,
      weeklyMinutes: 0,
      weekKey: getIsoWeekKey(nowDate),
      zeroMbMinutes: 0,
      streakDays: 0,
      lastActiveDay: null,
      dailyDateKey: null,
      dailyMinutes: 0,
      lastHeartbeatMs: 0,
      countryMinutes: {},
      qualifiedCountries: 0,
      xp: 0,
      level: levelInfo.level,
      levelId: levelInfo.id,
      updatedAtIso: nowDate.toISOString(),
    };
    await this.saveProfileAndScores(created);
    return created;
  }

  async deleteProfile(listenerId: string): Promise<void> {
    const weekKey = getIsoWeekKey(new Date());
    await this.pipeline([
      ['DEL', this.profileKey(listenerId)],
      ['ZREM', this.boardKey('weekly', weekKey), listenerId],
      ['ZREM', this.boardKey('explorers', weekKey), listenerId],
      ['ZREM', this.boardKey('streaks', weekKey), listenerId],
      ['ZREM', this.boardKey('xp', weekKey), listenerId],
    ]);
  }

  async recordHeartbeat(
    listenerId: string,
    input: HeartbeatInput,
    nowMs: number = Date.now(),
  ): Promise<HeartbeatResult> {
    const existing = await this.getProfile(listenerId);
    if (!existing) {
      return { accepted: false, reason: 'not_enrolled', stats: null };
    }
    const result = applyHeartbeatToRecord(existing, input, nowMs);
    if (result.accepted && result.stats) {
      await this.saveProfileAndScores(result.stats);
    }
    return result;
  }

  async getLeaderboard(
    board: LeaderboardBoard,
    limit: number,
    currentListenerId: string | null,
    nowDate: Date = new Date(),
  ): Promise<LeaderboardSnapshot> {
    const currentWeekKey = getIsoWeekKey(nowDate);
    const periodKey = board === 'weekly' ? currentWeekKey : 'all-time';
    const key = this.boardKey(board, currentWeekKey);
    const capped = Math.min(100, Math.max(1, limit));

    const commands: unknown[][] = [
      ['ZCARD', key],
      ['ZREVRANGE', key, 0, capped - 1, 'WITHSCORES'],
    ];
    if (currentListenerId) {
      commands.push(['ZREVRANK', key, currentListenerId]);
      commands.push(['ZSCORE', key, currentListenerId]);
    }

    const responses = await this.pipeline(commands);
    const totalParticipants = Number(responses[0]?.result ?? 0) || 0;
    const rawList = Array.isArray(responses[1]?.result) ? (responses[1].result as string[]) : [];

    const idScorePairs: Array<{ listenerId: string; score: number }> = [];
    for (let i = 0; i < rawList.length; i += 2) {
      const listenerId = rawList[i];
      const score = Number(rawList[i + 1] ?? 0) || 0;
      if (listenerId) {
        idScorePairs.push({ listenerId, score });
      }
    }

    const profileIds = idScorePairs.map((item) => item.listenerId);
    if (currentListenerId && !profileIds.includes(currentListenerId)) {
      profileIds.push(currentListenerId);
    }

    const profileMap = new Map<string, ListenerProfileRecord>();
    if (profileIds.length > 0) {
      const profileResponses = await this.pipeline(
        profileIds.map((id) => ['GET', this.profileKey(id)]),
      );
      profileIds.forEach((id, idx) => {
        const raw = profileResponses[idx]?.result;
        if (typeof raw === 'string' && raw) {
          try {
            profileMap.set(id, JSON.parse(raw) as ListenerProfileRecord);
          } catch {
            // Skip malformed entry
          }
        }
      });
    }

    const entries: LeaderboardEntry[] = idScorePairs.map((pair, idx) => {
      const profile = profileMap.get(pair.listenerId);
      return {
        rank: idx + 1,
        listenerId: pair.listenerId,
        nickname: profile?.nickname ?? 'Listener',
        countryCode: profile?.countryCode ?? null,
        score: pair.score,
        level: profile?.level ?? 1,
        levelId: profile?.levelId ?? 'listener',
        qualifiedCountries: profile?.qualifiedCountries ?? 0,
        streakDays: profile?.streakDays ?? 0,
        totalMinutes: profile?.totalMinutes ?? 0,
        isCurrentUser: currentListenerId !== null && pair.listenerId === currentListenerId,
      };
    });

    let currentUser: LeaderboardEntry | null =
      entries.find((entry) => entry.isCurrentUser) ?? null;

    if (!currentUser && currentListenerId) {
      const rankRaw = responses[2]?.result;
      const scoreRaw = responses[3]?.result;
      const profile = profileMap.get(currentListenerId);
      if (profile && rankRaw !== null && rankRaw !== undefined) {
        currentUser = {
          rank: Number(rankRaw) + 1,
          listenerId: currentListenerId,
          nickname: profile.nickname,
          countryCode: profile.countryCode,
          score: Number(scoreRaw ?? 0) || 0,
          level: profile.level,
          levelId: profile.levelId,
          qualifiedCountries: profile.qualifiedCountries,
          streakDays: profile.streakDays,
          totalMinutes: profile.totalMinutes,
          isCurrentUser: true,
        };
      }
    }

    return {
      board,
      periodKey,
      totalParticipants,
      entries,
      currentUser,
    };
  }
}

function getMemoryStoreSingleton(): MemoryLeaderboardStore {
  const g = globalThis as typeof globalThis & { __ez2lMemoryLeaderboardStore?: MemoryLeaderboardStore };
  if (!g.__ez2lMemoryLeaderboardStore) {
    g.__ez2lMemoryLeaderboardStore = new MemoryLeaderboardStore();
  }
  return g.__ez2lMemoryLeaderboardStore;
}

export function resetMemoryLeaderboardStoreForTests(): void {
  getMemoryStoreSingleton().clear();
}

export function getLeaderboardStore(): {
  store: LeaderboardStore;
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
      store: new UpstashLeaderboardStore(url, token),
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
