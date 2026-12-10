import { describe, expect, it } from 'vitest';
import {
  AD_FREE_CURATED_TIERS,
  ANALOG_TUNER_DEFAULT_DURATION_MS,
  ANALOG_TUNER_MAX_DURATION_MS,
  ANALOG_TUNER_MIN_DURATION_MS,
  TELEPORT_ROULETTE_MOODS,
  buildTeleportDeepLink,
  computeAnalogTunerSweepSpec,
  getAudiophilePublicStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  getTeleportRoulettePool,
  getWorldExpandedStations,
  isAdFreeCuratedStation,
  isTeleportRouletteMood,
  normalizeTeleportMood,
  parseTeleportDeepLink,
  pickTeleportRouletteStation,
  toCanonicalRouletteMood,
  type AdFreeTier,
  type AudioCodec,
  type ProviderId,
  type Station,
} from '../src/index';

function makeStation(
  id: string,
  options?: {
    providerId?: ProviderId;
    name?: string;
    adFreeTier?: AdFreeTier;
    lobbySafe?: boolean;
    tags?: string[];
    moods?: string[];
    codec?: AudioCodec;
    emptyStreams?: boolean;
  },
): Station {
  const codec = options?.codec ?? 'MP3';
  return {
    id,
    providerId: options?.providerId ?? 'publicradio',
    remoteId: id,
    slug: id,
    name: options?.name ?? `Station ${id}`,
    adFreeTier: options?.adFreeTier ?? 'verified_zero_ads',
    lobbySafe: options?.lobbySafe,
    tags: options?.tags ?? [],
    moods: options?.moods,
    streams: options?.emptyStreams
      ? []
      : [
          {
            url: `https://streams.example.com/${id}`,
            protocol: 'icecast',
            codec,
            bitrateKbps: codec === 'FLAC' ? 1411 : 192,
          },
        ],
  };
}

describe('teleport-roulette moods & normalization', () => {
  it('exposes all 6 canonical TELEPORT_ROULETTE_MOODS and validates with isTeleportRouletteMood', () => {
    expect(TELEPORT_ROULETTE_MOODS).toEqual([
      'any',
      'late-night',
      'morning-coffee',
      'deep-focus',
      'roadtrip',
      'lossless-surprise',
    ]);

    for (const mood of TELEPORT_ROULETTE_MOODS) {
      expect(isTeleportRouletteMood(mood)).toBe(true);
    }
    expect(isTeleportRouletteMood('surprise')).toBe(false);
    expect(isTeleportRouletteMood('audiophile-flac')).toBe(false);
    expect(isTeleportRouletteMood('invalid')).toBe(false);
    expect(isTeleportRouletteMood(null)).toBe(false);
  });

  it('normalizes moods bi-directionally between TeleportRouletteMood and TeleportMood', () => {
    expect(normalizeTeleportMood('any')).toBe('surprise');
    expect(normalizeTeleportMood('surprise')).toBe('surprise');
    expect(normalizeTeleportMood('lossless-surprise')).toBe('audiophile-flac');
    expect(normalizeTeleportMood('audiophile-flac')).toBe('audiophile-flac');
    expect(normalizeTeleportMood('late-night')).toBe('late-night');
    expect(normalizeTeleportMood('morning-coffee')).toBe('morning-coffee');
    expect(normalizeTeleportMood('deep-focus')).toBe('deep-focus');
    expect(normalizeTeleportMood('roadtrip')).toBe('roadtrip');
    expect(normalizeTeleportMood('unknown-mood')).toBe('surprise');
    expect(normalizeTeleportMood(undefined)).toBe('surprise');

    expect(toCanonicalRouletteMood('surprise')).toBe('any');
    expect(toCanonicalRouletteMood('any')).toBe('any');
    expect(toCanonicalRouletteMood('audiophile-flac')).toBe('lossless-surprise');
    expect(toCanonicalRouletteMood('lossless-surprise')).toBe('lossless-surprise');
    expect(toCanonicalRouletteMood('deep-focus')).toBe('deep-focus');
    expect(toCanonicalRouletteMood('invalid')).toBe('any');
  });
});

