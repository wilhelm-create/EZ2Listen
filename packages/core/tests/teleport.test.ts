import { describe, expect, it } from 'vitest';
import {
  TELEPORT_MOODS,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  isTeleportMood,
  pickTeleportStation,
  type AudioCodec,
  type ProviderId,
  type Station,
} from '../src/index';

function makeStation(
  id: string,
  options?: {
    providerId?: ProviderId;
    name?: string;
    tags?: string[];
    moods?: string[];
    codec?: AudioCodec;
  },
): Station {
  const codec = options?.codec ?? 'MP3';
  return {
    id,
    providerId: options?.providerId ?? 'publicradio',
    remoteId: id,
    slug: id,
    name: options?.name ?? `Station ${id}`,
    adFreeTier: 'verified_zero_ads',
    tags: options?.tags ?? [],
    moods: options?.moods,
    streams: [
      {
        url: `https://streams.example.com/${id}`,
        protocol: 'icecast',
        codec,
        bitrateKbps: codec === 'FLAC' ? 1411 : 192,
      },
    ],
  };
}

describe('teleport / radio roulette core picker', () => {
  it('exposes all 6 canonical TELEPORT_MOODS and validates via isTeleportMood', () => {
    expect(TELEPORT_MOODS).toEqual([
      'surprise',
      'late-night',
      'morning-coffee',
      'deep-focus',
      'roadtrip',
      'audiophile-flac',
    ]);

    for (const mood of TELEPORT_MOODS) {
      expect(isTeleportMood(mood)).toBe(true);
    }
    expect(isTeleportMood('invalid-mood')).toBe(false);
    expect(isTeleportMood(null)).toBe(false);
    expect(isTeleportMood(42)).toBe(false);
  });

  it('returns null when stations list is empty or when no station matches the requested mood', () => {
    expect(pickTeleportStation([], 'surprise')).toBeNull();

    const rockOnly = [makeStation('heavy-rock', { tags: ['rock', 'metal'] })];
    expect(pickTeleportStation(rockOnly, 'deep-focus')).toBeNull();
    expect(pickTeleportStation(rockOnly, 'audiophile-flac')).toBeNull();
  });

  it('filters "surprise" to non-soundscape radio stations, or falls back to soundscapes if none exist', () => {
    const soundscapeA = makeStation('soundscape:rain', {
      providerId: 'soundscape',
      tags: ['rain', 'sleep'],
      codec: 'WEBAUDIO',
    });
    const soundscapeB = makeStation('soundscape:waves', {
      providerId: 'soundscape',
      tags: ['ocean', 'sleep'],
      codec: 'WEBAUDIO',
    });
    const radioA = makeStation('radio:jazz', { tags: ['jazz'] });

    // Prefers live radio over soundscapes
    expect(pickTeleportStation([soundscapeA, soundscapeB, radioA], 'surprise', [], () => 0)?.id).toBe(
      'radio:jazz',
    );

    // Falls back to soundscapes when no non-soundscape radio stations are available
    const fallbackPick = pickTeleportStation([soundscapeA, soundscapeB], 'surprise', [], () => 0.75);
    expect(fallbackPick?.id).toBe('soundscape:waves');
  });

  it('matches "audiophile-flac" by preferring FLAC codec streams (with tag fallback if needed)', () => {
    const mp3Jazz = makeStation('mp3-jazz', { tags: ['jazz', 'chill'], codec: 'MP3' });
    const aacRock = makeStation('aac-rock', { tags: ['rock'], codec: 'AAC' });
    const flacMain = makeStation('rp-flac', {
      providerId: 'radioparadise',
      tags: ['eclectic', 'audiophile'],
      codec: 'FLAC',
    });
    const flacClassical = makeStation('cz-flac', {
      providerId: 'concertzender',
      tags: ['classical'],
      codec: 'FLAC',
    });

    const catalog = [mp3Jazz, aacRock, flacMain, flacClassical];
    expect(pickTeleportStation(catalog, 'audiophile-flac', [], () => 0.1)?.id).toBe('rp-flac');
    expect(pickTeleportStation(catalog, 'audiophile-flac', [], () => 0.9)?.id).toBe('cz-flac');

    // Fallback to explicit 'flac' tag if streams carry generic codec metadata
    const taggedFlacOnly = makeStation('tagged-flac', { tags: ['flac', 'lossless'], codec: 'AAC' });
    expect(pickTeleportStation([mp3Jazz, taggedFlacOnly], 'audiophile-flac')?.id).toBe(
      'tagged-flac',
    );
  });

  it('filters stations accurately for late-night, morning-coffee, deep-focus, and roadtrip moods', () => {
    const lofiNight = makeStation('lofi-night', { tags: ['lo-fi', 'downtempo', 'nocturne'] });
    const fipMorning = makeStation('fip-live', { providerId: 'fip', tags: ['chanson'] });
    const acousticBossa = makeStation('bossa-cafe', { tags: ['bossa', 'acoustic'] });
    const baroqueFocus = makeStation('baroque-hall', { tags: ['classical', 'baroque', 'piano'] });
    const synthRoad = makeStation('synth-drive', { tags: ['synthwave', 'electronic'] });

    const pool = [lofiNight, fipMorning, acousticBossa, baroqueFocus, synthRoad];

    expect(pickTeleportStation(pool, 'late-night', [], () => 0)?.id).toBe('lofi-night');

    const morning1 = pickTeleportStation(pool, 'morning-coffee', [], () => 0);
    const morning2 = pickTeleportStation(pool, 'morning-coffee', [], () => 0.9);
    expect([morning1?.id, morning2?.id]).toEqual(['fip-live', 'bossa-cafe']);

    expect(pickTeleportStation(pool, 'deep-focus', [], () => 0)?.id).toBe('baroque-hall');
    expect(pickTeleportStation(pool, 'roadtrip', [], () => 0)?.id).toBe('synth-drive');
  });

  it('excludes recently visited excludeIds and falls back gracefully when all candidates are excluded', () => {
    const s1 = makeStation('jazz-1', { tags: ['jazz'] });
    const s2 = makeStation('jazz-2', { tags: ['jazz', 'chill'] });
    const s3 = makeStation('jazz-3', { tags: ['ambient', 'sleep'] });
    const pool = [s1, s2, s3];

    // Excludes jazz-1 and jazz-2, leaving only jazz-3
    const unvisited = pickTeleportStation(pool, 'late-night', ['jazz-1', 'jazz-2'], () => 0);
    expect(unvisited?.id).toBe('jazz-3');

    // When all 3 matching stations are in excludeIds, falls back gracefully to a matching station
    // while still avoiding the immediate first excluded ID (current station 'jazz-3')
    const wrapped = pickTeleportStation(
      pool,
      'late-night',
      ['jazz-3', 'jazz-2', 'jazz-1'],
      () => 0,
    );
    expect(wrapped).not.toBeNull();
    expect(wrapped?.id).toBe('jazz-1');
    expect(wrapped?.id).not.toBe('jazz-3');

    // When only 1 matching station exists and it is excluded, falls back to that single matching station
    const single = pickTeleportStation([s1], 'late-night', ['jazz-1'], () => 0.5);
    expect(single?.id).toBe('jazz-1');
  });

  it('resolves non-null stations across all TELEPORT_MOODS against the real EZ2Listen catalog', () => {
    const fullCatalog = [
      ...getSoundscapeStations(),
      ...getRadioParadiseStations(),
      ...getSomaFmFallbackStations(),
      ...getCuratedZeroAdStations(),
    ];

    for (const mood of TELEPORT_MOODS) {
      const picked = pickTeleportStation(fullCatalog, mood, [], () => 0.42);
      expect(picked, `Expected station for mood "${mood}"`).not.toBeNull();
      if (mood === 'audiophile-flac') {
        expect(picked?.streams.some((st) => st.codec === 'FLAC')).toBe(true);
      }
    }
  });
});
