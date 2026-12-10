import {
  MAX_DAILY_BROKEN_REPORTS_PER_USER,
  VALID_BROKEN_REPORT_REASONS,
  isStationPermanentlyHidden,
  type BrokenReportReason,
  type StationFeedbackSummary,
  type StationVote,
} from '@ez2listen/core';
import { getUtcDateKey } from './leaderboard-store';

export interface ReportBrokenOptions {
  broken: boolean;
  reason?: BrokenReportReason | null;
  voteActorId?: string | null;
  nowDate?: Date;
}

export interface ReportBrokenResult {
  accepted: boolean;
  reason?: 'daily_cap';
  summary: StationFeedbackSummary;
  changed: boolean;
}

export interface SetVoteResult {
  summary: StationFeedbackSummary;
  changed: boolean;
}

export interface StationFeedbackStore {
  getFeedbackBatch(
    stationIds: readonly string[],
    voteActorId: string | null,
    brokenActorId: string | null,
  ): Promise<Record<string, StationFeedbackSummary>>;
  getPermanentlyHiddenStationIds(): Promise<Set<string>>;
  setVote(
    stationId: string,
    voteActorId: string,
    vote: StationVote,
    reason?: BrokenReportReason | null,
  ): Promise<SetVoteResult>;
  reportBroken(
    stationId: string,
    brokenActorId: string,
    options: ReportBrokenOptions,
  ): Promise<ReportBrokenResult>;
  listHiddenStations(): Promise<string[]>;
  restoreHiddenStation(stationId: string): Promise<void>;
}

const VALID_REASON_SET = new Set<string>(VALID_BROKEN_REPORT_REASONS);

function normalizeReason(reason: unknown): BrokenReportReason | null {
  if (typeof reason !== 'string') return null;
  return VALID_REASON_SET.has(reason) ? (reason as BrokenReportReason) : null;
}

function summarizeReasons(
  reasonValues: Iterable<string>,
): {
  topReason?: BrokenReportReason;
  reasonCounts?: Partial<Record<BrokenReportReason, number>>;
} {
  const counts: Partial<Record<BrokenReportReason, number>> = {};
  for (const raw of reasonValues) {
    const valid = normalizeReason(raw);
    if (!valid) continue;
    counts[valid] = (counts[valid] ?? 0) + 1;
  }

  let topReason: BrokenReportReason | undefined;
  let topCount = 0;
  for (const reason of VALID_BROKEN_REPORT_REASONS) {
    const count = counts[reason] ?? 0;
    if (count > topCount) {
      topCount = count;
      topReason = reason;
    }
  }

  return topCount > 0 ? { topReason, reasonCounts: counts } : {};
}

interface MemoryStationRecord {
  likes: Set<string>;
  dislikes: Set<string>;
  broken: Set<string>;
  reasons: Map<string, BrokenReportReason>;
}

interface MemoryFeedbackState {
  stations: Map<string, MemoryStationRecord>;
  hidden: Set<string>;
  dailyBroken: Map<string, number>;
}

function getMemoryFeedbackState(): MemoryFeedbackState {
  const g = globalThis as typeof globalThis & {
    __ez2lStationFeedbackMemoryStore?: MemoryFeedbackState;
  };
  if (!g.__ez2lStationFeedbackMemoryStore) {
    g.__ez2lStationFeedbackMemoryStore = {
      stations: new Map<string, MemoryStationRecord>(),
      hidden: new Set<string>(),
      dailyBroken: new Map<string, number>(),
    };
  }
  return g.__ez2lStationFeedbackMemoryStore;
}

export function resetMemoryStationFeedbackStoreForTests(): void {
  const state = getMemoryFeedbackState();
  state.stations.clear();
  state.hidden.clear();
  state.dailyBroken.clear();
}

