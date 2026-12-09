import { buildCanonicalTrackKey, normalizeTrackText } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';

interface RadioParadiseChannelDef {
  id: string;
  remoteId: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  accentPrimary: string;
  accentSecondary: string;
  flacPath: string;
  aac320Path: string;
  aac128Path: string;
}

const RP_CHANNELS: readonly RadioParadiseChannelDef[] = [
  {
    id: 'radioparadise:main',
    remoteId: '0',
    slug: 'main',
    name: 'Radio Paradise — Main Mix',
    description: 'Eclectic blend of modern & classic rock, world music, electronica, and jazz — 100% listener-supported.',
    tags: ['eclectic', 'rock', 'indie', 'flac', 'ad-free'],
    accentPrimary: '#2563EB',
    accentSecondary: '#1E3A8A',
    flacPath: 'flac',
    aac320Path: 'aac-320',
    aac128Path: 'aac-128',
  },
  {
    id: 'radioparadise:mellow',
    remoteId: '1',
    slug: 'mellow',
    name: 'Radio Paradise — Mellow Mix',
    description: 'Laid-back, acoustic, ambient, and chilled eclectic selections in lossless FLAC.',
    tags: ['mellow', 'chill', 'acoustic', 'flac', 'ad-free'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    flacPath: 'mellow-flac',
    aac320Path: 'mellow-320',
    aac128Path: 'mellow-128',
  },
  {
    id: 'radioparadise:rock',
    remoteId: '2',
    slug: 'rock',
    name: 'Radio Paradise — Rock Mix',
    description: 'Heavier guitar-driven rock, indie, alternative, and classic tracks without commercials.',
    tags: ['rock', 'alternative', 'classic-rock', 'flac', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#312E81',
    flacPath: 'rock-flac',
    aac320Path: 'rock-320',
    aac128Path: 'rock-128',
  },
  {
    id: 'radioparadise:global',
    remoteId: '3',
    slug: 'global',
    name: 'Radio Paradise — Global Mix',
    description: 'World music, Afrobeat, Latin grooves, and global eclectic discoveries in FLAC.',
    tags: ['world', 'global', 'groove', 'flac', 'ad-free'],
    accentPrimary: '#7DD3FC',
    accentSecondary: '#1E3A8A',
    flacPath: 'global-flac',
    aac320Path: 'global-320',
    aac128Path: 'global-128',
  },
  {
    id: 'radioparadise:beyond',
    remoteId: '5',
    slug: 'beyond',
    name: 'Radio Paradise — Beyond',
    description: 'Adventurous jazz, experimental, fusion, and improvisational soundscapes.',
    tags: ['jazz', 'experimental', 'fusion', 'flac', 'ad-free'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
    flacPath: 'beyond-flac',
    aac320Path: 'beyond-320',
    aac128Path: 'beyond-128',
  },
  {
    id: 'radioparadise:serenity',
    remoteId: '4',
    slug: 'serenity',
    name: 'Radio Paradise — Serenity',
    description: 'Peaceful ambient, neo-classical, and meditative instrumentals for rest and focus.',
    tags: ['ambient', 'calm', 'sleep', 'flac', 'ad-free'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#172554',
    flacPath: 'serenity-flac',
    aac320Path: 'serenity-320',
    aac128Path: 'serenity-128',
  },
] as const;

export function getRadioParadiseStations(): Station[] {
  return RP_CHANNELS.map((ch) => ({
    id: ch.id,
    providerId: 'radioparadise',
    remoteId: ch.remoteId,
    slug: ch.slug,
    name: ch.name,
    brandName: 'Radio Paradise',
    description: ch.description,
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: [...ch.tags],
    accentPrimary: ch.accentPrimary,
    accentSecondary: ch.accentSecondary,
    externalWebUrl: 'https://radioparadise.com',
    streams: [
      {
        url: `https://stream.radioparadise.com/${ch.flacPath}`,
        protocol: 'icecast',
        codec: 'FLAC',
        bitrateKbps: 1000,
        label: 'FLAC Lossless',
      },
      {
        url: `https://stream.radioparadise.com/${ch.aac320Path}`,
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 320,
        label: 'AAC 320 kbps',
      },
      {
        url: `https://stream.radioparadise.com/${ch.aac128Path}`,
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 128,
        label: 'AAC 128 kbps',
      },
    ],
  }));
}

function resolveChannel(channelId: string): RadioParadiseChannelDef | undefined {
  const normalized = channelId.trim().toLowerCase().replace(/^radioparadise:/, '');
  return RP_CHANNELS.find(
    (ch) => ch.slug === normalized || ch.remoteId === normalized || ch.id === channelId.trim().toLowerCase(),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readYear(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 1900 && value <= 2100) {
    return Math.trunc(value);
  }
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed >= 1900 && parsed <= 2100) {
      return parsed;
    }
  }
  return undefined;
}

export async function fetchRadioParadiseNowPlaying(
  channelId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  const channel = resolveChannel(channelId) ?? RP_CHANNELS[0];
  if (!channel) {
    return null;
  }

  try {
    const url = `https://api.radioparadise.com/api/now_playing?chan=${encodeURIComponent(channel.remoteId)}`;
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload)) {
      return null;
    }

    const artist = normalizeTrackText(readString(payload.artist) ?? '');
    const title = normalizeTrackText(readString(payload.title) ?? '');
    if (!title && !artist) {
      return null;
    }

    const album = readString(payload.album);
    const releaseYear = readYear(payload.year);
    const artworkUrl =
      readString(payload.cover_large) ??
      readString(payload.cover_med) ??
      readString(payload.cover);
    const rawStreamTitle = artist && title ? `${artist} - ${title}` : title || artist;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle,
      ...(album ? { album } : {}),
      ...(releaseYear !== undefined ? { releaseYear } : {}),
      ...(artworkUrl ? { artworkUrl: artworkUrl.replace(/^http:\/\//i, 'https://') } : {}),
      stationId: channel.id,
      stationName: channel.name,
      providerId: 'radioparadise',
      startedAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
