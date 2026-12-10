import { describe, expect, it } from 'vitest';
import {
  COUNTRY_MUSIC_GUIDES,
  comparePassportChallenge,
  computePassportCompetitionProfile,
  computePassportLevel,
  countQualifiedExplorerCountries,
  createEmptyPassportStats,
  createPassportChallengeSnapshot,
  decodePassportChallenge,
  encodePassportChallenge,
  getActiveShowcaseBadgeId,
  getCountryMusicGuide,
  getCuratedStationsForCountry,
  getCuratedZeroAdStations,
  getLocalMusicTagsForCountry,
  listCountryMusicGuides,
} from '../src/index';

describe('passport-competition core logic', () => {
  it('computes XP, level, badges, and qualified explorer countries (>= 5 min)', () => {
    const base = createEmptyPassportStats(new Date('2026-12-10T10:00:00Z'));
    const stats = {
      ...base,
      totalListeningMinutes: 120,
      zeroMbMinutes: 75,
      adFreeTracksHeard: 30,
      countryMinutes: {
        RO: 60,
        FR: 10,
        JP: 5,
        DE: 3, // below 5-min explorer threshold
      },
      activeDays: ['2026-12-08', '2026-12-09', '2026-12-10'],
    };

    expect(countQualifiedExplorerCountries(stats)).toBe(3);

    const profile = computePassportCompetitionProfile(stats, new Date('2026-12-10T12:00:00Z'));
    // XP: 120 (mins) + 3*25 (countries) + 3*15 (streak) + floor(108/5) = 120 + 75 + 45 + 21 = 261
    expect(profile.xp).toBe(261);
    expect(profile.level.level).toBe(2);
    expect(profile.level.id).toBe('frequent_flyer');
    expect(profile.unlockedBadgeIds).toContain('first_hour');
    expect(profile.unlockedBadgeIds).toContain('country_hopper_3');
    expect(profile.unlockedBadgeIds).toContain('streak_3');
    expect(profile.unlockedBadgeIds).toContain('zero_mb_hero');
    expect(profile.unlockedBadgeIds).not.toContain('marathon_10h');
    expect(getActiveShowcaseBadgeId(profile)).toBe('zero_mb_hero');

    const emptyProfile = computePassportCompetitionProfile(
      createEmptyPassportStats(new Date('2026-12-10T10:00:00Z')),
    );
    expect(getActiveShowcaseBadgeId(emptyProfile)).toBe('newcomer');
  });

  it('caps level progression at radio_legend', () => {
    const maxLevel = computePassportLevel(9999);
    expect(maxLevel.level).toBe(6);
    expect(maxLevel.id).toBe('radio_legend');
    expect(maxLevel.nextLevelXp).toBeNull();
    expect(maxLevel.progressPct).toBe(100);
  });

  it('encodes and decodes challenge snapshots with Unicode names and rejects malformed tokens', () => {
    const stats = {
      ...createEmptyPassportStats(new Date('2026-12-10T10:00:00Z')),
      totalListeningMinutes: 90,
      countryMinutes: { RO: 45, FR: 45 },
      activeDays: ['2026-12-09', '2026-12-10'],
    };

    const snapshot = createPassportChallengeSnapshot(
      'Ștefan 🎧',
      stats,
      new Date('2026-12-10T12:00:00Z'),
    );
    const token = encodePassportChallenge(snapshot);
    const decoded = decodePassportChallenge(`${token}.validSig1234567890`);

    expect(decoded).not.toBeNull();
    expect(decoded?.snapshot.name).toBe('Ștefan 🎧');
    expect(decoded?.snapshot.minutes).toBe(90);
    expect(decoded?.snapshot.countries).toBe(2);
    expect(decoded?.signature).toBe('validSig1234567890');

    expect(decodePassportChallenge('')).toBeNull();
    expect(decodePassportChallenge('not-base64!!!')).toBeNull();
    expect(decodePassportChallenge(Buffer.from('{"v":2}').toString('base64url'))).toBeNull();
  });

  it('compares local stats against a challenger head-to-head', () => {
    const now = new Date('2026-12-10T12:00:00Z');
    const localStats = {
      ...createEmptyPassportStats(now),
      totalListeningMinutes: 200,
      countryMinutes: { RO: 100, FR: 50, JP: 50 },
      activeDays: ['2026-12-09', '2026-12-10'],
    };
    const weakerChallenger = createPassportChallengeSnapshot(
      'Rival',
      {
        ...createEmptyPassportStats(now),
        totalListeningMinutes: 30,
        countryMinutes: { RO: 30 },
        activeDays: ['2026-12-10'],
      },
      now,
    );

    const duel = comparePassportChallenge(localStats, weakerChallenger, now);
    expect(duel.verdict).toBe('win');
    expect(duel.localWins).toBe(4);
    expect(duel.challengerWins).toBe(0);

    const selfDuel = comparePassportChallenge(
      localStats,
      createPassportChallengeSnapshot('Mirror', localStats, now),
      now,
    );
    expect(selfDuel.verdict).toBe('tie');
    expect(selfDuel.ties).toBe(4);
  });

  it('provides representative country music guides with authentic local/folk tags', () => {
    expect(COUNTRY_MUSIC_GUIDES.length).toBeGreaterThanOrEqual(50);
    const roGuide = getCountryMusicGuide('ro');
    expect(roGuide).not.toBeNull();
    expect(roGuide?.signatureGenres).toContain('Muzică Populară');
    expect(roGuide?.localMusicTags).toContain('populara');
    expect(roGuide?.localMusicTags).toContain('folclor');
    expect(getLocalMusicTagsForCountry('RO')).toEqual(['populara', 'folclor', 'etno']);
    expect(getLocalMusicTagsForCountry('PT')).toEqual(['fado', 'portuguese', 'folk']);
    expect(getLocalMusicTagsForCountry('IS', 'Iceland')).toEqual(['folk', 'traditional', 'iceland']);

    const europeGuides = listCountryMusicGuides('Europe');
    expect(europeGuides.every((g) => g.region === 'Europe')).toBe(true);

    const curated = getCuratedZeroAdStations();
    const frStations = getCuratedStationsForCountry('FR', curated, 4);
    expect(frStations.length).toBeGreaterThan(0);
  });
});