class MemoryStationFeedbackStore implements StationFeedbackStore {
  private getOrCreateStation(stationId: string): MemoryStationRecord {
    const state = getMemoryFeedbackState();
    let rec = state.stations.get(stationId);
    if (!rec) {
      rec = {
        likes: new Set<string>(),
        dislikes: new Set<string>(),
        broken: new Set<string>(),
        reasons: new Map<string, BrokenReportReason>(),
      };
      state.stations.set(stationId, rec);
    }
    return rec;
  }

  private buildSummary(
    stationId: string,
    voteActorId: string | null,
    brokenActorId: string | null,
  ): StationFeedbackSummary {
    const state = getMemoryFeedbackState();
    const rec = state.stations.get(stationId);
    const likes = rec?.likes.size ?? 0;
    const dislikes = rec?.dislikes.size ?? 0;
    const brokenReports = rec?.broken.size ?? 0;
    const permanentlyHidden = state.hidden.has(stationId) || isStationPermanentlyHidden(brokenReports);

    const userVote: StationVote | null =
      voteActorId && rec
        ? rec.likes.has(voteActorId)
          ? 'like'
          : rec.dislikes.has(voteActorId)
            ? 'dislike'
            : null
        : null;
    const userReportedBroken = Boolean(brokenActorId && rec?.broken.has(brokenActorId));
    const userReason =
      (brokenActorId ? rec?.reasons.get(brokenActorId) : undefined) ??
      (voteActorId ? rec?.reasons.get(voteActorId) : undefined) ??
      null;

    const { topReason, reasonCounts } = rec
      ? summarizeReasons(rec.reasons.values())
      : {};

    return {
      stationId,
      likes,
      dislikes,
      brokenReports,
      permanentlyHidden,
      ...(topReason ? { topReason } : {}),
      ...(reasonCounts ? { reasonCounts } : {}),
      userVote,
      userReportedBroken,
      userReason,
    };
  }

  async getFeedbackBatch(
    stationIds: readonly string[],
    voteActorId: string | null,
    brokenActorId: string | null,
  ): Promise<Record<string, StationFeedbackSummary>> {
    const result: Record<string, StationFeedbackSummary> = {};
    for (const id of stationIds) {
      if (!id) continue;
      result[id] = this.buildSummary(id, voteActorId, brokenActorId);
    }
    return result;
  }

  async getPermanentlyHiddenStationIds(): Promise<Set<string>> {
    const state = getMemoryFeedbackState();
    return new Set<string>(state.hidden);
  }

  async setVote(
    stationId: string,
    voteActorId: string,
    vote: StationVote,
    reason?: BrokenReportReason | null,
  ): Promise<SetVoteResult> {
    const rec = this.getOrCreateStation(stationId);
    const wasLiked = rec.likes.has(voteActorId);
    const wasDisliked = rec.dislikes.has(voteActorId);
    const normalizedReason = normalizeReason(reason);

    let changed = true;
    if (vote === 'like') {
      if (wasLiked) {
        rec.likes.delete(voteActorId);
      } else {
        rec.likes.add(voteActorId);
        rec.dislikes.delete(voteActorId);
        rec.reasons.delete(voteActorId);
      }
    } else {
      if (wasDisliked && !normalizedReason) {
        rec.dislikes.delete(voteActorId);
        rec.reasons.delete(voteActorId);
      } else {
        if (wasDisliked && normalizedReason && rec.reasons.get(voteActorId) === normalizedReason) {
          changed = false;
        }
        rec.dislikes.add(voteActorId);
        rec.likes.delete(voteActorId);
        if (normalizedReason) {
          rec.reasons.set(voteActorId, normalizedReason);
        }
      }
    }

    return {
      summary: this.buildSummary(stationId, voteActorId, null),
      changed,
    };
  }

