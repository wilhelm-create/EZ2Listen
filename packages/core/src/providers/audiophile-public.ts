import { buildCanonicalTrackKey, normalizeTrackText } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';

const MOTHER_EARTH_STATIONS: readonly Station[] = [
  {
    id: 'motherearth:main',
    providerId: 'motherearth',
    remoteId: 'main',
    slug: 'main',
    name: 'Mother Earth Radio — Main',
    brandName: 'Mother Earth Radio',
    description: 'Audiophile Hi-Res FLAC eclectic vinyl & independent radio from Germany — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['audiophile', 'flac', 'eclectic', 'vinyl', 'ad-free'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://motherearthradio.de',
    streams: [
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth/motherearth.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'Hi-Res FLAC Lossless',
      },
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth/motherearth.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 192,
        label: 'AAC Hi-Fi',
      },
    ],
  },
  {
    id: 'motherearth:klassik',
    providerId: 'motherearth',
    remoteId: 'klassik',
    slug: 'klassik',
    name: 'Mother Earth Klassik',
    brandName: 'Mother Earth Radio',
    description: 'Hi-Res FLAC classical masterpieces curated in Germany with zero ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'audiophile', 'flac', 'calm', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://motherearthradio.de',
    streams: [
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_klassik/motherearth.klassik.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'Hi-Res FLAC Lossless',
      },
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_klassik/motherearth.klassik.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 192,
        label: 'AAC Hi-Fi',
      },
    ],
  },
  {
    id: 'motherearth:instrumental',
    providerId: 'motherearth',
    remoteId: 'instrumental',
    slug: 'instrumental',
    name: 'Mother Earth Instrumental',
    brandName: 'Mother Earth Radio',
    description: 'Hi-Res FLAC instrumental, acoustic, and focus soundtracks with zero commercials.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['instrumental', 'focus', 'audiophile', 'flac', 'ad-free'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    externalWebUrl: 'https://motherearthradio.de',
    streams: [
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_instrumental/motherearth.instrumental.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'Hi-Res FLAC Lossless',
      },
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_instrumental/motherearth.instrumental.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 192,
        label: 'AAC Hi-Fi',
      },
    ],
  },
  {
    id: 'motherearth:jazz',
    providerId: 'motherearth',
    remoteId: 'jazz',
    slug: 'jazz',
    name: 'Mother Earth Jazz',
    brandName: 'Mother Earth Radio',
    description: 'Hi-Res FLAC jazz records mastered for audiophile listening — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'audiophile', 'flac', 'vinyl', 'ad-free'],
    accentPrimary: '#6366F1',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://motherearthradio.de',
    streams: [
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_jazz/motherearth.jazz.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'Hi-Res FLAC Lossless',
      },
      {
        url: 'https://motherearth.streamserver24.com/listen/motherearth_jazz/motherearth.jazz.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 192,
        label: 'AAC Hi-Fi',
      },
    ],
  },
] as const;

const AUDIOPHILE_PUBLIC_NETWORKS: readonly Station[] = [
  {
    id: 'jbradio2:main',
    providerId: 'jbradio2',
    remoteId: 'main',
    slug: 'main',
    name: 'JB Radio-2 — Audiophile Eclectic',
    brandName: 'JB Radio-2',
    description: 'Canadian lossless FLAC & AAC 320k eclectic music radio — 0% ads, 0% talk.',
    countryCode: 'CA',
    adFreeTier: 'verified_zero_ads',
    tags: ['eclectic', 'audiophile', 'flac', 'rock', 'jazz', 'ad-free'],
    accentPrimary: '#2563EB',
    accentSecondary: '#172554',
    externalWebUrl: 'https://jb-radio.net',
    streams: [
      {
        url: 'https://maggie.torontocast.com:8076/flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'FLAC Lossless',
      },
      {
        url: 'https://maggie.torontocast.com:8076/aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 320,
        label: 'AAC 320 kbps',
      },
    ],
  },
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
    accentPrimary: '#06B6D4',
    accentSecondary: '#164E63',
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
    ...MOTHER_EARTH_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...AUDIOPHILE_PUBLIC_NETWORKS.map((s) => ({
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
