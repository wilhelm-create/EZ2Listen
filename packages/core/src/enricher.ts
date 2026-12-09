import { buildCanonicalTrackKey, normalizeTrackText } from './track-parser';
import type {
  ArtistDiscoveryMatch,
  ArtistDiscoveryTrack,
  LyricsApiResponse,
} from './types';

interface ItunesSearchResultItem {
  artistName?: unknown;
  trackName?: unknown;
  collectionName?: unknown;
  primaryGenreName?: unknown;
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

const KNOWN_PURE_GENRE_TERMS: ReadonlySet<string> = new Set([
  'rock',
  'classic rock',
  'metal',
  'heavy metal',
  'jazz',
  'tango',
  'salsa',
  'bossa nova',
  'latin',
  'flamenco',
  'reggaeton',
  'blues',
  'soul',
  'funk',
  'rnb',
  'r&b',
  'reggae',
  'hiphop',
  'hip-hop',
  'hip hop',
  'rap',
  'afrobeat',
  'punk',
  'country',
  'folk',
  'celtic',
  'house',
  'techno',
  'trance',
  'drum and bass',
  'dnb',
  'ambient',
  'disco',
  'opera',
  'baroque',
  'soundtrack',
  'chanson',
  'gospel',
  '60s',
  '70s',
  '80s',
  '90s',
  'kpop',
  'k-pop',
  'jpop',
  'bollywood',
  'arabic',
  'greek',
  'meditation',
  'classical',
  'piano',
  'lofi',
  'lo-fi',
  'chill',
  'sleep',
  'rain',
  'indie',
  'electronic',
  'synthwave',
  'pop',
  'romania',
]);

const GENRE_TO_RADIO_TAG_RULES: ReadonlyArray<readonly [readonly string[], string]> = [
  [['metal', 'hard rock'], 'metal'],
  [['punk'], 'punk'],
  [['alternative', 'indie'], 'alternative'],
  [['rock'], 'rock'],
  [['jazz'], 'jazz'],
  [['blues'], 'blues'],
  [['hip-hop', 'rap'], 'hiphop'],
  [['r&b', 'soul'], 'soul'],
  [['funk'], 'funk'],
  [['reggae'], 'reggae'],
  [['house'], 'house'],
  [['techno'], 'techno'],
  [['trance'], 'trance'],
  [['electronic', 'dance'], 'electronic'],
  [['classical'], 'classical'],
  [['opera'], 'opera'],
  [['country', 'americana'], 'country'],
  [['folk', 'singer/songwriter'], 'folk'],
  [['salsa'], 'salsa'],
  [['latin', 'urbano'], 'latin'],
  [['k-pop', 'j-pop'], 'kpop'],
  [['soundtrack'], 'soundtrack'],
  [['christian', 'gospel'], 'gospel'],
  [['ambient', 'new age'], 'ambient'],
  [['disco'], 'disco'],
  [['pop'], 'pop'],
];

export function mapArtistGenreToRadioTag(genre: string | undefined): string | undefined {
  if (!genre) {
    return undefined;
  }
  const lower = genre.trim().toLowerCase();
  if (!lower) {
    return undefined;
  }
  for (const [needles, tag] of GENRE_TO_RADIO_TAG_RULES) {
    if (needles.some((needle) => lower.includes(needle))) {
      return tag;
    }
  }
  return undefined;
}

function stripLeadingThe(value: string): string {
  return value.startsWith('the ') ? value.slice(4).trim() : value;
}

export async function searchArtistDiscovery(
  query: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ArtistDiscoveryMatch | null> {
  const cleanQuery = query.trim();
  const qLower = cleanQuery.toLowerCase();
  if (cleanQuery.length < 2 || KNOWN_PURE_GENRE_TERMS.has(qLower)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(cleanQuery)}&media=music&entity=song&limit=12`;
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload)) {
      return null;
    }
    const rawResults = (payload as ItunesSearchResponse).results;
    if (!Array.isArray(rawResults) || rawResults.length === 0) {
      return null;
    }

    const candidates = rawResults.filter(isRecord) as ItunesSearchResultItem[];
    if (candidates.length === 0) {
      return null;
    }

    const qNormalized = stripLeadingThe(qLower);

    // Tier 1: exact artist/band name match (with or without leading "the ")
    let matchedItems = candidates.filter((item) => {
      const artist = readString(item.artistName);
      if (!artist) return false;
      const artistLower = artist.toLowerCase();
      return artistLower === qLower || stripLeadingThe(artistLower) === qNormalized;
    });

    // Tier 2: prefix match when query >= 4 chars and at least 2 tracks belong to top artist
    if (matchedItems.length === 0 && qLower.length >= 4) {
      const groups = new Map<string, ItunesSearchResultItem[]>();
      for (const item of candidates) {
        const artist = readString(item.artistName);
        if (!artist) continue;
        const artistLower = artist.toLowerCase();
        if (
          artistLower.startsWith(qLower) ||
          stripLeadingThe(artistLower).startsWith(qNormalized)
        ) {
          const existing = groups.get(artistLower);
          if (existing) {
            existing.push(item);
          } else {
            groups.set(artistLower, [item]);
          }
        }
      }

      let bestGroup: ItunesSearchResultItem[] | null = null;
      for (const group of groups.values()) {
        if (group.length >= 2 && (!bestGroup || group.length > bestGroup.length)) {
          bestGroup = group;
        }
      }
      if (bestGroup) {
        matchedItems = bestGroup;
      }
    }

    if (matchedItems.length === 0) {
      return null;
    }

    const canonicalName = readString(matchedItems[0]?.artistName);
    if (!canonicalName) {
      return null;
    }

    const genreCounts = new Map<string, number>();
    for (const item of matchedItems) {
      const genre = readString(item.primaryGenreName);
      if (genre) {
        genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
      }
    }

    let dominantGenre = 'Music';
    let maxGenreCount = 0;
    for (const [genre, count] of genreCounts.entries()) {
      if (count > maxGenreCount) {
        maxGenreCount = count;
        dominantGenre = genre;
      }
    }

    const mappedTag = mapArtistGenreToRadioTag(dominantGenre);
    const firstArtwork = matchedItems
      .map((item) => readString(item.artworkUrl100))
      .find((raw): raw is string => Boolean(raw));
    const artworkUrl = firstArtwork ? upgradeArtworkUrl(firstArtwork) : undefined;

    const dedupedTracks = new Map<string, ArtistDiscoveryTrack>();
    for (const item of matchedItems) {
      const trackArtist = readString(item.artistName) ?? canonicalName;
      const trackTitle = readString(item.trackName);
      if (!trackTitle) continue;

      const canonicalKey = buildCanonicalTrackKey(trackArtist, trackTitle);
      const rawArt = readString(item.artworkUrl100);
      const previewUrl = readString(item.previewUrl);
      const appleMusicUrl = readString(item.trackViewUrl);
      const album = readString(item.collectionName);
      const releaseYear = parseReleaseYear(readString(item.releaseDate));

      const nextTrack: ArtistDiscoveryTrack = {
        canonicalKey,
        title: trackTitle,
        artist: trackArtist,
        ...(album ? { album } : {}),
        ...(releaseYear !== undefined ? { releaseYear } : {}),
        ...(rawArt ? { artworkUrl: upgradeArtworkUrl(rawArt) } : {}),
        ...(previewUrl ? { previewUrl } : {}),
        ...(appleMusicUrl ? { appleMusicUrl } : {}),
      };

      const existing = dedupedTracks.get(canonicalKey);
      if (!existing || (!existing.previewUrl && nextTrack.previewUrl)) {
        dedupedTracks.set(canonicalKey, nextTrack);
      }
    }

    const sortedTracks = Array.from(dedupedTracks.values())
      .sort((a, b) => Number(Boolean(b.previewUrl)) - Number(Boolean(a.previewUrl)))
      .slice(0, 4);

    return {
      name: canonicalName,
      genre: dominantGenre,
      ...(mappedTag ? { mappedTag } : {}),
      ...(artworkUrl ? { artworkUrl } : {}),
      tracks: sortedTracks,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