  async reportBroken(
    stationId: string,
    brokenActorId: string,
    options: ReportBrokenOptions,
  ): Promise<ReportBrokenResult> {
    const state = getMemoryFeedbackState();
    const rec = this.getOrCreateStation(stationId);
    const normalizedReason = normalizeReason(options.reason);
    const nowDate = options.nowDate ?? new Date();
    const dateKey = getUtcDateKey(nowDate);
    const dailyKey = `${brokenActorId}:${dateKey}`;

    if (options.broken) {
      const alreadyReported = rec.broken.has(brokenActorId);
      if (!alreadyReported) {
        const currentCount = state.dailyBroken.get(dailyKey) ?? 0;
        if (currentCount >= MAX_DAILY_BROKEN_REPORTS_PER_USER) {
          return {
            accepted: false,
            reason: 'daily_cap',
            summary: this.buildSummary(stationId, options.voteActorId ?? null, brokenActorId),
            changed: false,
          };
        }
        rec.broken.add(brokenActorId);
        state.dailyBroken.set(dailyKey, currentCount + 1);
      }
      if (normalizedReason) {
        rec.reasons.set(brokenActorId, normalizedReason);
      }
      if (isStationPermanentlyHidden(rec.broken.size)) {
        state.hidden.add(stationId);
      }
      return {
        accepted: true,
        summary: this.buildSummary(stationId, options.voteActorId ?? null, brokenActorId),
        changed: !alreadyReported || Boolean(normalizedReason),
      };
    }

    const existed = rec.broken.delete(brokenActorId);
    rec.reasons.delete(brokenActorId);
    if (!isStationPermanentlyHidden(rec.broken.size)) {
      state.hidden.delete(stationId);
    }
    return {
      accepted: true,
      summary: this.buildSummary(stationId, options.voteActorId ?? null, brokenActorId),
      changed: existed,
    };
  }

  async listHiddenStations(): Promise<string[]> {
    return Array.from(getMemoryFeedbackState().hidden).sort();
  }

  async restoreHiddenStation(stationId: string): Promise<void> {
    const state = getMemoryFeedbackState();
    state.hidden.delete(stationId);
    const rec = state.stations.get(stationId);
    if (rec) {
      rec.broken.clear();
    }
  }
}

class UpstashStationFeedbackStore implements StationFeedbackStore {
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

  private likesKey(stationId: string): string {
    return `ez2l:fb:likes:${stationId}`;
  }

  private dislikesKey(stationId: string): string {
    return `ez2l:fb:dislikes:${stationId}`;
  }

  private brokenKey(stationId: string): string {
    return `ez2l:fb:broken:${stationId}`;
  }

  private reasonsKey(stationId: string): string {
    return `ez2l:fb:broken_reason:${stationId}`;
  }

  private hiddenSetKey(): string {
    return 'ez2l:fb:hidden';
  }

  private dailyBrokenKey(actorId: string, dateKey: string): string {
    return `ez2l:fb:daily_broken:${actorId}:${dateKey}`;
  }

