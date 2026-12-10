import type { Station } from './types';

export type StationVote = 'like' | 'dislike';
export type BrokenReportReason = 'no_audio' | 'buffering' | 'has_ads';

export interface StationFeedbackSummary {
  stationId: string;
  likes: number;
  dislikes: number;
  brokenReports: number;
  permanentlyHidden: boolean;
  topReason?: BrokenReportReason;
  reasonCounts?: Partial<Record<BrokenReportReason, number>>;
  userVote: StationVote | null;
  userReportedBroken: boolean;
  userReason?: BrokenReportReason | null;
}

/** A station is permanently hidden globally when brokenReports > 5 (6+ distinct people). */
export const BROKEN_HIDE_THRESHOLD = 5;
export const BROKEN_WARNING_MIN_REPORTS = 2;
export const MAX_DAILY_BROKEN_REPORTS_PER_USER = 10;
export const MIN_VOTES_FOR_APPROVAL_BADGE = 5;
export const COMMUNITY_XP_PER_ACTION = 5;
export const MAX_DAILY_COMMUNITY_XP = 30;

export const VALID_BROKEN_REPORT_REASONS: readonly BrokenReportReason[] = [
  'no_audio',
  'buffering',
  'has_ads',
] as const;

export function isStationPermanentlyHidden(brokenReports: number): boolean {
  return Number.isFinite(brokenReports) && brokenReports > BROKEN_HIDE_THRESHOLD;
}

export function shouldShowBrokenWarning(brokenReports: number): boolean {
  return (
    Number.isFinite(brokenReports) &&
    brokenReports >= BROKEN_WARNING_MIN_REPORTS &&
    brokenReports <= BROKEN_HIDE_THRESHOLD
  );
}

export function canStationBeReportedBroken(
  station: Pick<Station, 'providerId' | 'streams'>,
): boolean {
  if (station.providerId === 'soundscape') return false;
  if (
    Array.isArray(station.streams) &&
    station.streams.length > 0 &&
    station.streams.every((stream) => stream.protocol === 'procedural')
  ) {
    return false;
  }
  return true;
}

/**
 * Wilson score lower bound (95% confidence, z = 1.96).
 * Returns 0 when there are no votes so unrated stations sit below positively rated ones.
 */
export function computeWilsonScore(likes: number, dislikes: number): number {
  const safeLikes = Math.max(0, Math.floor(Number.isFinite(likes) ? likes : 0));
  const safeDislikes = Math.max(0, Math.floor(Number.isFinite(dislikes) ? dislikes : 0));
  const n = safeLikes + safeDislikes;
  if (n === 0) return 0;

  const z = 1.96;
  const z2 = z * z;
  const p = safeLikes / n;
  const numerator =
    p + z2 / (2 * n) - z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n);
  const denominator = 1 + z2 / n;
  return Math.max(0, numerator / denominator);
}

export function computeApprovalPercent(likes: number, dislikes: number): number | null {
  const safeLikes = Math.max(0, Math.floor(Number.isFinite(likes) ? likes : 0));
  const safeDislikes = Math.max(0, Math.floor(Number.isFinite(dislikes) ? dislikes : 0));
  const total = safeLikes + safeDislikes;
  if (total < MIN_VOTES_FOR_APPROVAL_BADGE) return null;
  return Math.round((safeLikes / total) * 100);
}

export function sortStationsByCommunityRating<T extends { id: string }>(
  stations: readonly T[],
  feedbackMap: Readonly<Record<string, StationFeedbackSummary | undefined>>,
): T[] {
  return stations
    .map((station, index) => {
      const fb = feedbackMap[station.id];
      const likes = fb?.likes ?? 0;
      const dislikes = fb?.dislikes ?? 0;
      return {
        station,
        index,
        wilson: computeWilsonScore(likes, dislikes),
        net: likes - dislikes,
        likes,
      };
    })
    .sort((a, b) => {
      if (b.wilson !== a.wilson) return b.wilson - a.wilson;
      if (b.net !== a.net) return b.net - a.net;
      if (b.likes !== a.likes) return b.likes - a.likes;
      return a.index - b.index;
    })
    .map((entry) => entry.station);
}

export function createEmptyFeedbackSummary(stationId: string): StationFeedbackSummary {
  return {
    stationId,
    likes: 0,
    dislikes: 0,
    brokenReports: 0,
    permanentlyHidden: false,
    userVote: null,
    userReportedBroken: false,
    userReason: null,
  };
}
