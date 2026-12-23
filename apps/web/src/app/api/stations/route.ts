import { NextResponse } from 'next/server';
import {
  EMBED_PRESET_META,
  fetchRadioBrowserStations,
  fetchSomaFmStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  searchArtistDiscovery,
  type EmbedPreset,
  type ProviderId,
  type Station,
} from '@ez2listen/core';
import { filterOnlineStations } from '../../../lib/station-health';
import { getStationFeedbackStore } from '../../../lib/station-feedback-store';
import { normalizeCountryCode } from '../../../lib/countries';
import { resolveSharedStation } from '../../../lib/resolve-shared-station';

const VALID_PRESETS: ReadonlySet<EmbedPreset> = new Set<EmbedPreset>([
  'sleep',
  'chill',
  'jazz',
  'classical',
  'lobby-safe',
]);

const VALID_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'radioparadise',
  'flacradio',
  'rondo',
  'fluxfm',
  'kexp',
  'wqxr',
  'dublab',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'nts',
  'nightride',
  'concertzender',
  'publicradio',
  'indieradio',
  'radiobrowser',
  'soundscape',
  'custom',
]);

const PRESET_TAG_HINTS: Record<EmbedPreset, readonly string[]> = {
  sleep: [
    'sleep',
    'ambient',
    'drone',
    'rain',
    'ocean',
    'calm',
    'space',
    'noise',
    'generative',
    'meditation',
    'binaural',
    'piano',
    'crickets',
    'thunder',
    'train',
  ],
  chill: [
    'chill',
    'mellow',
    'downtempo',
    'lounge',
    'lofi',
    'lo-fi',
    'cozy',
    'groove',
    'vaporwave',
    'vinyl',
    'cafe',
    'bistro',
    'generative',
    'acoustic',
    'folk',
    'balkan',
  ],
  jazz: ['jazz', 'soul', 'swing', 'bossa', 'blues', 'funk', 'bebop', 'european-jazz'],
  classical: [
    'classical',
    'classic',
    'orchestra',
    'orchestral',
    'piano',
    'baroque',
    'symphony',
    'symphonic',
    'opera',
    'early-music',
    'bach',
    'chamber',
  ],
  'lobby-safe': ['lobby-safe', 'procedural', 'generative'],
};

function dedupeStationsById(stations: readonly Station[]): Station[] {
  const seen = new Set<string>();
  const result: Station[] = [];
  for (const station of stations) {
    if (!seen.has(station.id)) {
      seen.add(station.id);
      result.push(station);
    }
  }
  return result;
}

function normalizeStationName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function dedupeStationsByIdAndName(stations: readonly Station[]): Station[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const result: Station[] = [];
  for (const station of stations) {
    if (seenIds.has(station.id)) continue;
    const normalizedName = normalizeStationName(station.name);
    if (normalizedName && seenNames.has(normalizedName)) continue;
    seenIds.add(station.id);
    if (normalizedName) seenNames.add(normalizedName);
    result.push(station);
  }
  return result;
}

function matchesSearchQuery(station: Station, queryLower: string): boolean {
  if (station.name.toLowerCase().includes(queryLower)) return true;
  if (station.description?.toLowerCase().includes(queryLower)) return true;
  if (station.brandName?.toLowerCase().includes(queryLower)) return true;
  if (station.providerId.toLowerCase().includes(queryLower)) return true;
  if (station.tags.some((tag) => tag.toLowerCase().includes(queryLower))) return true;
  if (station.moods?.some((mood) => mood.toLowerCase().includes(queryLower))) return true;
  return false;
}