  async getFeedbackBatch(
    stationIds: readonly string[],
    voteActorId: string | null,
    brokenActorId: string | null,
  ): Promise<Record<string, StationFeedbackSummary>> {
    const ids = stationIds.filter(Boolean);
    if (ids.length === 0) return {};

    const commands: unknown[][] = [];
    const stride = 5 + (voteActorId ? 3 : 0) + (brokenActorId ? 2 : 0);

    for (const id of ids) {
      commands.push(['SCARD', this.likesKey(id)]);
      commands.push(['SCARD', this.dislikesKey(id)]);
      commands.push(['SCARD', this.brokenKey(id)]);
      commands.push(['SISMEMBER', this.hiddenSetKey(), id]);
      commands.push(['HVALS', this.reasonsKey(id)]);
      if (voteActorId) {
        commands.push(['SISMEMBER', this.likesKey(id), voteActorId]);
        commands.push(['SISMEMBER', this.dislikesKey(id), voteActorId]);
        commands.push(['HGET', this.reasonsKey(id), voteActorId]);
      }
      if (brokenActorId) {
        commands.push(['SISMEMBER', this.brokenKey(id), brokenActorId]);
        commands.push(['HGET', this.reasonsKey(id), brokenActorId]);
      }
    }

    const results = await this.pipeline(commands);
    const out: Record<string, StationFeedbackSummary> = {};

    for (let i = 0; i < ids.length; i += 1) {
      const id = ids[i];
      const base = i * stride;
      const likes = Number(results[base]?.result ?? 0) || 0;
      const dislikes = Number(results[base + 1]?.result ?? 0) || 0;
      const brokenReports = Number(results[base + 2]?.result ?? 0) || 0;
      const hiddenMember = Number(results[base + 3]?.result ?? 0) === 1;
      const rawReasons = Array.isArray(results[base + 4]?.result)
        ? (results[base + 4].result as string[])
        : [];
      const { topReason, reasonCounts } = summarizeReasons(rawReasons);

      let offset = base + 5;
      let userVote: StationVote | null = null;
      let userReason: BrokenReportReason | null = null;
      if (voteActorId) {
        const liked = Number(results[offset]?.result ?? 0) === 1;
        const disliked = Number(results[offset + 1]?.result ?? 0) === 1;
        userVote = liked ? 'like' : disliked ? 'dislike' : null;
        userReason = normalizeReason(results[offset + 2]?.result);
        offset += 3;
      }

      let userReportedBroken = false;
      if (brokenActorId) {
        userReportedBroken = Number(results[offset]?.result ?? 0) === 1;
        const brokenReason = normalizeReason(results[offset + 1]?.result);
        if (brokenReason) userReason = brokenReason;
      }

      out[id] = {
        stationId: id,
        likes,
        dislikes,
        brokenReports,
        permanentlyHidden: hiddenMember || isStationPermanentlyHidden(brokenReports),
        ...(topReason ? { topReason } : {}),
        ...(reasonCounts ? { reasonCounts } : {}),
        userVote,
        userReportedBroken,
        userReason,
      };
    }

    return out;
  }

  async getPermanentlyHiddenStationIds(): Promise<Set<string>> {
    const [res] = await this.pipeline([['SMEMBERS', this.hiddenSetKey()]]);
    const list = Array.isArray(res?.result) ? (res.result as string[]) : [];
    return new Set<string>(list.filter((id) => typeof id === 'string' && id.length > 0));
  }

  async setVote(
    stationId: string,
    voteActorId: string,
    vote: StationVote,
    reason?: BrokenReportReason | null,
  ): Promise<SetVoteResult> {
    const [likedRes, dislikedRes] = await this.pipeline([
      ['SISMEMBER', this.likesKey(stationId), voteActorId],
      ['SISMEMBER', this.dislikesKey(stationId), voteActorId],
    ]);
    const wasLiked = Number(likedRes?.result ?? 0) === 1;
    const wasDisliked = Number(dislikedRes?.result ?? 0) === 1;
    const normalizedReason = normalizeReason(reason);

    const cmds: unknown[][] = [];
    let changed = true;
    if (vote === 'like') {
      if (wasLiked) {
        cmds.push(['SREM', this.likesKey(stationId), voteActorId]);
      } else {
        cmds.push(['SADD', this.likesKey(stationId), voteActorId]);
        cmds.push(['SREM', this.dislikesKey(stationId), voteActorId]);
        cmds.push(['HDEL', this.reasonsKey(stationId), voteActorId]);
      }
    } else if (wasDisliked && !normalizedReason) {
      cmds.push(['SREM', this.dislikesKey(stationId), voteActorId]);
      cmds.push(['HDEL', this.reasonsKey(stationId), voteActorId]);
    } else {
      cmds.push(['SADD', this.dislikesKey(stationId), voteActorId]);
      cmds.push(['SREM', this.likesKey(stationId), voteActorId]);
      if (normalizedReason) {
        cmds.push(['HSET', this.reasonsKey(stationId), voteActorId, normalizedReason]);
      }
      if (wasDisliked && !normalizedReason) changed = false;
    }

    if (cmds.length > 0) {
      await this.pipeline(cmds);
    }

    const batch = await this.getFeedbackBatch([stationId], voteActorId, null);
    return { summary: batch[stationId], changed };
  }

