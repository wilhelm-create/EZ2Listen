import { describe, expect, it } from 'vitest';
import {
  EMBED_PRESET_META,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type EmbedPreset,
  type Station,
} from '@ez2listen/core';
import {
  EMBED_FAVORITES_KEY,
  EMBED_LAST_STATION_KEY,
  EMBED_MAX_RECENTS,
  EMBED_RECENTS_KEY,
  buildEmbedStationList,
  buildPinnedEmbedStations,
  dedupeEmbedStations,
  filterStationsByQuery,
  isSpokenWordStation,
  normalizeStationNameKey,
  parseStationParam,
  pickEmbedStationId,
  pushRecentId,
  rankEmbedStations,
  readEmbedFavorites,
  readEmbedLastStations,
  readEmbedRecents,
  resolveEmbedStationId,
  resolveFavoriteSet,
  toggleFavoriteForStation,
  toggleFavoriteId,
  withLastStation,
  writeEmbedFavorites,
  writeEmbedLastStations,
  writeEmbedRecents,
  type EmbedStorage,
} from '../src/lib/embed-stations';
import { EMBED_STATION_COPY, getEmbedStationCopy } from '../src/lib/embed-stations-copy';
import { LOCALES } from '../src/lib/i18n/locales';

function makeStation(overrides: Partial<Station> & Pick<Station, 'id' | 'name'>): Station {
  return {
    providerId: 'radiobrowser',
    remoteId: overrides.id,
    adFreeTier: 'verified_zero_ads',
    tags: [],
    streams: [{ url: 'https://example.com/stream', protocol: 'icecast', codec: 'MP3', bitrateKbps: 128 }],
    ...overrides,
  };
}

