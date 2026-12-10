import { isSafeExternalUrl } from './share-utils';

export type ExternalTrackPlatform =
  | 'spotify'
  | 'apple-music'
  | 'youtube-music'
  | 'bandcamp'
  | 'discogs';

export interface ExternalTrackLink {
  platform: ExternalTrackPlatform;
  label: string;
  url: string;
}

export interface TrackLinkInput {
  artist?: string;
  title: string;
  appleMusicUrl?: string;
}

export interface ExportableTrack {
  title: string;
  artist?: string;
  album?: string;
  stationName?: string;
  likedAtIso?: string;
  playedAtIso?: string;
  startedAtIso?: string;
  timestamp?: string;
  appleMusicUrl?: string;
  durationSec?: number;
}

function resolveDirectHttpsUrl(candidate?: string): string | null {
  if (!candidate) {
    return null;
  }
  const trimmed = candidate.trim();
  if (!trimmed || /[\s\u0000-\u001f]/.test(trimmed)) {
    return null;
  }
  if (!isSafeExternalUrl(trimmed)) {
    return null;
  }
  return trimmed;
}

function buildTrackSearchQuery(track: { artist?: string; title: string }): string {
  const artist = (track.artist ?? '').trim();
  const title = track.title.trim();
  if (artist && title) {
    return `${artist} ${title}`;
  }
  return title || artist;
}

/**
 * Builds safe, URL-encoded search and direct links for a track across
 * Spotify, Apple Music, YouTube Music, Bandcamp, and Discogs.
 */
export function buildExternalTrackLinks(track: TrackLinkInput): ExternalTrackLink[];
export function buildExternalTrackLinks(
  artist: string | undefined,
  title: string,
  appleMusicUrl?: string,
): ExternalTrackLink[];
export function buildExternalTrackLinks(
  trackOrArtist: TrackLinkInput | string | undefined,
  maybeTitle?: string,
  maybeAppleMusicUrl?: string,
): ExternalTrackLink[] {
  const track: TrackLinkInput =
    typeof trackOrArtist === 'object' && trackOrArtist !== null
      ? trackOrArtist
      : {
          artist: trackOrArtist,
          title: maybeTitle ?? '',
          appleMusicUrl: maybeAppleMusicUrl,
        };

  const query = buildTrackSearchQuery(track);
  const encodedQuery = encodeURIComponent(query);
  const directAppleMusicUrl = resolveDirectHttpsUrl(track.appleMusicUrl);

  return [
    {
      platform: 'spotify',
      label: 'Spotify',
      url: `https://open.spotify.com/search/${encodedQuery}`,
    },
    {
      platform: 'apple-music',
      label: 'Apple Music',
      url: directAppleMusicUrl ?? `https://music.apple.com/search?term=${encodedQuery}`,
    },
    {
      platform: 'youtube-music',
      label: 'YouTube Music',
      url: `https://music.youtube.com/search?q=${encodedQuery}`,
    },
    {
      platform: 'bandcamp',
      label: 'Bandcamp',
      url: `https://bandcamp.com/search?q=${encodedQuery}`,
    },
    {
      platform: 'discogs',
      label: 'Discogs',
      url: `https://www.discogs.com/search/?q=${encodedQuery}&type=release`,
    },
  ];
}

function sanitizeFormulaPrefix(value: string): string {
  if (/^[\t\r ]*[=+\-@]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

function escapeRfc4180CsvField(value: string): string {
  const safe = sanitizeFormulaPrefix(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function resolveTrackTimestamp(track: ExportableTrack): string {
  return (
    track.timestamp ??
    track.likedAtIso ??
    track.playedAtIso ??
    track.startedAtIso ??
    ''
  );
}

/**
 * Exports a list of tracks (LikedSong, HistoryTrackEntry, or ExportableTrack)
 * to RFC-4180 CSV with formula-injection neutralization and streaming search URLs.
 */
export function exportTracksToCsv(tracks: readonly ExportableTrack[]): string {
  const headers = [
    'Title',
    'Artist',
    'Album',
    'Station',
    'Timestamp',
    'SpotifySearch',
    'YouTubeMusicSearch',
  ];

  const rows: string[] = [headers.join(',')];
  for (const track of tracks) {
    const links = buildExternalTrackLinks({
      artist: track.artist,
      title: track.title,
      appleMusicUrl: track.appleMusicUrl,
    });
    const spotifyUrl = links.find((link) => link.platform === 'spotify')?.url ?? '';
    const youtubeMusicUrl = links.find((link) => link.platform === 'youtube-music')?.url ?? '';

    const fields = [
      track.title,
      track.artist ?? '',
      track.album ?? '',
      track.stationName ?? '',
      resolveTrackTimestamp(track),
      spotifyUrl,
      youtubeMusicUrl,
    ];
    rows.push(fields.map(escapeRfc4180CsvField).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Alias of `exportTracksToCsv` specifically typed for LikedSong / ExportableTrack collections.
 */
export function exportLikedSongsToCsv(songs: readonly ExportableTrack[]): string {
  return exportTracksToCsv(songs);
}

function sanitizeM3uLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Exports a list of tracks to a valid `#EXTM3U` M3U8 playlist with
 * `#EXTINF:-1,Artist - Title`, `#EXTVLCOPT:station=...`, and safe `https://` links.
 */
export function exportTracksToM3u8(tracks: readonly ExportableTrack[]): string {
  const lines: string[] = ['#EXTM3U'];

  for (const track of tracks) {
    const cleanTitle = sanitizeM3uLine(track.title) || 'Unknown Track';
    const cleanArtist = sanitizeM3uLine(track.artist ?? '');
    const displayLabel = cleanArtist ? `${cleanArtist} - ${cleanTitle}` : cleanTitle;

    lines.push(`#EXTINF:-1,${displayLabel}`);

    const cleanStation = sanitizeM3uLine(track.stationName ?? '');
    if (cleanStation.length > 0) {
      lines.push(`#EXTVLCOPT:station=${cleanStation}`);
    }

    const links = buildExternalTrackLinks({
      artist: cleanArtist,
      title: cleanTitle,
      appleMusicUrl: track.appleMusicUrl,
    });
    const directAppleMusicUrl = resolveDirectHttpsUrl(track.appleMusicUrl);
    const spotifySearchUrl = links.find((link) => link.platform === 'spotify')?.url ?? '';
    lines.push(directAppleMusicUrl ?? spotifySearchUrl);
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Alias of `exportTracksToM3u8` specifically typed for LikedSong / ExportableTrack collections.
 */
export function exportLikedSongsToM3u8(songs: readonly ExportableTrack[]): string {
  return exportTracksToM3u8(songs);
}
