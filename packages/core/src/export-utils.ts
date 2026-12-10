import { buildCanonicalTrackKey } from './track-parser';
import type { ExportFormat, LikedSong } from './types';

export {
  buildExternalTrackLinks,
  exportLikedSongsToCsv,
  exportLikedSongsToM3u8,
  exportTracksToCsv,
  exportTracksToM3u8,
  type ExportableTrack,
  type ExternalTrackLink,
  type ExternalTrackPlatform,
  type TrackLinkInput,
} from './track-links';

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
