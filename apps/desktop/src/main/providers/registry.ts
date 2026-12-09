import {
  buildCanonicalTrackKey,
  enrichTrackMetadata,
  fetchFipNowPlaying,
  fetchFranceMusiqueNowPlaying,
  fetchKexpNowPlaying,
  fetchNtsNowPlaying,
  fetchRadioBrowserStations,
  fetchRadioParadiseNowPlaying,
  fetchSomaFmNowPlaying,
  fetchSomaFmStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  searchArtistDiscovery,
  type ArtistDiscoveryMatch,
  type CustomStreamInput,
  type NowPlayingTrack,
  type ProviderId,
  type Station,
} from '@ez2listen/core';
import { CustomStreamProvider } from './custom-stream-provider';
import { HttpCache } from './http-cache';

export interface ProviderRegistryOptions {
  cache?: HttpCache;
  fetchImpl?: typeof fetch;
  customStreamProvider?: CustomStreamProvider;
  initialCustomStations?: Station[];
  /**
   * When true, skips remote network calls for SomaFM / Radio Browser
   * and serves deterministic built-in catalogs immediately (useful for offline mode/tests).
   */
  offlineMode?: boolean;
}

export interface GetStationsOptions {
  providerId?: ProviderId;
  strictAdFreeOnly?: boolean;
}

export interface SearchStationsOptions {
  strictAdFreeOnly?: boolean;
  tag?: string;
  discoverRemote?: boolean;
}

const REMOTE_CATALOG_TTL_MS = 15 * 60 * 1000;

function isAllowedUnderStrictAdFree(station: Station): boolean {
  return station.adFreeTier !== 'unverified_commercial';
}

function dedupeStations(stations: Station[]): Station[] {
  const seen = new Set<string>();
  const unique: Station[] = [];
  for (const station of stations) {
    if (!seen.has(station.id)) {
      seen.add(station.id);
      unique.push(station);
    }
  }
  return unique;
}

/**
 * Unified desktop station & metadata registry combining:
 * - `@ez2listen/core` zero-ad providers (Soundscapes, Radio Paradise FLAC, Rondo Classic FLAC,
 *   FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride/Plaza, Radio Browser)
 * - User-managed `CustomStreamProvider`
 */
export class ProviderRegistry {
  private readonly cache: HttpCache;
  private readonly fetchImpl: typeof fetch;
  private readonly customProvider: CustomStreamProvider;
  private readonly offlineMode: boolean;

  private customStations: Station[] = [];

  constructor(options: ProviderRegistryOptions = {}) {
    this.cache = options.cache ?? new HttpCache({ defaultTtlMs: REMOTE_CATALOG_TTL_MS });
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.offlineMode = options.offlineMode ?? false;

    this.customProvider =
      options.customStreamProvider ??
      new CustomStreamProvider({
        fetchImpl: this.fetchImpl,
      });

    if (options.initialCustomStations) {
      this.setCustomStations(options.initialCustomStations);
    }
  }

  public setCustomStations(stations: Station[]): void {
    this.customStations = dedupeStations(
      stations.map((station) => ({
        ...station,
        providerId: 'custom',
      })),
    );
  }

  public getCustomStations(): Station[] {
    return [...this.customStations];
  }

  public async addCustomStation(input: CustomStreamInput): Promise<Station> {
    const station = await this.customProvider.createCustomStation(input);
    this.customStations = dedupeStations([station, ...this.customStations]);
    return station;
  }

  public removeCustomStation(stationId: string): boolean {
    const before = this.customStations.length;
    this.customStations = this.customStations.filter((station) => station.id !== stationId);
    return this.customStations.length < before;
  }

  public async getStations(options: GetStationsOptions = {}): Promise<Station[]> {
    const { providerId, strictAdFreeOnly } = options;

    let stations: Station[] = [];

    if (providerId) {
      stations = await this.loadProviderStations(providerId);
    } else {
      const [
        soundscapes,
        radioParadise,
        somaFm,
        curatedZeroAd,
        radioBrowser,
      ] = await Promise.all([
        Promise.resolve(getSoundscapeStations()),
        Promise.resolve(getRadioParadiseStations()),
        this.loadSomaFmStations(),
        Promise.resolve(getCuratedZeroAdStations()),
        this.loadRadioBrowserStations(),
      ]);

      stations = dedupeStations([
        ...soundscapes,
        ...radioParadise,
        ...somaFm,
        ...curatedZeroAd,
        ...radioBrowser,
        ...this.customStations,
      ]);
    }

    if (strictAdFreeOnly) {
      return stations.filter(isAllowedUnderStrictAdFree);
    }

    return stations;
  }