  async reportBroken(
    stationId: string,
    brokenActorId: string,
    options: ReportBrokenOptions,
  ): Promise<ReportBrokenResult> {
    const normalizedReason = normalizeReason(options.reason);
    const nowDate = options.nowDate ?? new Date();
    const dateKey = getUtcDateKey(nowDate);
    const dailyKey = this.dailyBrokenKey(brokenActorId, dateKey);

    if (options.broken) {
      const [memberRes, dailyRes] = await this.pipeline([
        ['SISMEMBER', this.brokenKey(stationId), brokenActorId],
        ['GET', dailyKey],
      ]);
      const alreadyReported = Number(memberRes?.result ?? 0) === 1;
      const dailyCount = Number(dailyRes?.result ?? 0) || 0;

      if (!alreadyReported && dailyCount >= MAX_DAILY_BROKEN_REPORTS_PER_USER) {
        const batch = await this.getFeedbackBatch(
          [stationId],
          options.voteActorId ?? null,
          brokenActorId,
        );
        return {
          accepted: false,
          reason: 'daily_cap',
          summary: batch[stationId],
          changed: false,
        };
      }

      const cmds: unknown[][] = [['SADD', this.brokenKey(stationId), brokenActorId]];
      if (!alreadyReported) {
        cmds.push(['INCR', dailyKey]);
        cmds.push(['EXPIRE', dailyKey, 48 * 3600]);
      }
      if (normalizedReason) {
        cmds.push(['HSET', this.reasonsKey(stationId), brokenActorId, normalizedReason]);
      }
      cmds.push(['SCARD', this.brokenKey(stationId)]);

      const writeRes = await this.pipeline(cmds);
      const brokenCount = Number(writeRes[writeRes.length - 1]?.result ?? 0) || 0;
      if (isStationPermanentlyHidden(brokenCount)) {
        await this.pipeline([['SADD', this.hiddenSetKey(), stationId]]);
      }

      const batch = await this.getFeedbackBatch(
        [stationId],
        options.voteActorId ?? null,
        brokenActorId,
      );
      return {
        accepted: true,
        summary: batch[stationId],
        changed: !alreadyReported || Boolean(normalizedReason),
      };
    }

    const [remRes, countRes] = await this.pipeline([
      ['SREM', this.brokenKey(stationId), brokenActorId],
      ['SCARD', this.brokenKey(stationId)],
    ]);
    await this.pipeline([['HDEL', this.reasonsKey(stationId), brokenActorId]]);

    const removedCount = Number(remRes?.result ?? 0) || 0;
    const brokenCount = Number(countRes?.result ?? 0) || 0;
    if (!isStationPermanentlyHidden(brokenCount)) {
      await this.pipeline([['SREM', this.hiddenSetKey(), stationId]]);
    }

    const batch = await this.getFeedbackBatch(
      [stationId],
      options.voteActorId ?? null,
      brokenActorId,
    );
    return {
      accepted: true,
      summary: batch[stationId],
      changed: removedCount > 0,
    };
  }

  async listHiddenStations(): Promise<string[]> {
    const ids = await this.getPermanentlyHiddenStationIds();
    return Array.from(ids).sort();
  }

  async restoreHiddenStation(stationId: string): Promise<void> {
    await this.pipeline([
      ['SREM', this.hiddenSetKey(), stationId],
      ['DEL', this.brokenKey(stationId)],
    ]);
  }
}

export function getStationFeedbackStore(): {
  store: StationFeedbackStore;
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
      store: new UpstashStationFeedbackStore(url, token),
      persistence: 'redis',
      configured: true,
    };
  }

  return {
    store: new MemoryStationFeedbackStore(),
    persistence: 'memory',
    configured: false,
  };
}
