import { describe, expect, it } from 'vitest';
import {
  BROKEN_HIDE_THRESHOLD,
  canStationBeReportedBroken,
  computeApprovalPercent,
  computePassportSummary,
  computePassportXp,
  computeWilsonScore,
  createEmptyFeedbackSummary,
  createEmptyPassportStats,
  isStationPermanentlyHidden,
  recordCommunityFeedbackXp,
  shouldShowBrokenWarning,
  sortStationsByCommunityRating,
  type StationFeedbackSummary,
} from '../src/index';

describe('station-feedback domain helpers', () => {
  it('enforces >5 threshold for permanent hiding and 2..5 for warning', () => {
    expect(BROKEN_HIDE_THRESHOLD).toBe(5);
    expect(isStationPermanentlyHidden(0)).toBe(false);
    expect(isStationPermanentlyHidden(5)).toBe(false);
    expect(isStationPermanentlyHidden(6)).toBe(true);

    expect(shouldShowBrokenWarning(1)).toBe(false);
    expect(shouldShowBrokenWarning(2)).toBe(true);
    expect(shouldShowBrokenWarning(5)).toBe(true);
    expect(shouldShowBrokenWarning(6)).toBe(false);
  });

  it('excludes procedural soundscapes from broken reporting', () => {
    expect(
      canStationBeReportedBroken({
        providerId: 'soundscape',
        streams: [{ url: 'procedural://rain', protocol: 'procedural', codec: 'WEBAUDIO' }],
      }),
    ).toBe(false);
    expect(
      canStationBeReportedBroken({
        providerId: 'somafm',
        streams: [{ url: 'procedural://fallback', protocol: 'procedural', codec: 'WEBAUDIO' }],
      }),
    ).toBe(false);
    expect(
      canStationBeReportedBroken({
        providerId: 'somafm',
        streams: [{ url: 'https://ice1.somafm.com/groovesalad-128-mp3', protocol: 'icecast', codec: 'MP3' }],
      }),
    ).toBe(true);
  });

  it('computes Wilson score, approval percent, and top-rated sorting', () => {
    expect(computeWilsonScore(0, 0)).toBe(0);
    expect(computeWilsonScore(80, 2)).toBeGreaterThan(computeWilsonScore(1, 0));

    expect(computeApprovalPercent(4, 0)).toBeNull();
    expect(computeApprovalPercent(4, 1)).toBe(80);
    expect(computeApprovalPercent(0, 5)).toBe(0);

    const stations = [{ id: 'unrated' }, { id: 'one-like' }, { id: 'popular' }];
    const map: Record<string, StationFeedbackSummary> = {
      'one-like': { ...createEmptyFeedbackSummary('one-like'), likes: 1, dislikes: 0 },
      popular: { ...createEmptyFeedbackSummary('popular'), likes: 80, dislikes: 2 },
    };
    const sorted = sortStationsByCommunityRating(stations, map);
    expect(sorted.map((s) => s.id)).toEqual(['popular', 'one-like', 'unrated']);
  });

  it('awards community feedback XP with a 30 XP daily cap and includes it in total Passport XP', () => {
    let stats = createEmptyPassportStats(new Date('2026-12-10T10:00:00Z'));
    let totalAwarded = 0;

    for (let i = 0; i < 8; i += 1) {
      const res = recordCommunityFeedbackXp(stats, 5, new Date('2026-12-10T10:05:00Z'));
      stats = res.stats;
      totalAwarded += res.awardedXp;
    }

    expect(totalAwarded).toBe(30);
    expect(stats.communityXp).toBe(30);

    const summary = computePassportSummary(stats);
    expect(computePassportXp(stats, summary)).toBe(30);

    // Next day resets daily cap
    const nextDay = recordCommunityFeedbackXp(stats, 5, new Date('2026-12-11T09:00:00Z'));
    expect(nextDay.awardedXp).toBe(5);
    expect(nextDay.stats.communityXp).toBe(35);
  });
});