function applyPresetFilter(stations: readonly Station[], preset: EmbedPreset): Station[] {
  if (preset === 'lobby-safe') {
    return stations.filter((station) => station.lobbySafe === true);
  }

  const meta = EMBED_PRESET_META[preset];
  const preferredOrder = new Map<string, number>();
  meta.preferredStationIds.forEach((id, idx) => {
    preferredOrder.set(id, idx);
  });

  const hints = PRESET_TAG_HINTS[preset];
  const matched = stations.filter((station) => {
    if (preferredOrder.has(station.id)) return true;
    const haystack = [
      station.name,
      station.description ?? '',
      ...station.tags,
      ...(station.moods ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return hints.some((hint) => haystack.includes(hint));
  });

  return matched.sort((a, b) => {
    const aOrder = preferredOrder.get(a.id);
    const bOrder = preferredOrder.get(b.id);
    if (aOrder !== undefined && bOrder !== undefined) return aOrder - bOrder;
    if (aOrder !== undefined) return -1;
    if (bOrder !== undefined) return 1;
    return a.name.localeCompare(b.name);
  });
}

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const providerRaw = url.searchParams.get('provider')?.trim() ?? '';
  const presetRaw = url.searchParams.get('preset')?.trim() ?? '';
  const countryRaw = url.searchParams.get('country')?.trim().toUpperCase() ?? '';
  const tagRaw = url.searchParams.get('tag')?.trim().toLowerCase() ?? '';
  const queryRaw = url.searchParams.get('q')?.trim() ?? '';
  const discover = url.searchParams.get('discover') === '1';
  const strictParam = url.searchParams.get('strictAdFree');
  const strictAdFree = strictParam !== '0';

  const preset: EmbedPreset | null = VALID_PRESETS.has(presetRaw as EmbedPreset)
    ? (presetRaw as EmbedPreset)
    : null;

  const idRaw = url.searchParams.get('id')?.trim() ?? '';
  if (idRaw) {
    const station = await resolveSharedStation(idRaw, {
      lobbySafeOnly: preset === 'lobby-safe',
    });
    return NextResponse.json(
      {
        station,
        stations: station ? [station] : [],
        count: station ? 1 : 0,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': station
            ? 'public, s-maxage=300, stale-while-revalidate=600'
            : 'no-store',
        },
      },
    );
  }

  const requestedProviders = providerRaw
    ? providerRaw
        .split(',')
        .map((p) => p.trim() as ProviderId)
        .filter((p) => VALID_PROVIDERS.has(p))
    : [];

  // Fast-path & strict guarantee for lobby-safe: ONLY royalty-free procedural Soundscapes
  if (preset === 'lobby-safe') {
    let lobbyStations = getSoundscapeStations().filter((s) => s.lobbySafe === true);
    if (queryRaw) {
      const qLower = queryRaw.toLowerCase();
      lobbyStations = lobbyStations.filter((s) => matchesSearchQuery(s, qLower));
    }
    return NextResponse.json(
      {
        stations: lobbyStations,
        count: lobbyStations.length,
        preset,
        strictAdFree,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      },
    );
  }

  // Fast-path for live genre tag discovery (e.g. ?tag=tango)
  if (tagRaw && !countryRaw && !preset) {
    const [somaGenreStations, rbTagStations] = await Promise.all([
      fetchSomaFmStations().catch(() => getSomaFmFallbackStations()),
      fetchRadioBrowserStations({
        tag: tagRaw,
        strictAdFree: false,
        limit: 28,
      }).catch(() => []),
    ]);

    const curatedCandidates = dedupeStationsById([
      ...getSoundscapeStations(),
      ...getRadioParadiseStations(),
      ...(somaGenreStations.length > 0 ? somaGenreStations : getSomaFmFallbackStations()),
      ...getCuratedZeroAdStations(),
    ]).filter((s) => matchesSearchQuery(s, tagRaw));

    const merged = dedupeStationsById([...curatedCandidates, ...rbTagStations]).slice(0, 30);
    const onlineStations = await filterOnlineStations(merged);

    return NextResponse.json(
      {
        stations: onlineStations,
        count: onlineStations.length,
        preset: null,
        tag: tagRaw,
        strictAdFree: false,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      },
    );
  }

  // Fast-path for live search discovery (e.g. ?q=tango&discover=1 or ?q=Metallica&discover=1)
  if (queryRaw && (discover || !strictAdFree) && !countryRaw && !preset && requestedProviders.length === 0) {
    const qLower = queryRaw.toLowerCase();
    const curatedPool = dedupeStationsById([
      ...getSoundscapeStations(),
      ...getRadioParadiseStations(),
      ...getSomaFmFallbackStations(),
      ...getCuratedZeroAdStations(),
      ...getRomaniaFallbackStations(),
    ]);

    const curatedMatches = curatedPool.filter((s) => matchesSearchQuery(s, qLower));
    const hasDirectCuratedNameMatch = curatedMatches.some(
      (s) =>
        s.name.toLowerCase().includes(qLower) ||
        (s.brandName?.toLowerCase().includes(qLower) ?? false),
    );

    const [rbByName, rbByTag, artistMatch] = await Promise.all([
      fetchRadioBrowserStations({
        search: queryRaw,
        strictAdFree: false,
        limit: 20,
      }).catch(() => []),
      fetchRadioBrowserStations({
        tag: qLower,
        strictAdFree: false,
        limit: 20,
      }).catch(() => []),
      hasDirectCuratedNameMatch
        ? Promise.resolve(null)
        : searchArtistDiscovery(queryRaw).catch(() => null),
    ]);

    const directCandidates = dedupeStationsById([
      ...curatedMatches,
      ...rbByName,
      ...rbByTag,
    ]).slice(0, 24);
    const onlineDirect = await filterOnlineStations(directCandidates, { timeoutMs: 2200 });
    const directStationCount = onlineDirect.length;

    let finalStations = onlineDirect;

    if (artistMatch && onlineDirect.length < 8) {
      const mappedTag = artistMatch.mappedTag ?? 'world';
      const seenIds = new Set(onlineDirect.map((s) => s.id));
      const curatedTagMatches = curatedPool.filter(
        (s) => !seenIds.has(s.id) && matchesSearchQuery(s, mappedTag),
      );
      const rbArtistTag = await fetchRadioBrowserStations({
        tag: mappedTag,
        strictAdFree: false,
        limit: 16,
      }).catch(() => []);

      const expansionCandidates = dedupeStationsById([
        ...curatedTagMatches.filter((s) => !seenIds.has(s.id)).slice(0, 8),
        ...rbArtistTag.filter((s) => !seenIds.has(s.id)).slice(0, 8),
      ]).slice(0, 16);

      if (expansionCandidates.length > 0) {
        const onlineExpansion = await filterOnlineStations(expansionCandidates, { timeoutMs: 2200 });
        finalStations = dedupeStationsById([...onlineDirect, ...onlineExpansion]).slice(0, 32);
      }
    } else {
      finalStations = onlineDirect.slice(0, 32);
    }

    const cacheControl =
      finalStations.length > 0 || artistMatch !== null
        ? 'public, s-maxage=300, stale-while-revalidate=600'
        : 'no-store';

    return NextResponse.json(
      {
        stations: finalStations,
        count: finalStations.length,
        preset: null,
        q: queryRaw,
        strictAdFree: false,
        artistMatch: artistMatch ? { ...artistMatch, directStationCount } : null,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': cacheControl,
        },
      },
    );
  }

  // Fast-path for local country discovery (e.g. ?country=DE&strictAdFree=0)
  const normalizedCountry = normalizeCountryCode(countryRaw);
  if (
    normalizedCountry &&
    !strictAdFree &&
    !preset &&
    !queryRaw &&
    !tagRaw &&
    requestedProviders.length === 0
  ) {
    const rbStations = await fetchRadioBrowserStations({
      countryCode: normalizedCountry,
      strictAdFree: false,
      limit: 24,
    }).catch(() => []);

    const curatedForCountry = [...getCuratedZeroAdStations(), ...getRadioParadiseStations()].filter(
      (s) => s.providerId !== 'soundscape' && s.countryCode?.toUpperCase() === normalizedCountry,
    );

    const candidates = dedupeStationsByIdAndName([
      ...rbStations,
      ...(normalizedCountry === 'RO' ? getRomaniaFallbackStations() : []),
      ...curatedForCountry,
    ]).slice(0, 24);

    const onlineStations = (await filterOnlineStations(candidates, { timeoutMs: 2200 })).slice(0, 16);

    return NextResponse.json(
      {
        stations: onlineStations,
        count: onlineStations.length,
        country: normalizedCountry,
        preset: null,
        strictAdFree: false,
      },
      {
        status: 200,
        headers: {
          'Cache-Control':
            onlineStations.length > 0
              ? 'public, s-maxage=300, stale-while-revalidate=600'
              : 'no-store',
        },
      },
    );
  }

  const wantsProvider = (id: ProviderId): boolean =>
    requestedProviders.length === 0 || requestedProviders.includes(id);

  const shouldIncludeRadioBrowser =
    Boolean(countryRaw) ||
    requestedProviders.includes('radiobrowser') ||
    (!strictAdFree && Boolean(queryRaw));

  const wantsSomaFm = wantsProvider('somafm') && !countryRaw;

  const [somaStations, radioBrowserStations] = await Promise.all([
    wantsSomaFm
      ? fetchSomaFmStations().catch(() => getSomaFmFallbackStations())
      : Promise.resolve<Station[]>([]),
    shouldIncludeRadioBrowser
      ? fetchRadioBrowserStations({
          countryCode: countryRaw || undefined,
          search: queryRaw || undefined,
          strictAdFree,
          limit: 40,
        })
          .then((list) => {
            if (list.length > 0) return list;
            return countryRaw === 'RO' || requestedProviders.includes('radiobrowser')
              ? getRomaniaFallbackStations()
              : [];
          })
          .catch(() =>
            countryRaw === 'RO' || requestedProviders.includes('radiobrowser')
              ? getRomaniaFallbackStations()
              : [],
          )
      : Promise.resolve<Station[]>([]),
  ]);

  const combined: Station[] = [];

  if (!countryRaw) {
    if (wantsProvider('soundscape')) {
      combined.push(...getSoundscapeStations());
    }
    if (wantsProvider('radioparadise')) {
      combined.push(...getRadioParadiseStations());
    }
    if (wantsSomaFm) {
      combined.push(...(somaStations.length > 0 ? somaStations : getSomaFmFallbackStations()));
    }
    const curatedZeroAd = getCuratedZeroAdStations().filter((s) => wantsProvider(s.providerId));
    combined.push(...curatedZeroAd);
  }

  if (shouldIncludeRadioBrowser) {
    combined.push(...radioBrowserStations);
  }

  let stations = dedupeStationsById(combined);

  if (requestedProviders.length > 0) {
    const allowed = new Set<ProviderId>(requestedProviders);
    stations = stations.filter((station) => allowed.has(station.providerId));
  }

  if (countryRaw) {
    stations = stations.filter(
      (station) =>
        station.countryCode?.toUpperCase() === countryRaw ||
        station.providerId === 'radiobrowser',
    );
  }

  if (strictAdFree) {
    const allowCuratedProtected =
      Boolean(countryRaw) || requestedProviders.includes('radiobrowser');
    stations = stations.filter((station) => {
      if (
        station.adFreeTier === 'verified_zero_ads' ||
        station.adFreeTier === 'royalty_free_safe'
      ) {
        return true;
      }
      if (allowCuratedProtected && station.adFreeTier === 'curated_protected') {
        return true;
      }
      return false;
    });
  }

  if (preset) {
    stations = applyPresetFilter(stations, preset);
  }

  if (queryRaw) {
    const qLower = queryRaw.toLowerCase();
    stations = stations.filter((station) => matchesSearchQuery(station, qLower));
  }

  stations = await filterOnlineStations(stations);

  try {
    const hiddenIds = await getStationFeedbackStore().store.getPermanentlyHiddenStationIds();
    if (hiddenIds.size > 0) {
      stations = stations.filter((station) => !hiddenIds.has(station.id));
    }
  } catch {
    // Feedback store errors must never break station listing.
  }

  return NextResponse.json(
    {
      stations,
      count: stations.length,
      preset,
      strictAdFree,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
