import { isSafeExternalUrl } from './share-utils';
import { buildCanonicalTrackKey } from './track-parser';
import type { ExportFormat, LikedSong } from './types';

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

export function buildExternalTrackLinks(track: {
  artist?: string;
  title: string;
  appleMusicUrl?: string;
}): ExternalTrackLink[] {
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

function sanitizeM3uLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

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

function resolveSongKey(song: LikedSong): string {
  if (song.canonicalKey && song.canonicalKey.trim().length > 0) {
    return song.canonicalKey.trim().toLowerCase();
  }
  return buildCanonicalTrackKey(song.artist, song.title);
}

export function dedupeLikedSongs(songs: LikedSong[]): LikedSong[] {
  const byKey = new Map<string, LikedSong>();

  for (const song of songs) {
    const key = resolveSongKey(song);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        ...song,
        userTags: [...new Set(song.userTags)],
      });
      continue;
    }

    const existingTime = Date.parse(existing.likedAtIso) || 0;
    const incomingTime = Date.parse(song.likedAtIso) || 0;
    const newest = incomingTime >= existingTime ? song : existing;
    const older = incomingTime >= existingTime ? existing : song;

    const mergedTags = Array.from(new Set([...existing.userTags, ...song.userTags]));
    byKey.set(key, {
      ...older,
      ...newest,
      userNote: newest.userNote ?? older.userNote,
      userTags: mergedTags,
    });
  }

  return Array.from(byKey.values());
}

function escapeCsvField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportLikedSongsCsv(songs: LikedSong[]): string {
  const deduped = dedupeLikedSongs(songs);
  const headers = [
    'title',
    'artist',
    'album',
    'releaseYear',
    'stationName',
    'likedAtIso',
    'userTags',
    'userNote',
    'appleMusicUrl',
  ];

  const rows: string[] = [headers.join(',')];
  for (const song of deduped) {
    const values = [
      song.title,
      song.artist,
      song.album ?? '',
      song.releaseYear !== undefined ? String(song.releaseYear) : '',
      song.stationName,
      song.likedAtIso,
      song.userTags.join('; '),
      song.userNote ?? '',
      song.appleMusicUrl ?? '',
    ];
    rows.push(values.map(escapeCsvField).join(','));
  }

  return rows.join('\r\n');
}

export function exportLikedSongsJson(songs: LikedSong[]): string {
  return JSON.stringify(dedupeLikedSongs(songs), null, 2);
}

export function exportLikedSongsTxt(songs: LikedSong[]): string {
  const deduped = dedupeLikedSongs(songs);
  return deduped
    .map((song) => {
      const label = song.artist ? `${song.artist} — ${song.title}` : song.title;
      return song.stationName ? `${label} (${song.stationName})` : label;
    })
    .join('\n');
}

export function exportLikedSongs(
  songs: LikedSong[],
  format: ExportFormat,
): { content: string; mimeType: string; extension: string } {
  switch (format) {
    case 'csv':
      return {
        content: exportLikedSongsCsv(songs),
        mimeType: 'text/csv;charset=utf-8',
        extension: 'csv',
      };
    case 'json':
      return {
        content: exportLikedSongsJson(songs),
        mimeType: 'application/json;charset=utf-8',
        extension: 'json',
      };
    case 'txt':
      return {
        content: exportLikedSongsTxt(songs),
        mimeType: 'text/plain;charset=utf-8',
        extension: 'txt',
      };
  }
}