class MemoryStorage implements EmbedStorage {
  readonly data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

class ThrowingStorage implements EmbedStorage {
  getItem(): string | null {
    throw new DOMException('blocked', 'SecurityError');
  }
  setItem(): void {
    throw new DOMException('quota', 'QuotaExceededError');
  }
  removeItem(): void {
    throw new DOMException('blocked', 'SecurityError');
  }
}

function pageStations(country: string | null): Station[] {
  // Mirrors apps/web/src/app/embed/page.tsx for non lobby-safe presets.
  const countryStations =
    country === 'RO'
      ? getRomaniaFallbackStations().filter(
          (s) => s.adFreeTier === 'verified_zero_ads' || s.adFreeTier === 'curated_protected',
        )
      : [];
  return [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
    ...countryStations,
  ];
}

function listFor(preset: EmbedPreset, country: string | null, extra: { locked?: boolean; soundscapeId?: string | null } = {}) {
  const meta = EMBED_PRESET_META[preset];
  return buildEmbedStationList({
    stations: preset === 'lobby-safe' ? getSoundscapeStations() : pageStations(country),
    preset,
    lockedLobbySafe: extra.locked ?? false,
    lobbySafeOnly: meta.lobbySafeOnly,
    preferredStationIds: meta.preferredStationIds,
    country,
    soundscapeId: extra.soundscapeId ?? null,
  });
}

describe('normalizeStationNameKey', () => {
  it('ignores case, diacritics (incl. ș/ț comma-below and cedilla), whitespace and punctuation', () => {
    const key = normalizeStationNameKey('Radio România Antena Satelor');
    expect(normalizeStationNameKey('  radio   ROMANIA antena-satelor ')).toBe(key);
    expect(normalizeStationNameKey('Radio Romania Actualități')).toBe(normalizeStationNameKey('radio romania actualitati'));
    expect(normalizeStationNameKey('Radio Romania Actualităţi')).toBe(normalizeStationNameKey('Radio Romania Actualitati'));
  });

  it('strips bitrate and quality suffixes', () => {
    const key = normalizeStationNameKey('Radio România Cultural');
    expect(normalizeStationNameKey('Radio România Cultural (128k)')).toBe(key);
    expect(normalizeStationNameKey('Radio România Cultural [96 kbps]')).toBe(key);
    expect(normalizeStationNameKey('Radio România Cultural HQ')).toBe(key);
    expect(normalizeStationNameKey('Radio România Cultural (AAC+ 64k)')).toBe(key);
    expect(normalizeStationNameKey('Radio România Cultural 320kbps')).toBe(key);
  });

  it('keeps meaningful digits and words', () => {
    expect(normalizeStationNameKey('Radio 21')).toBe('radio 21');
    expect(normalizeStationNameKey('Jazz24')).toBe('jazz24');
    expect(normalizeStationNameKey('Radio 21')).not.toBe(normalizeStationNameKey('Radio 2'));
  });
});

describe('dedupeEmbedStations', () => {
  it('keeps the preferred id over every other quality signal', () => {
    const a = makeStation({ id: 'a', name: 'Calm FM (320k)', streams: [{ url: 'https://a', protocol: 'icecast', codec: 'MP3', bitrateKbps: 320 }] });
    const b = makeStation({ id: 'b', name: 'calm fm', streams: [{ url: 'http://b', protocol: 'icecast', codec: 'MP3', bitrateKbps: 64 }] });
    const { stations, aliases } = dedupeEmbedStations([a, b], ['b']);
    expect(stations.map((s) => s.id)).toEqual(['b']);
    expect(aliases.get('a')).toBe('b');
    expect(aliases.get('b')).toBe('b');
  });

  it('prefers https, then higher bitrate, then ad-free tier, then the first entry', () => {
    const httpHigh = makeStation({ id: 'http-high', name: 'Calm', streams: [{ url: 'http://x', protocol: 'icecast', codec: 'MP3', bitrateKbps: 320 }] });
    const httpsLow = makeStation({ id: 'https-low', name: 'CALM', streams: [{ url: 'https://x', protocol: 'icecast', codec: 'MP3', bitrateKbps: 64 }] });
    expect(dedupeEmbedStations([httpHigh, httpsLow]).stations[0]?.id).toBe('https-low');

    const low = makeStation({ id: 'low', name: 'Calm', streams: [{ url: 'https://x', protocol: 'icecast', codec: 'MP3', bitrateKbps: 96 }] });
    const high = makeStation({ id: 'high', name: 'Calm HQ', streams: [{ url: 'https://y', protocol: 'icecast', codec: 'MP3', bitrateKbps: 192 }] });
    expect(dedupeEmbedStations([low, high]).stations[0]?.id).toBe('high');

    const curated = makeStation({ id: 'curated', name: 'Calm', adFreeTier: 'curated_protected' });
    const verified = makeStation({ id: 'verified', name: 'calm', adFreeTier: 'verified_zero_ads' });
    expect(dedupeEmbedStations([curated, verified]).stations[0]?.id).toBe('verified');

    const first = makeStation({ id: 'first', name: 'Calm' });
    const second = makeStation({ id: 'second', name: 'calm' });
    expect(dedupeEmbedStations([first, second]).stations[0]?.id).toBe('first');
  });

  it('collapses duplicate ids and records slug aliases', () => {
    const a = makeStation({ id: 'same', name: 'One', slug: 'one-slug' });
    const b = makeStation({ id: 'same', name: 'One copy' });
    const { stations, aliases } = dedupeEmbedStations([a, b]);
    expect(stations).toHaveLength(1);
    expect(aliases.get('slug:one-slug')).toBe('same');
  });
});

describe('rankEmbedStations', () => {
  const news = makeStation({ id: 'news', name: 'A News', tags: ['news', 'talk'], countryCode: 'RO' });
  const folkLocal = makeStation({ id: 'folk', name: 'Folk Local', tags: ['folk'], countryCode: 'RO' });
  const loungeForeign = makeStation({ id: 'lounge', name: 'B Lounge', tags: ['lounge'] });
  const rock = makeStation({ id: 'rock', name: 'C Rock', tags: ['rock'] });
  const preferred2 = makeStation({ id: 'pref-2', name: 'Z Preferred', tags: ['news'] });
  const preferred1 = makeStation({ id: 'pref-1', name: 'Y Preferred' });
  const soundscape = makeStation({ id: 'soundscape:soft-rain', name: 'Soft Rain', providerId: 'soundscape' });

  it('orders soundscape target, preferred ids, mood matches (local first), others, news last', () => {
    const ranked = rankEmbedStations([news, rock, loungeForeign, folkLocal, preferred2, preferred1, soundscape], {
      preset: 'chill',
      preferredStationIds: ['pref-1', 'pref-2'],
      country: 'RO',
      soundscapeId: 'soft-rain',
    });
    expect(ranked.map((s) => s.id)).toEqual([
      'soundscape:soft-rain',
      'pref-1',
      'pref-2',
      'folk',
      'lounge',
      'rock',
      'news',
    ]);
  });

  it('detects spoken-word stations by tags', () => {
    expect(isSpokenWordStation(news)).toBe(true);
    expect(isSpokenWordStation(folkLocal)).toBe(false);
  });
});

describe('buildEmbedStationList with the real catalog', () => {
  it('chill + RO (guidebook report): no duplicate display names, news station last', () => {
    const list = listFor('chill', 'RO');
    const keys = list.stations.map((s) => normalizeStationNameKey(s.name));
    expect(new Set(keys).size).toBe(keys.length);

    const names = list.stations.map((s) => s.name);
    expect(names.filter((n) => n === 'Radio România Antena Satelor')).toHaveLength(1);
    expect(names.filter((n) => n === 'Radio România Cultural')).toHaveLength(1);

    // Preferred chill stations come first in meta order.
    const visiblePreferred = EMBED_PRESET_META.chill.preferredStationIds.filter((id) =>
      list.stations.some((s) => s.id === id),
    );
    expect(list.stations.slice(0, visiblePreferred.length).map((s) => s.id)).toEqual(visiblePreferred);

    const actualitati = list.stations.findIndex((s) => s.id === 'radiobrowser:ro-actualitati');
    expect(actualitati).toBe(list.stations.length - 1);
    expect(list.stations[0]?.id).not.toBe('radiobrowser:ro-actualitati');

    // A favorite saved on the hidden duplicate variant still resolves to the visible one.
    const cultural = list.stations.find((s) => s.name === 'Radio România Cultural');
    expect(cultural).toBeTruthy();
    expect(resolveEmbedStationId(list, 'radiobrowser:ro-cultural')).toBe(cultural?.id);
    expect(resolveEmbedStationId(list, 'publicradio:srr-cultural')).toBe(cultural?.id);
  });

  it('keeps filter rules: lobby-safe only exposes lobbySafe stations; unknown ids do not resolve', () => {
    const lobby = listFor('lobby-safe', 'RO', { locked: true });
    expect(lobby.stations.length).toBe(getSoundscapeStations().filter((s) => s.lobbySafe === true).length);
    expect(lobby.stations.every((s) => s.lobbySafe === true)).toBe(true);
    expect(resolveEmbedStationId(lobby, 'radioparadise:mellow')).toBeNull();

    // Locked lobby-safe wins even when the station list contains radio stations.
    const meta = EMBED_PRESET_META['lobby-safe'];
    const forced = buildEmbedStationList({
      stations: pageStations('RO'),
      preset: 'lobby-safe',
      lockedLobbySafe: true,
      lobbySafeOnly: meta.lobbySafeOnly,
      preferredStationIds: meta.preferredStationIds,
      country: 'RO',
      soundscapeId: null,
    });
    expect(forced.stations.every((s) => s.lobbySafe === true)).toBe(true);
  });

  it('without a country, curated_protected stations stay hidden', () => {
    const list = listFor('chill', null);
    expect(list.stations.some((s) => s.adFreeTier === 'curated_protected')).toBe(false);
  });

  it('puts the requested soundscape first', () => {
    const list = listFor('sleep', null, { soundscapeId: 'cabin-flight' });
    expect(list.stations[0]?.id).toBe('soundscape:cabin-flight');
  });
});

describe('station param / initial station', () => {
  it('parseStationParam accepts ids and slugs and rejects junk', () => {
    expect(parseStationParam('publicradio:srr-cultural')).toBe('publicradio:srr-cultural');
    expect(parseStationParam('  soundscape:brown-noise ')).toBe('soundscape:brown-noise');
    expect(parseStationParam('radio-romania-cultural')).toBe('radio-romania-cultural');
    expect(parseStationParam('<script>')).toBeNull();
    expect(parseStationParam('')).toBeNull();
    expect(parseStationParam(42)).toBeNull();
    expect(parseStationParam('x'.repeat(200))).toBeNull();
  });

  it('pickEmbedStationId: first visible candidate, then the first station', () => {
    const list = listFor('chill', 'RO');
    expect(pickEmbedStationId(list, ['nope', 'radiobrowser:ro-antena-satelor'])).toBe(
      resolveEmbedStationId(list, 'radiobrowser:ro-antena-satelor'),
    );
    expect(pickEmbedStationId(list, ['radio-romania-muzical'])).toBe(
      resolveEmbedStationId(list, 'radiobrowser:ro-muzical'),
    );
    expect(pickEmbedStationId(list, [null, undefined, 'unknown:id'])).toBe(list.stations[0]?.id);

    const lobby = listFor('lobby-safe', null, { locked: true });
    expect(pickEmbedStationId(lobby, ['radioparadise:mellow'])).toBe(lobby.stations[0]?.id);
  });
});

describe('favorites / recents / last station persistence', () => {
  it('toggles favorites newest-first and resolves deduped variants', () => {
    expect(toggleFavoriteId([], 'a')).toEqual(['a']);
    expect(toggleFavoriteId(['a'], 'b')).toEqual(['b', 'a']);
    expect(toggleFavoriteId(['b', 'a'], 'a')).toEqual(['b']);

    const list = listFor('chill', 'RO');
    const visibleCultural = resolveEmbedStationId(list, 'radiobrowser:ro-cultural') as string;
    const favs = ['radiobrowser:ro-cultural'];
    expect(resolveFavoriteSet(list, favs).has(visibleCultural)).toBe(true);
    // Un-starring the visible station removes the hidden variant id as well.
    expect(toggleFavoriteForStation(list, favs, visibleCultural)).toEqual([]);
    expect(toggleFavoriteForStation(list, [], visibleCultural)).toEqual([visibleCultural]);
  });

  it('keeps the last 3 played stations, most recent first, without duplicates', () => {
    let recents: string[] = [];
    for (const id of ['a', 'b', 'c', 'b', 'd']) recents = pushRecentId(recents, id);
    expect(recents).toEqual(['d', 'b', 'c']);
    expect(recents).toHaveLength(EMBED_MAX_RECENTS);
  });

  it('builds the pinned row: visible favorites first, then recents, hidden ones skipped', () => {
    const list = listFor('chill', 'RO');
    const pinned = buildPinnedEmbedStations(
      list,
      ['radiobrowser:ro-antena-satelor', 'soundscape:not-real'],
      ['radioparadise:mellow', 'publicradio:srr-antena-satelor'],
    );
    expect(pinned.map((p) => p.kind)).toEqual(['favorite', 'recent']);
    expect(pinned[0]?.station.name).toBe('Radio România Antena Satelor');
    expect(pinned[1]?.station.id).toBe('radioparadise:mellow');

    const lobby = listFor('lobby-safe', null, { locked: true });
    expect(buildPinnedEmbedStations(lobby, ['radioparadise:mellow'], [])).toEqual([]);
  });

  it('round-trips through storage with versioned keys and sanitizes bad data', () => {
    const storage = new MemoryStorage();
    writeEmbedFavorites(storage, ['a:1', 'b:2', 'a:1']);
    writeEmbedRecents(storage, ['r:1', 'r:2', 'r:3', 'r:4']);
    writeEmbedLastStations(storage, withLastStation({}, 'chill', 'radioparadise:mellow'));
    expect(storage.data.has(EMBED_FAVORITES_KEY)).toBe(true);
    expect(storage.data.has(EMBED_RECENTS_KEY)).toBe(true);
    expect(storage.data.has(EMBED_LAST_STATION_KEY)).toBe(true);
    expect(readEmbedFavorites(storage)).toEqual(['a:1', 'b:2']);
    expect(readEmbedRecents(storage)).toEqual(['r:1', 'r:2', 'r:3']);
    expect(readEmbedLastStations(storage)).toEqual({ chill: 'radioparadise:mellow' });

    storage.setItem(EMBED_FAVORITES_KEY, '{not json');
    storage.setItem(EMBED_LAST_STATION_KEY, JSON.stringify({ chill: '<bad>', jazz: 'swiss:jazz', hacker: 'x' }));
    expect(readEmbedFavorites(storage)).toEqual([]);
    expect(readEmbedLastStations(storage)).toEqual({ jazz: 'swiss:jazz' });
  });

  it('never throws when storage is unavailable (partitioned / blocked iframe storage)', () => {
    const blocked = new ThrowingStorage();
    expect(() => writeEmbedFavorites(blocked, ['a'])).not.toThrow();
    expect(() => writeEmbedRecents(blocked, ['a'])).not.toThrow();
    expect(() => writeEmbedLastStations(blocked, { sleep: 'a' })).not.toThrow();
    expect(readEmbedFavorites(blocked)).toEqual([]);
    expect(readEmbedRecents(null)).toEqual([]);
    expect(readEmbedLastStations(blocked)).toEqual({});
  });
});

describe('search + copy', () => {
  it('matches diacritics-insensitively on name and tags', () => {
    const list = listFor('chill', 'RO');
    expect(filterStationsByQuery(list.stations, 'romania antena').map((s) => s.name)).toEqual([
      'Radio România Antena Satelor',
    ]);
    expect(filterStationsByQuery(list.stations, 'ACTUALITĂȚI')).toHaveLength(1);
    expect(filterStationsByQuery(list.stations, '   ')).toHaveLength(list.stations.length);
  });

  it('has complete copy for every locale and falls back to English', () => {
    for (const locale of LOCALES) {
      const copy = EMBED_STATION_COPY[locale];
      expect(copy.pinnedLabel.length).toBeGreaterThan(0);
      expect(copy.searchPlaceholder.length).toBeGreaterThan(0);
      expect(copy.addFavorite.length).toBeGreaterThan(0);
      expect(copy.removeFavorite.length).toBeGreaterThan(0);
      expect(copy.noMatches.length).toBeGreaterThan(0);
    }
    expect(getEmbedStationCopy('xx')).toBe(EMBED_STATION_COPY.en);
    expect(getEmbedStationCopy('ro').pinnedLabel).toBe('Favorite și recente');
  });
});
