import { classifyAdFreeTier } from '../ad-classifier';
import type { AudioCodec, Station, StreamProtocol } from '../types';

const RADIO_BROWSER_MIRRORS: readonly string[] = [
  'https://de1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
  'https://at1.api.radio-browser.info',
];

const ROMANIA_FALLBACK_STATIONS: readonly Station[] = [
  {
    id: 'radiobrowser:ro-cultural',
    providerId: 'radiobrowser',
    remoteId: 'ro-cultural',
    slug: 'radio-romania-cultural',
    name: 'Radio România Cultural',
    brandName: 'Societatea Română de Radiodifuziune',
    description: 'Post public cultural din România — muzică clasică, jazz, teatru radiofonic și cultură.',
    countryCode: 'RO',
    adFreeTier: 'curated_protected',
    tags: ['romania', 'cultural', 'public radio', 'classical', 'jazz'],
    moods: ['calm', 'focus', 'discovery'],
    accentPrimary: '#2563EB',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.radioromaniacultural.ro',
    streams: [
      {
        url: 'https://stream4.srr.ro:8443/romania-cultural',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 96,
        label: 'AAC 96 kbps',
      },
    ],
  },
  {
    id: 'radiobrowser:ro-muzical',
    providerId: 'radiobrowser',
    remoteId: 'ro-muzical',
    slug: 'radio-romania-muzical',
    name: 'Radio România Muzical',
    brandName: 'Societatea Română de Radiodifuziune',
    description: 'Singurul post românesc dedicat exclusiv muzicii clasice și de jazz.',
    countryCode: 'RO',
    adFreeTier: 'curated_protected',
    tags: ['romania', 'classical', 'jazz', 'public radio', 'cultural'],
    moods: ['calm', 'focus', 'sleep'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.romania-muzical.ro',
    streams: [
      {
        url: 'https://stream4.srr.ro:8443/romania-muzical',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 96,
        label: 'AAC 96 kbps',
      },
    ],
  },
  {
    id: 'radiobrowser:ro-antena-satelor',
    providerId: 'radiobrowser',
    remoteId: 'ro-antena-satelor',
    slug: 'radio-romania-antena-satelor',
    name: 'Radio România Antena Satelor',
    brandName: 'Societatea Română de Radiodifuziune',
    description: 'Post public național dedicat folclorului românesc autentic și culturii rurale.',
    countryCode: 'RO',
    adFreeTier: 'curated_protected',
    tags: ['romania', 'folk', 'traditional', 'public radio', 'cultural'],
    moods: ['warm', 'morning', 'nostalgia'],
    accentPrimary: '#10B981',
    accentSecondary: '#064E3B',
    externalWebUrl: 'https://www.antenasatelor.ro',
    streams: [
      {
        url: 'https://stream4.srr.ro:8443/antena-satelor',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 128,
        label: 'AAC 128 kbps',
      },
    ],
  },
  {
    id: 'radiobrowser:ro-actualitati',
    providerId: 'radiobrowser',
    remoteId: 'ro-actualitati',
    slug: 'radio-romania-actualitati',
    name: 'Radio România Actualități',
    brandName: 'Societatea Română de Radiodifuziune',
    description: 'Post public național de știri, dezbateri și muzică din România.',
    countryCode: 'RO',
    adFreeTier: 'curated_protected',
    tags: ['romania', 'news', 'public radio', 'talk'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    externalWebUrl: 'https://www.romania-actualitati.ro',
    streams: [
      {
        url: 'https://stream4.srr.ro:8443/romania-actualitati',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  },
  {
    id: 'radiobrowser:ro-guerrilla',
    providerId: 'radiobrowser',
    remoteId: 'ro-guerrilla',
    slug: 'radio-guerrilla',
    name: 'Radio Guerrilla',
    brandName: 'Radio Guerrilla',
    description: 'Alternative, indie, rock și emisiuni culturale din București (post comercial — protejat de Ad-Shield).',
    countryCode: 'RO',
    adFreeTier: 'unverified_commercial',
    tags: ['romania', 'alternative', 'indie', 'rock', 'commercial'],
    accentPrimary: '#6366F1',
    accentSecondary: '#0F172A',
    externalWebUrl: 'https://www.guerrillaradio.ro',
    streams: [
      {
        url: 'https://live.guerrillaradio.ro:8443/guerrilla.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 128,
        label: 'AAC 128 kbps',
      },
    ],
  },
  {
    id: 'radiobrowser:ro-tananana',
    providerId: 'radiobrowser',
    remoteId: 'ro-tananana',
    slug: 'tananana',
    name: 'Tananana',
    brandName: 'Tananana',
    description: 'Indie, alternative și muzică bună din România.',
    countryCode: 'RO',
    adFreeTier: 'unverified_commercial',
    tags: ['romania', 'indie', 'alternative', 'rock'],
    accentPrimary: '#818CF8',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://tananana.ro',
    streams: [
      {
        url: 'https://live.tananana.ro:8443/stream.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  },
] as const;

export function getRomaniaFallbackStations(): Station[] {
  return ROMANIA_FALLBACK_STATIONS.map((station) => ({
    ...station,
    tags: [...station.tags],
    ...(station.moods ? { moods: [...station.moods] } : {}),
    streams: station.streams.map((stream) => ({ ...stream })),
  }));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readPositiveNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.trunc(value);
  }
  return undefined;
}

function normalizeCodec(rawCodec: string | undefined): AudioCodec {
  const upper = (rawCodec ?? '').toUpperCase();
  if (upper.includes('FLAC')) return 'FLAC';
  if (upper.includes('AAC')) return 'AAC';
  if (upper.includes('MP3')) return 'MP3';
  if (upper.includes('OGG') || upper.includes('OPUS') || upper.includes('VORBIS')) return 'OGG';
  return 'UNKNOWN';
}

function inferProtocol(url: string, hlsFlag: unknown): StreamProtocol {
  if (hlsFlag === 1 || hlsFlag === true || url.toLowerCase().includes('.m3u8')) {
    return 'hls';
  }
  return 'icecast';
}

const RADIO_BROWSER_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapRadioBrowserItemToStation(
  item: unknown,
  options?: { strictAdFree?: boolean },
): Station | null {
  if (!isRecord(item)) {
    return null;
  }
  const uuid = readString(item.stationuuid);
  const name = readString(item.name);
  const resolvedUrl = readString(item.url_resolved);
  const rawUrl = readString(item.url);
  const streamUrl =
    resolvedUrl && resolvedUrl.startsWith('https://')
      ? resolvedUrl
      : rawUrl && rawUrl.startsWith('https://')
        ? rawUrl
        : undefined;
  if (!uuid || !name || !streamUrl) {
    return null;
  }

  const rawTags = readString(item.tags) ?? '';
  const tags = rawTags
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const adFreeTier = classifyAdFreeTier({
    providerId: 'radiobrowser',
    name,
    tags,
    url: streamUrl,
  });

  if (options?.strictAdFree && adFreeTier === 'unverified_commercial') {
    return null;
  }

  const favicon = readString(item.favicon);
  const homepage = readString(item.homepage);
  const countryCode = readString(item.countrycode)?.toUpperCase();
  const bitrateKbps = readPositiveNumber(item.bitrate);
  const codec = normalizeCodec(readString(item.codec));
  const protocol = inferProtocol(streamUrl, item.hls);

  return {
    id: `radiobrowser:${uuid}`,
    providerId: 'radiobrowser',
    remoteId: uuid,
    name,
    countryCode,
    adFreeTier,
    tags,
    ...(favicon && favicon.startsWith('https://') ? { artworkUrl: favicon } : {}),
    ...(homepage && homepage.startsWith('https://') ? { externalWebUrl: homepage } : {}),
    streams: [
      {
        url: streamUrl,
        protocol,
        codec,
        ...(bitrateKbps !== undefined ? { bitrateKbps } : {}),
        label: bitrateKbps ? `${codec} ${bitrateKbps} kbps` : codec,
      },
    ],
  };
}

export async function fetchRadioBrowserStationByUuid(
  rawUuid: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Station | null> {
  if (typeof rawUuid !== 'string') return null;
  const trimmed = rawUuid.trim();
  if (!trimmed) return null;

  const withoutPrefix = trimmed.replace(/^radiobrowser:/i, '').trim();
  if (!withoutPrefix) return null;

  const normalized = trimmed.toLowerCase();
  const strippedLower = withoutPrefix.toLowerCase();
  const fallbackMatch = ROMANIA_FALLBACK_STATIONS.find(
    (s) =>
      s.id.toLowerCase() === normalized ||
      s.remoteId.toLowerCase() === strippedLower ||
      (s.slug && s.slug.toLowerCase() === strippedLower),
  );
  if (fallbackMatch) {
    return {
      ...fallbackMatch,
      tags: [...fallbackMatch.tags],
      ...(fallbackMatch.moods ? { moods: [...fallbackMatch.moods] } : {}),
      streams: fallbackMatch.streams.map((stream) => ({ ...stream })),
    };
  }

  if (!RADIO_BROWSER_UUID_REGEX.test(withoutPrefix)) {
    return null;
  }

  for (const mirror of RADIO_BROWSER_MIRRORS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const url = `${mirror}/json/stations/byuuid/${encodeURIComponent(withoutPrefix)}`;
      const response = await fetchImpl(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'EZ2Listen/1.0',
        },
      });
      if (!response.ok) {
        continue;
      }
      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) {
        continue;
      }
      for (const item of payload) {
        const station = mapRadioBrowserItemToStation(item, { strictAdFree: false });
        if (station) {
          return station;
        }
      }
      return null;
    } catch {
      // Try next Radio Browser mirror.
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}

export async function fetchRadioBrowserStations(
  options?: {
    countryCode?: string;
    tag?: string;
    search?: string;
    limit?: number;
    strictAdFree?: boolean;
  },
  fetchImpl: typeof fetch = fetch,
): Promise<Station[]> {
  const params = new URLSearchParams({
    hidebroken: 'true',
    order: 'clickcount',
    reverse: 'true',
    limit: String(Math.max(1, Math.min(options?.limit ?? 30, 100))),
  });

  if (options?.countryCode) {
    params.set('countrycode', options.countryCode.trim().toUpperCase());
  }
  if (options?.tag) {
    params.set('tag', options.tag.trim().toLowerCase());
  }
  if (options?.search) {
    params.set('name', options.search.trim());
  }

  for (const mirror of RADIO_BROWSER_MIRRORS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      const url = `${mirror}/json/stations/search?${params.toString()}`;
      const response = await fetchImpl(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'EZ2Listen/1.0',
        },
      });

      if (!response.ok) {
        continue;
      }

      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) {
        continue;
      }

      const stations: Station[] = [];
      for (const item of payload) {
        const station = mapRadioBrowserItemToStation(item, options);
        if (station) {
          stations.push(station);
        }
      }

      return stations;
    } catch {
      // Try next Radio Browser mirror.
    } finally {
      clearTimeout(timer);
    }
  }

  if (options?.countryCode?.trim().toUpperCase() === 'RO') {
    const fallback = getRomaniaFallbackStations();
    return options.strictAdFree
      ? fallback.filter((s) => s.adFreeTier !== 'unverified_commercial')
      : fallback;
  }

  return [];
}
