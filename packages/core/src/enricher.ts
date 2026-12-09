import { normalizeTrackText } from './track-parser';
import type { LyricsApiResponse } from './types';

interface ItunesSearchResultItem {
  artistName?: unknown;
  trackName?: unknown;
  collectionName?: unknown;
  artworkUrl100?: unknown;
  previewUrl?: unknown;
  trackViewUrl?: unknown;
  releaseDate?: unknown;
}

interface ItunesSearchResponse {
  results?: unknown;
}

interface LrclibResponse {
  plainLyrics?: unknown;
  syncedLyrics?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function upgradeArtworkUrl(url: string): string {
  const httpsUrl = url.replace(/^http:\/\//i, 'https://');
  return httpsUrl.replace(/100x100bb/i, '600x600bb');
}

function parseReleaseYear(releaseDate: string | undefined): number | undefined {
  if (!releaseDate) {
    return undefined;
  }
  const match = /^(\d{4})/.exec(releaseDate);
  if (!match) {
    return undefined;
  }
  const year = Number.parseInt(match[1] ?? '', 10);
  return Number.isFinite(year) && year >= 1900 && year <= 2100 ? year : undefined;
}

export async function enrichTrackMetadata(
  artist: string,
  title: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{
  artworkUrl?: string;
  previewUrl?: string;
  appleMusicUrl?: string;
  album?: string;
  releaseYear?: number;
}> {
  const cleanArtist = normalizeTrackText(artist);
  const cleanTitle = normalizeTrackText(title);
  const query = [cleanArtist, cleanTitle].filter(Boolean).join(' ').trim();
  if (!query) {
    return {};
  }

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5`;
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {};
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload)) {
      return {};
    }
    const rawResults = (payload as ItunesSearchResponse).results;
    if (!Array.isArray(rawResults) || rawResults.length === 0) {
      return {};
    }

    const candidates = rawResults.filter(isRecord) as ItunesSearchResultItem[];
    if (candidates.length === 0) {
      return {};
    }

    const lowerArtist = cleanArtist.toLowerCase();
    const lowerTitle = cleanTitle.toLowerCase();

    const best =
      candidates.find((item) => {
        const itemArtist = (readString(item.artistName) ?? '').toLowerCase();
        const itemTitle = (readString(item.trackName) ?? '').toLowerCase();
        return (
          (!lowerArtist || itemArtist.includes(lowerArtist) || lowerArtist.includes(itemArtist)) &&
          (!lowerTitle || itemTitle.includes(lowerTitle) || lowerTitle.includes(itemTitle))
        );
      }) ?? candidates[0];

    if (!best) {
      return {};
    }

    const rawArtwork = readString(best.artworkUrl100);
    const previewUrl = readString(best.previewUrl);
    const appleMusicUrl = readString(best.trackViewUrl);
    const album = readString(best.collectionName);
    const releaseYear = parseReleaseYear(readString(best.releaseDate));

    return {
      ...(rawArtwork ? { artworkUrl: upgradeArtworkUrl(rawArtwork) } : {}),
      ...(previewUrl ? { previewUrl } : {}),
      ...(appleMusicUrl ? { appleMusicUrl } : {}),
      ...(album ? { album } : {}),
      ...(releaseYear !== undefined ? { releaseYear } : {}),
    };
  } catch {
    return {};
  }
}

export async function fetchLrclibLyrics(
  artist: string,
  title: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LyricsApiResponse> {
  const cleanArtist = normalizeTrackText(artist);
  const cleanTitle = normalizeTrackText(title);

  if (!cleanArtist || !cleanTitle) {
    return {
      artist: cleanArtist,
      title: cleanTitle,
      source: 'none',
    };
  }

  try {
    const params = new URLSearchParams({
      artist_name: cleanArtist,
      track_name: cleanTitle,
    });
    const url = `https://lrclib.net/api/get?${params.toString()}`;
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return {
        artist: cleanArtist,
        title: cleanTitle,
        source: 'none',
      };
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload)) {
      return {
        artist: cleanArtist,
        title: cleanTitle,
        source: 'none',
      };
    }

    const data = payload as LrclibResponse;
    const plainLyrics = readString(data.plainLyrics);
    const syncedLyrics = readString(data.syncedLyrics);

    if (!plainLyrics && !syncedLyrics) {
      return {
        artist: cleanArtist,
        title: cleanTitle,
        source: 'none',
      };
    }

    return {
      artist: cleanArtist,
      title: cleanTitle,
      ...(plainLyrics ? { plainLyrics } : {}),
      ...(syncedLyrics ? { syncedLyrics } : {}),
      source: 'lrclib',
    };
  } catch {
    return {
      artist: cleanArtist,
      title: cleanTitle,
      source: 'none',
    };
  }
}