describe('teleport-roulette ad-free/curated filtering & pool selection', () => {
  it('strictly excludes unverified_commercial and empty-stream stations, respecting lobbySafeOnly & allowSoundscapes', () => {
    expect(AD_FREE_CURATED_TIERS).toEqual([
      'verified_zero_ads',
      'curated_protected',
      'royalty_free_safe',
    ]);

    const verified = makeStation('verified-1', { adFreeTier: 'verified_zero_ads', tags: ['jazz'] });
    const curated = makeStation('curated-1', { adFreeTier: 'curated_protected', tags: ['jazz'] });
    const royaltyFree = makeStation('rf-1', {
      providerId: 'soundscape',
      adFreeTier: 'royalty_free_safe',
      lobbySafe: true,
      tags: ['ambient'],
      codec: 'WEBAUDIO',
    });
    const commercial = makeStation('comm-1', {
      adFreeTier: 'unverified_commercial',
      tags: ['jazz'],
    });
    const emptyStreams = makeStation('empty-1', {
      adFreeTier: 'verified_zero_ads',
      tags: ['jazz'],
      emptyStreams: true,
    });

    expect(isAdFreeCuratedStation(verified)).toBe(true);
    expect(isAdFreeCuratedStation(curated)).toBe(true);
    expect(isAdFreeCuratedStation(royaltyFree)).toBe(true);
    expect(isAdFreeCuratedStation(commercial)).toBe(false);
    expect(isAdFreeCuratedStation(emptyStreams)).toBe(false);
    expect(isAdFreeCuratedStation(null)).toBe(false);

    expect(isAdFreeCuratedStation(verified, { lobbySafeOnly: true })).toBe(false);
    expect(isAdFreeCuratedStation(royaltyFree, { lobbySafeOnly: true })).toBe(true);
    expect(isAdFreeCuratedStation(royaltyFree, { allowSoundscapes: false })).toBe(false);

    const pool = getTeleportRoulettePool(
      [verified, curated, royaltyFree, commercial, emptyStreams],
      'any',
    );
    expect(pool.map((s) => s.id)).toEqual(['verified-1', 'curated-1']);
  });

  it('filters all 6 moods accurately on synthetic stations and real EZ2Listen catalog', () => {
    const realCatalog: Station[] = [
      ...getSoundscapeStations(),
      ...getRadioParadiseStations(),
      ...getSomaFmFallbackStations(),
      ...getCuratedZeroAdStations(),
      ...getWorldExpandedStations(),
      ...getAudiophilePublicStations(),
    ];

    for (const mood of TELEPORT_ROULETTE_MOODS) {
      const pool = getTeleportRoulettePool(realCatalog, mood);
      expect(pool.length).toBeGreaterThan(0);
      for (const station of pool) {
        expect(isAdFreeCuratedStation(station)).toBe(true);
        if (mood === 'any' || mood === 'lossless-surprise') {
          expect(station.providerId).not.toBe('soundscape');
        }
      }
      if (mood === 'lossless-surprise') {
        expect(pool.every((s) => s.streams.some((st) => st.codec === 'FLAC'))).toBe(true);
      }
    }
  });

  it('never repeats currentStationId when 2+ candidates exist and falls back deterministically when mood pool is small', () => {
    const jazzA = makeStation('jazz-a', { tags: ['jazz'] });
    const jazzB = makeStation('jazz-b', { tags: ['jazz', 'chill'] });
    const rockC = makeStation('rock-c', { tags: ['rock'] });

    // Consecutive calls with recentStationIds / currentStationId
    const pick1 = pickTeleportRouletteStation(
      [jazzA, jazzB, rockC],
      'late-night',
      { currentStationId: 'jazz-a', recentStationIds: ['jazz-a'] },
      () => 0,
    );
    expect(pick1?.id).toBe('jazz-b');

    // When all mood stations are in recentStationIds, still avoids currentStationId (excludeIds[0])
    const pick2 = pickTeleportRouletteStation(
      [jazzA, jazzB],
      'late-night',
      { currentStationId: 'jazz-b', recentStationIds: ['jazz-a', 'jazz-b'] },
      () => 0,
    );
    expect(pick2?.id).toBe('jazz-a');

    // Single station in mood pool + allowMoodFallback: false -> returns that 1 station
    const pick3 = pickTeleportRouletteStation(
      [jazzA, rockC],
      'late-night',
      { currentStationId: 'jazz-a', allowMoodFallback: false },
      () => 0,
    );
    expect(pick3?.id).toBe('jazz-a');

    // Single station in mood pool + allowMoodFallback: true -> falls back to broader ad-free pool avoiding currentStationId
    const pick4 = pickTeleportRouletteStation(
      [jazzA, rockC],
      'late-night',
      { currentStationId: 'jazz-a', allowMoodFallback: true },
      () => 0,
    );
    expect(pick4?.id).toBe('rock-c');

    // Empty mood match + allowMoodFallback: true -> falls back to ad-free pool
    const pick5 = pickTeleportRouletteStation(
      [rockC],
      'lossless-surprise',
      { allowMoodFallback: true },
      () => 0,
    );
    expect(pick5?.id).toBe('rock-c');
  });
});