  public async searchStations(
    query: string,
    options: SearchStationsOptions = {},
  ): Promise<Station[]> {
    const trimmed = query.trim().toLowerCase();
    const tagLower = options.tag?.trim().toLowerCase() ?? '';
    const all = await this.getStations({
      strictAdFreeOnly: tagLower || options.discoverRemote ? false : options.strictAdFreeOnly,
    });

    const localMatches = (() => {
      if (tagLower) {
        return all.filter((station) => {
          const haystack = [
            station.name,
            station.brandName ?? '',
            station.description ?? '',
            station.providerId,
            station.countryCode ?? '',
            station.tags.join(' '),
            station.moods?.join(' ') ?? '',
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(tagLower);
        });
      }

      if (!trimmed) {
        return all;
      }

      const terms = trimmed.split(/\s+/).filter((t) => t.length > 0);
      return all.filter((station) => {
        const haystack = [
          station.name,
          station.brandName ?? '',
          station.description ?? '',
          station.providerId,
          station.countryCode ?? '',
          station.tags.join(' '),
          station.moods?.join(' ') ?? '',
          station.year !== undefined ? String(station.year) : '',
        ]
          .join(' ')
          .toLowerCase();

        return terms.every((term) => haystack.includes(term));
      });
    })();

    const shouldQueryRemote =
      !this.offlineMode && (Boolean(tagLower) || (Boolean(options.discoverRemote) && trimmed.length >= 2));

    if (!shouldQueryRemote) {
      return localMatches;
    }

    try {
      let remoteResults: Station[] = [];
      if (tagLower) {
        remoteResults = await fetchRadioBrowserStations(
          { tag: tagLower, strictAdFree: false, limit: 24 },
          this.fetchImpl,
        ).catch(() => []);
      } else {
        const cleanQuery = query.trim();
        const hasDirectLocalNameMatch = localMatches.some(
          (s) =>
            s.name.toLowerCase().includes(trimmed) ||
            (s.brandName?.toLowerCase().includes(trimmed) ?? false),
        );

        const [byName, byTag, artistMatch] = await Promise.all([
          fetchRadioBrowserStations(
            { search: cleanQuery, strictAdFree: false, limit: 24 },
            this.fetchImpl,
          ).catch(() => []),
          fetchRadioBrowserStations(
            { tag: trimmed, strictAdFree: false, limit: 20 },
            this.fetchImpl,
          ).catch(() => []),
          hasDirectLocalNameMatch
            ? Promise.resolve(null)
            : searchArtistDiscovery(cleanQuery, this.fetchImpl).catch(() => null),
        ]);
        remoteResults = [...byName, ...byTag];

        const directCombined = dedupeStations([...localMatches, ...remoteResults]);
        if (directCombined.length < 8 && artistMatch) {
          const mappedTag = artistMatch.mappedTag ?? 'world';
          const localTagMatches = all.filter((station) => {
            const haystack = [
              station.name,
              station.brandName ?? '',
              station.description ?? '',
              station.tags.join(' '),
            ]
              .join(' ')
              .toLowerCase();
            return haystack.includes(mappedTag);
          });
          const rbArtistTag = await fetchRadioBrowserStations(
            { tag: mappedTag, strictAdFree: false, limit: 16 },
            this.fetchImpl,
          ).catch(() => []);
          remoteResults = [...remoteResults, ...localTagMatches, ...rbArtistTag];
        }
      }

      return dedupeStations([...localMatches, ...remoteResults]);
    } catch {
      return localMatches;
    }
  }

  public async searchArtist(query: string): Promise<ArtistDiscoveryMatch | null> {
    const cleanQuery = query.trim();
    if (this.offlineMode || cleanQuery.length < 2) {
      return null;
    }
    try {
      return await searchArtistDiscovery(cleanQuery, this.fetchImpl);
    } catch {
      return null;
    }
  }

  public async getNowPlaying(stationId: string): Promise<NowPlayingTrack | null> {
    const all = await this.getStations();
    const station = all.find((item) => item.id === stationId);
    if (!station) {
      return null;
    }

    if (station.providerId === 'soundscape') {
      return {
        canonicalKey: buildCanonicalTrackKey('EZ2Listen Soundscapes', station.name),
        title: station.name,
        artist: 'EZ2Listen Soundscapes',
        rawStreamTitle: `EZ2Listen Soundscapes - ${station.name}`,
        stationId: station.id,
        stationName: station.name,
        providerId: 'soundscape',
        startedAtIso: new Date().toISOString(),
      };
    }

    let track: NowPlayingTrack | null = null;

    try {
      switch (station.providerId) {
        case 'radioparadise':
          track = await fetchRadioParadiseNowPlaying(station.remoteId, this.fetchImpl);
          break;
        case 'somafm':
          track = await fetchSomaFmNowPlaying(station.remoteId, this.fetchImpl);
          break;
        case 'fip':
          track = await fetchFipNowPlaying(station.slug ?? station.remoteId, this.fetchImpl);
          break;
        case 'francemusique':
          track = await fetchFranceMusiqueNowPlaying(station, this.fetchImpl);
          break;
        case 'kexp':
          track = await fetchKexpNowPlaying(this.fetchImpl);
          break;
        case 'nts':
          track = await fetchNtsNowPlaying(station.remoteId === '2' ? '2' : '1', this.fetchImpl);
          break;
        default:
          return null;
      }
    } catch {
      return null;
    }

    if (!track) {
      return null;
    }

    if (!track.artworkUrl && track.artist && track.title && !this.offlineMode) {
      try {
        const enriched = await enrichTrackMetadata(track.artist, track.title, this.fetchImpl);
        track = {
          ...track,
          ...(enriched.artworkUrl ? { artworkUrl: enriched.artworkUrl } : {}),
          ...(enriched.previewUrl ? { previewUrl: enriched.previewUrl } : {}),
          ...(enriched.appleMusicUrl ? { appleMusicUrl: enriched.appleMusicUrl } : {}),
          ...(enriched.album && !track.album ? { album: enriched.album } : {}),
          ...(enriched.releaseYear && !track.releaseYear
            ? { releaseYear: enriched.releaseYear }
            : {}),
        };
      } catch {
        // Metadata enrichment is best-effort
      }
    }

    return track;
  }

  private async loadProviderStations(providerId: ProviderId): Promise<Station[]> {
    switch (providerId) {
      case 'soundscape':
        return getSoundscapeStations();
      case 'radioparadise':
        return getRadioParadiseStations();
      case 'somafm':
        return this.loadSomaFmStations();
      case 'flacradio':
      case 'rondo':
      case 'fluxfm':
      case 'fip':
      case 'francemusique':
      case 'swiss':
      case 'kexp':
      case 'wqxr':
      case 'dublab':
      case 'concertzender':
      case 'publicradio':
      case 'indieradio':
      case 'nts':
      case 'nightride':
        return getCuratedZeroAdStations().filter((s) => s.providerId === providerId);
      case 'radiobrowser':
        return this.loadRadioBrowserStations();
      case 'custom':
        return [...this.customStations];
    }
  }

  private async loadSomaFmStations(): Promise<Station[]> {
    if (this.offlineMode) {
      return getSomaFmFallbackStations();
    }
    try {
      return await this.cache.getOrFetch<Station[]>(
        'somafm:channels',
        () => fetchSomaFmStations(this.fetchImpl),
        REMOTE_CATALOG_TTL_MS,
      );
    } catch {
      return getSomaFmFallbackStations();
    }
  }

  private async loadRadioBrowserStations(): Promise<Station[]> {
    if (this.offlineMode) {
      return getRomaniaFallbackStations();
    }
    try {
      return await this.cache.getOrFetch<Station[]>(
        'radiobrowser:ro',
        () => fetchRadioBrowserStations({ countryCode: 'RO', limit: 30 }, this.fetchImpl),
        REMOTE_CATALOG_TTL_MS,
      );
    } catch {
      return getRomaniaFallbackStations();
    }
  }
}
