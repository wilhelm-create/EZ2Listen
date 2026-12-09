import { buildCanonicalTrackKey, normalizeTrackText } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';

const RONDO_STATIONS: readonly Station[] = [
  {
    id: 'rondo:klasu-pro',
    providerId: 'rondo',
    remoteId: 'klasu-pro',
    slug: 'klasu-pro',
    name: 'Rondo Classic Klasu Pro',
    brandName: 'Rondo Classic',
    description: 'Lossless FLAC classical, baroque, and chamber recordings from Finland — 0% ads.',
    countryCode: 'FI',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'audiophile', 'flac', 'piano', 'calm', 'ad-free'],
    accentPrimary: '#60A5FA',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://rondo.fi',
    streams: [
      {
        url: 'https://iradio.fi/klasupro.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'FLAC Lossless',
      },
      {
        url: 'https://iradio.fi/klasu.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'FLAC Mirror',
      },
    ],
  },
] as const;

const FLUXFM_STATIONS: readonly Station[] = [
  {
    id: 'fluxfm:chillhop',
    providerId: 'fluxfm',
    remoteId: 'chillhop',
    slug: 'chillhop',
    name: 'FluxFM — Chillhop',
    brandName: 'FluxFM Berlin',
    description: 'Warm chillhop beats, lo-fi grooves, and downtempo instrumentals at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['chill', 'chillhop', 'lofi', 'beats', 'focus', 'ad-free'],
    accentPrimary: '#818CF8',
    accentSecondary: '#3730A3',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/chillhop/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:lofi',
    providerId: 'fluxfm',
    remoteId: 'lofi',
    slug: 'lofi',
    name: 'FluxFM — Lo-Fi Focus',
    brandName: 'FluxFM Berlin',
    description: 'Soft study beats and mellow lo-fi soundtracks for deep work & travel — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['lofi', 'lo-fi', 'focus', 'study', 'chill', 'ad-free'],
    accentPrimary: '#A78BFA',
    accentSecondary: '#4C1D95',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/lofi/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:jazzradio',
    providerId: 'fluxfm',
    remoteId: 'jazzradio',
    slug: 'jazzradio',
    name: 'FluxFM — Jazzradio',
    brandName: 'FluxFM Berlin',
    description: 'Curated modern jazz, soul-jazz, and lounge classics at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'lounge', 'soul', 'chill', 'ad-free'],
    accentPrimary: '#F472B6',
    accentSecondary: '#831843',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/jazzradio/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:neoklassik',
    providerId: 'fluxfm',
    remoteId: 'neoklassik',
    slug: 'neoklassik',
    name: 'FluxFM — Neo-Klassik',
    brandName: 'FluxFM Berlin',
    description: 'Modern piano, ambient strings, and contemporary classical calm at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'piano', 'neoclassical', 'calm', 'sleep', 'ad-free'],
    accentPrimary: '#7DD3FC',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/neoklassik/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
] as const;

const PUBLIC_NONPROFIT_NETWORKS: readonly Station[] = [
  {
    id: 'kexp:seattle',
    providerId: 'kexp',
    remoteId: 'seattle',
    slug: 'seattle',
    name: 'KEXP 90.3 FM Seattle',
    brandName: 'KEXP',
    description: 'Non-profit listener-powered Seattle music discovery radio — 0% commercial spots.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['indie', 'alternative', 'eclectic', 'discovery', 'live', 'ad-free'],
    accentPrimary: '#F472B6',
    accentSecondary: '#4C1D95',
    externalWebUrl: 'https://www.kexp.org',
    streams: [
      {
        url: 'https://kexp.streamguys1.com/kexp160.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 160,
        label: 'AAC 160 kbps',
      },
      {
        url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  },
  {
    id: 'wqxr:classical',
    providerId: 'wqxr',
    remoteId: 'classical',
    slug: 'classical',
    name: 'WQXR New York Public Classical',
    brandName: 'WQXR',
    description: 'New York Public Radio classical music stream — listener-supported with zero ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'public-radio', 'orchestral', 'calm', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.wqxr.org',
    streams: [
      {
        url: 'https://stream.wqxr.org/wqxr-web',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3/AAC Web Stream',
      },
    ],
  },
  {
    id: 'dublab:la',
    providerId: 'dublab',
    remoteId: 'la',
    slug: 'la',
    name: 'dublab Los Angeles',
    brandName: 'dublab',
    description: 'Non-profit Los Angeles radio exploring chill, soul, ambient, and future roots — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['chill', 'soul', 'ambient', 'electronic', 'eclectic', 'ad-free'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://www.dublab.com',
    streams: [
      {
        url: 'https://dublab.out.airtime.pro/dublab_a',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 192,
        label: 'MP3 192 kbps',
      },
    ],
  },
] as const;

export function getAudiophilePublicStations(): Station[] {
  return [
    ...RONDO_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...FLUXFM_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...PUBLIC_NONPROFIT_NETWORKS.map((s) => ({
      ...s,
      tags: [...s.tags],
      streams: [...s.streams],
    })),
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

export async function fetchKexpNowPlaying(
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  try {
    const response = await fetchImpl('https://api.kexp.org/v2/plays/?format=json&limit=1', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.results) || payload.results.length === 0) {
      return null;
    }

    const latest = payload.results[0];
    if (!isRecord(latest)) {
      return null;
    }

    const playType = readString(latest.play_type)?.toLowerCase();
    if (playType === 'airbreak') {
      return null;
    }

    const artist = normalizeTrackText(readString(latest.artist) ?? '');
    const title = normalizeTrackText(readString(latest.song) ?? '');
    if (!artist && !title) {
      return null;
    }

    const album = readString(latest.album);
    const rawArtwork = readString(latest.image_uri) ?? readString(latest.thumbnail_uri);
    const artworkUrl = rawArtwork ? rawArtwork.replace(/^http:\/\//i, 'https://') : undefined;
    const releaseDate = readString(latest.release_date);
    const parsedYear = releaseDate ? Number.parseInt(releaseDate.slice(0, 4), 10) : Number.NaN;
    const releaseYear =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
        ? parsedYear
        : undefined;

    const rawStreamTitle = artist && title ? `${artist} - ${title}` : title || artist;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle,
      ...(album ? { album } : {}),
      ...(releaseYear !== undefined ? { releaseYear } : {}),
      ...(artworkUrl ? { artworkUrl } : {}),
      stationId: 'kexp:seattle',
      stationName: 'KEXP 90.3 FM Seattle',
      providerId: 'kexp',
      startedAtIso: readString(latest.airdate) ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