describe('analog tuner sweep spec & deep-link helpers', () => {
  it('computes 220ms default analog tuner sweep spec and clamps out-of-range durations', () => {
    const def = computeAnalogTunerSweepSpec();
    expect(ANALOG_TUNER_DEFAULT_DURATION_MS).toBe(220);
    expect(def.durationMs).toBe(220);
    expect(def.durationSec).toBeCloseTo(0.22, 4);
    expect(def.bandpassQ).toBe(2.2);
    expect(def.bandpassStartHz).toBe(950);
    expect(def.bandpassPeakHz).toBe(2600);
    expect(def.bandpassEndHz).toBe(1450);
    expect(def.carrierStartHz).toBe(1360);
    expect(def.carrierDipHz).toBe(620);
    expect(def.carrierEndHz).toBe(980);
    expect(def.staticPeakGain).toBe(0.12);
    expect(def.carrierPeakGain).toBe(0.025);
    expect(def.clickDurationSec).toBe(0.008);

    expect(computeAnalogTunerSweepSpec(10).durationMs).toBe(ANALOG_TUNER_MIN_DURATION_MS);
    expect(computeAnalogTunerSweepSpec(5000).durationMs).toBe(ANALOG_TUNER_MAX_DURATION_MS);
    expect(computeAnalogTunerSweepSpec(Number.NaN).durationMs).toBe(220);
  });

  it('parses and builds teleport deep-links cleanly', () => {
    expect(parseTeleportDeepLink(null)).toEqual({
      shouldTeleport: false,
      mood: 'surprise',
      rouletteMood: 'any',
      tunerSoundEnabled: null,
    });

    expect(parseTeleportDeepLink('1')).toEqual({
      shouldTeleport: true,
      mood: 'surprise',
      rouletteMood: 'any',
      tunerSoundEnabled: null,
    });

    expect(parseTeleportDeepLink('lossless-surprise', '0')).toEqual({
      shouldTeleport: true,
      mood: 'audiophile-flac',
      rouletteMood: 'lossless-surprise',
      tunerSoundEnabled: false,
    });

    expect(parseTeleportDeepLink('late-night', 'on')).toEqual({
      shouldTeleport: true,
      mood: 'late-night',
      rouletteMood: 'late-night',
      tunerSoundEnabled: true,
    });

    expect(parseTeleportDeepLink('audiophile-flac', 'off')).toEqual({
      shouldTeleport: true,
      mood: 'audiophile-flac',
      rouletteMood: 'lossless-surprise',
      tunerSoundEnabled: false,
    });

    expect(buildTeleportDeepLink('https://ez2listen.com/')).toBe(
      'https://ez2listen.com/?teleport=1',
    );
    expect(
      buildTeleportDeepLink('https://ez2listen.com/', {
        mood: 'audiophile-flac',
        tunerSoundEnabled: false,
      }),
    ).toBe('https://ez2listen.com/?teleport=lossless-surprise&tuner=0');
  });
});
