import { buildCanonicalTrackKey, normalizeTrackText } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';

interface SomaFmChannelSeed {
  id: string;
  name: string;
  description: string;
  tags: string[];
  accentPrimary: string;
  accentSecondary: string;
}

const SOMAFM_FALLBACK_SEEDS: readonly SomaFmChannelSeed[] = [
  {
    id: 'groovesalad',
    name: 'SomaFM — Groove Salad',
    description: 'A nicely chilled plate of ambient/downtempo beats and grooves.',
    tags: ['ambient', 'downtempo', 'chill', 'ad-free'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
  },
  {
    id: 'dronezone',
    name: 'SomaFM — Drone Zone',
    description: 'Served best chilled, safe with most medications. Atmospheric textures with minimal beats.',
    tags: ['ambient', 'drone', 'sleep', 'focus', 'ad-free'],
    accentPrimary: '#1D4ED8',
    accentSecondary: '#0F172A',
  },
  {
    id: 'defcon',
    name: 'SomaFM — DEF CON Radio',
    description: 'Music for hacking. The DEF CON year-round channel for deep focus and coding.',
    tags: ['electronic', 'coding', 'focus', 'cyberpunk', 'ad-free'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
  },
  {
    id: 'sonicuniverse',
    name: 'SomaFM — Sonic Universe',
    description: 'Transcending the world of jazz with eclectic, avant-garde takes on tradition.',
    tags: ['jazz', 'nu-jazz', 'eclectic', 'ad-free'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
  },
  {
    id: 'spacestation',
    name: 'SomaFM — Space Station Soma',
    description: 'Tune in, turn on, space out. Spaced-out ambient and mid-tempo electronica.',
    tags: ['space', 'ambient', 'electronic', 'ad-free'],
    accentPrimary: '#2563EB',
    accentSecondary: '#172554',
  },
  {
    id: 'lush',
    name: 'SomaFM — Lush',
    description: 'Sensuous and mellow female vocals, mostly with an electronic influence.',
    tags: ['chill', 'vocals', 'downtempo', 'ad-free'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#3B0764',
  },
  {
    id: 'secretagent',
    name: 'SomaFM — Secret Agent',
    description: 'The soundtrack for your stylish, mysterious, dangerous life. Lounge & downtempo.',
    tags: ['lounge', 'downtempo', 'cinematic', 'ad-free'],
    accentPrimary: '#475569',
    accentSecondary: '#0F172A',
  },
  {
    id: 'deepspaceone',
    name: 'SomaFM — Deep Space One',
    description: 'Deep ambient electronic, experimental and space music for exploring inner & outer space.',
    tags: ['space', 'deep-ambient', 'sleep', 'ad-free'],
    accentPrimary: '#0284C7',
    accentSecondary: '#082F49',
  },
  {
    id: 'beatblender',
    name: 'SomaFM — Beat Blender',
    description: 'A late night blend of deep-house and downtempo chill.',
    tags: ['deep-house', 'downtempo', 'chill', 'ad-free'],
    accentPrimary: '#818CF8',
    accentSecondary: '#312E81',
  },
  {
    id: 'indiepop',
    name: 'SomaFM — Indie Pop Rocks!',
    description: 'New and classic favorite indie pop tracks without commercials.',
    tags: ['indie', 'pop', 'rock', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#312E81',
  },
] as const;

function buildSomaFmStation(input: {
  slug: string;
  name: string;
  description?: string;
  artworkUrl?: string;
  tags: string[];
  accentPrimary?: string;
  accentSecondary?: string;
}): Station {
  return {
    id: `somafm:${input.slug}`,
    providerId: 'somafm',
    remoteId: input.slug,
    slug: input.slug,
    name: input.name,
    brandName: 'SomaFM',
    description: input.description,
    artworkUrl: input.artworkUrl,
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: input.tags,
    accentPrimary: input.accentPrimary ?? '#3B82F6',
    accentSecondary: input.accentSecondary ?? '#1E3A8A',
    externalWebUrl: `https://somafm.com/${input.slug}/`,
    streams: [
      {
        url: `https://ice1.somafm.com/${input.slug}-128-aac`,
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 128,
        label: 'AAC 128 kbps',
      },
      {
        url: `https://ice4.somafm.com/${input.slug}-128-aac`,
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 128,
        label: 'AAC 128 kbps (Mirror)',
      },
      {
        url: `https://ice2.somafm.com/${input.slug}-128-mp3`,
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  };
}

export function getSomaFmFallbackStations(): Station[] {
  return SOMAFM_FALLBACK_SEEDS.map((seed) =>
    buildSomaFmStation({
      slug: seed.id,
      name: seed.name,
      description: seed.description,
      tags: [...seed.tags],
      accentPrimary: seed.accentPrimary,
      accentSecondary: seed.accentSecondary,
    }),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

export async function fetchSomaFmStations(fetchImpl: typeof fetch = fetch): Promise<Station[]> {
  try {
    const response = await fetchImpl('https://somafm.com/channels.json', {
      headers: {
        Accept: 'application/json',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    if (!response.ok) {
      return getSomaFmFallbackStations();
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.channels)) {
      return getSomaFmFallbackStations();
    }

    const stations: Station[] = [];
    for (const raw of payload.channels) {
      if (!isRecord(raw)) {
        continue;
      }
      const slug = readString(raw.id);
      const title = readString(raw.title);
      if (!slug || !title) {
        continue;
      }
      const description = readString(raw.description);
      const genreStr = readString(raw.genre) ?? '';
      const artworkUrl =
        readString(raw.xlimage) ?? readString(raw.largeimage) ?? readString(raw.image);
      const parsedTags = genreStr
        .split(/[|,/]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      stations.push(
        buildSomaFmStation({
          slug,
          name: title.startsWith('SomaFM') ? title : `SomaFM — ${title}`,
          description,
          artworkUrl: artworkUrl?.replace(/^http:\/\//i, 'https://'),
          tags: Array.from(new Set([...parsedTags, 'ad-free'])),
        }),
      );
    }

    return stations.length > 0 ? stations : getSomaFmFallbackStations();
  } catch {
    return getSomaFmFallbackStations();
  }
}

export async function fetchSomaFmNowPlaying(
  channelId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  const slug = channelId.trim().toLowerCase().replace(/^somafm:/, '');
  if (!slug) {
    return null;
  }

  try {
    const url = `https://somafm.com/songs/${encodeURIComponent(slug)}.json`;
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.songs) || payload.songs.length === 0) {
      return null;
    }

    const first = payload.songs[0];
    if (!isRecord(first)) {
      return null;
    }

    const artist = normalizeTrackText(readString(first.artist) ?? '');
    const title = normalizeTrackText(readString(first.title) ?? '');
    if (!artist && !title) {
      return null;
    }

    const album = readString(first.album);
    const seed = SOMAFM_FALLBACK_SEEDS.find((s) => s.id === slug);
    const stationName = seed?.name ?? `SomaFM — ${slug}`;
    const rawStreamTitle = artist && title ? `${artist} - ${title}` : title || artist;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle,
      ...(album ? { album } : {}),
      stationId: `somafm:${slug}`,
      stationName,
      providerId: 'somafm',
      startedAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
