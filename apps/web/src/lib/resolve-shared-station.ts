import type { Metadata } from 'next';
import {
  buildShareableMixUrl,
  fetchRadioBrowserStationByUuid,
  fetchSomaFmStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  parseMixRecipeParams,
  sanitizeMixStationId,
  type NowPlayingTrack,
  type Station,
} from '@ez2listen/core';
import { absoluteSiteUrl, formatTemplate, type Locale } from './i18n/locales';
import { buildLocalizedMetadata } from './i18n/metadata';
import { getListenTogetherCopy } from './listen-together-copy';
import { fetchLiveNowPlaying } from './now-playing-fetcher';
import { parseExtendedWelcomePreset, parseSoundscapeParam } from './web-store';

export function matchStationInList(
  stations: readonly Station[],
  rawParam: string,
): Station | null {
  const sanitized = sanitizeMixStationId(rawParam);
  if (!sanitized) return null;

  const targetLower = sanitized.toLowerCase();
  const hasColon = targetLower.includes(':');
  const soundscapeCandidate = hasColon ? null : `soundscape:${targetLower}`;

  // First pass: exact canonical station ID match (prevents slug collisions like swiss:jazz vs fip:jazz)
  const exactIdMatch = stations.find((station) => {
    const idLower = station.id.toLowerCase();
    return (
      idLower === targetLower ||
      (soundscapeCandidate !== null && idLower === soundscapeCandidate)
    );
  });
  if (exactIdMatch) {
    return exactIdMatch;
  }

  // Second pass: fallback to remoteId or slug match
  return (
    stations.find((station) => {
      const remoteLower = station.remoteId.toLowerCase();
      const slugLower = station.slug?.toLowerCase();
      return (
        remoteLower === targetLower ||
        (slugLower !== undefined && slugLower === targetLower)
      );
    }) ?? null
  );
}

export interface ResolveSharedStationOptions {
  knownStations?: readonly Station[];
  lobbySafeOnly?: boolean;
  fetchImpl?: typeof fetch;
}

export async function resolveSharedStation(
  rawParam: string | null | undefined,
  options?: ResolveSharedStationOptions,
): Promise<Station | null> {
  if (!rawParam) return null;
  const cleanParam = sanitizeMixStationId(rawParam);
  if (!cleanParam) return null;

  const lobbySafeOnly = options?.lobbySafeOnly === true;
  const filterAllowed = (station: Station | null): Station | null => {
    if (!station) return null;
    if (lobbySafeOnly && station.lobbySafe !== true) return null;
    return station;
  };

  if (options?.knownStations && options.knownStations.length > 0) {
    const knownMatch = filterAllowed(matchStationInList(options.knownStations, cleanParam));
    if (knownMatch) return knownMatch;
  }

  const localCatalog: Station[] = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getCuratedZeroAdStations(),
    ...getRomaniaFallbackStations(),
    ...getSomaFmFallbackStations(),
  ];

  const localMatch = filterAllowed(matchStationInList(localCatalog, cleanParam));
  if (localMatch) return localMatch;

  if (lobbySafeOnly) {
    return null;
  }

  const lower = cleanParam.toLowerCase();
  const shouldCheckSoma = lower.startsWith('somafm:') || !lower.includes(':');
  if (shouldCheckSoma) {
    const somaStations = await fetchSomaFmStations().catch(() => []);
    const somaMatch = filterAllowed(matchStationInList(somaStations, cleanParam));
    if (somaMatch) return somaMatch;
  }

  const rbStation = await fetchRadioBrowserStationByUuid(cleanParam, options?.fetchImpl).catch(
    () => null,
  );
  return filterAllowed(rbStation);
}

export async function fetchSharedStationNowPlayingFast(
  station: Station,
  timeoutMs = 1100,
): Promise<NowPlayingTrack | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), Math.max(100, timeoutMs));
    });
    const fetchPromise = fetchLiveNowPlaying({
      stationId: station.id,
      providerId: station.providerId,
      streamUrl: station.streams[0]?.url,
      stationName: station.name,
    })
      .then((result) => {
        if (!result || result.isAdBreak || !result.track?.title?.trim()) {
          return null;
        }
        return result.track;
      })
      .catch(() => null);

    return await Promise.race([fetchPromise, timeoutPromise]);
  } catch {
    return null;
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export interface SharedStationMetadataSearchParams {
  station?: string;
  soundscape?: string;
  preset?: string;
  mix?: string;
  overlay?: string;
  recipe?: string;
  together?: string;
}

export async function buildSharedStationMetadata(
  locale: Locale,
  searchParams: SharedStationMetadataSearchParams,
): Promise<Metadata> {
  const base = buildLocalizedMetadata(locale, '');
  const isLobbySafe = parseExtendedWelcomePreset(searchParams.preset) === 'lobby-safe';
  const parsedSoundscape = parseSoundscapeParam(searchParams.soundscape);
  const parsedRecipe = parseMixRecipeParams({
    mix: searchParams.mix,
    station: searchParams.station,
    overlay: searchParams.overlay,
    recipe: searchParams.recipe,
  });

  const stationKey = parsedSoundscape ? `soundscape:${parsedSoundscape}` : parsedRecipe.stationId;
  if (!stationKey) {
    return base;
  }

  const sharedStation = await resolveSharedStation(stationKey, {
    lobbySafeOnly: isLobbySafe,
  });
  if (!sharedStation) {
    return base;
  }

  const liveTrack = await fetchSharedStationNowPlayingFast(sharedStation, 1000);
  const copy = getListenTogetherCopy(locale);
  const stationShareId = sharedStation.id;
  const title = formatTemplate(copy.ogTitleTemplate, { station: sharedStation.name });
  const trackText = liveTrack?.title
    ? liveTrack.artist
      ? `${liveTrack.artist} — ${liveTrack.title}`
      : liveTrack.title
    : '';
  const description = trackText
    ? formatTemplate(copy.ogDescWithTrack, {
        track: trackText,
        station: sharedStation.name,
      })
    : formatTemplate(copy.ogDescStationOnly, {
        station: sharedStation.name,
      });

  const sharePageUrl = buildShareableMixUrl({
    baseUrl: absoluteSiteUrl(locale, ''),
    stationId: stationShareId,
    lobbySafe: isLobbySafe,
    together: !isLobbySafe,
  });
  const ogImageUrl = `/api/og/listen-together?station=${encodeURIComponent(
    stationShareId,
  )}&locale=${encodeURIComponent(locale)}`;

  return {
    ...base,
    title: {
      absolute: title,
    },
    description,
    openGraph: {
      ...base.openGraph,
      title,
      description,
      url: sharePageUrl,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      ...base.twitter,
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
