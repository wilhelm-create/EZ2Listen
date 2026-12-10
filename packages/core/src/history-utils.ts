import { buildCanonicalTrackKey } from './track-parser';
import type { HistoryTrackEntry, NowPlayingTrack } from './types';

export type RecentlyPlayedEntry = HistoryTrackEntry;

export const MAX_RECENTLY_PLAYED_ENTRIES = 100;
export const RECENTLY_PLAYED_DEDUPE_WINDOW_MS = 10 * 60 * 1000;

const PLACEHOLDER_TITLES: ReadonlySet<string> = new Set([
  '-',
  '--',
  'n/a',
  'unknown',
  'unknown track',
  'unknown title',
  'live',
  'live stream',
  'stream',
  'loading',
  'buffering',
]);

export function isMeaningfulHistoryTrack(
  track: NowPlayingTrack | HistoryTrackEntry | null | undefined,
): track is NowPlayingTrack | HistoryTrackEntry {
  if (!track || typeof track !== 'object') return false;
  if (track.providerId === 'soundscape') return false;

  const rawTitle = typeof track.title === 'string' ? track.title.trim() : '';
  if (!rawTitle) return false;

  // Reject punctuation-only titles such as "---" or "..."
  if (!/[\p{L}\p{N}]/u.test(rawTitle)) return false;

  const rawStationId = typeof track.stationId === 'string' ? track.stationId.trim() : '';
  if (!rawStationId) return false;

  const rawKey = typeof track.canonicalKey === 'string' ? track.canonicalKey.trim() : '';
  if (!rawKey || rawKey === '::' || rawKey.toLowerCase().endsWith('::live')) {
    return false;
  }

  const normTitle = rawTitle.toLowerCase();
  const normArtist = (typeof track.artist === 'string' ? track.artist : '').trim().toLowerCase();
  const normStation = (typeof track.stationName === 'string' ? track.stationName : '')
    .trim()
    .toLowerCase();

  if (normArtist === 'ez2listen procedural audio') {
    return false;
  }

  if (normStation && normTitle === normStation && (!normArtist || normArtist === normStation)) {
    return false;
  }

  if (
    PLACEHOLDER_TITLES.has(normTitle) &&
    (!normArtist ||
      normArtist === normStation ||
      normArtist === 'unknown' ||
      normArtist === 'unknown artist')
  ) {
    return false;
  }

  return true;
}

export function toHistoryTrackEntry(
  track: NowPlayingTrack | HistoryTrackEntry,
  fallbackPlayedAtIso?: string,
): HistoryTrackEntry {
  const hasExplicitPlayedAt =
    'playedAtIso' in track &&
    typeof track.playedAtIso === 'string' &&
    track.playedAtIso.trim().length > 0 &&
    Number.isFinite(Date.parse(track.playedAtIso));

  const playedAtIso = hasExplicitPlayedAt
    ? track.playedAtIso.trim()
    : (fallbackPlayedAtIso ?? new Date().toISOString());

  const title = track.title.trim();
  const artist = (track.artist ?? '').trim();
  const canonicalKey = track.canonicalKey.trim() || buildCanonicalTrackKey(artist, title);
  const album = track.album?.trim();
  const artworkUrl = track.artworkUrl?.trim();
  const stationName = track.stationName?.trim() || track.stationId;
  const durationSec =
    'durationSec' in track &&
    typeof track.durationSec === 'number' &&
    Number.isFinite(track.durationSec) &&
    track.durationSec > 0
      ? track.durationSec
      : undefined;

  return {
    canonicalKey,
    title,
    artist,
    ...(album ? { album } : {}),
    ...(artworkUrl ? { artworkUrl } : {}),
    stationId: track.stationId,
    stationName,
    providerId: track.providerId,
    playedAtIso,
    ...(durationSec !== undefined ? { durationSec } : {}),
  };
}

export function recordHistoryTrackEntry(
  current: readonly HistoryTrackEntry[],
  track: NowPlayingTrack | HistoryTrackEntry | null | undefined,
  nowMs?: number,
): HistoryTrackEntry[] {
  if (!isMeaningfulHistoryTrack(track)) {
    return current.slice(0, MAX_RECENTLY_PLAYED_ENTRIES);
  }

  const fallbackIso = new Date(nowMs ?? Date.now()).toISOString();
  const incoming = toHistoryTrackEntry(track, fallbackIso);
  const head = current[0];

  if (head && head.canonicalKey.trim().toLowerCase() === incoming.canonicalKey.trim().toLowerCase()) {
    const headMs = Date.parse(head.playedAtIso);
    const incomingMs = Date.parse(incoming.playedAtIso);
    if (
      Number.isFinite(headMs) &&
      Number.isFinite(incomingMs) &&
      Math.abs(incomingMs - headMs) < RECENTLY_PLAYED_DEDUPE_WINDOW_MS
    ) {
      const mergedHead: HistoryTrackEntry = {
        ...head,
        ...(head.album ? {} : incoming.album ? { album: incoming.album } : {}),
        ...(head.artworkUrl ? {} : incoming.artworkUrl ? { artworkUrl: incoming.artworkUrl } : {}),
        ...(head.durationSec !== undefined
          ? {}
          : incoming.durationSec !== undefined
            ? { durationSec: incoming.durationSec }
            : {}),
      };
      return [mergedHead, ...current.slice(1)].slice(0, MAX_RECENTLY_PLAYED_ENTRIES);
    }
  }

  return [incoming, ...current].slice(0, MAX_RECENTLY_PLAYED_ENTRIES);
}

export function historyEntryToNowPlayingTrack(
  track: NowPlayingTrack | HistoryTrackEntry,
): NowPlayingTrack {
  if ('rawStreamTitle' in track && 'startedAtIso' in track) {
    return track;
  }

  return {
    canonicalKey: track.canonicalKey,
    title: track.title,
    artist: track.artist,
    rawStreamTitle: track.artist ? `${track.artist} - ${track.title}` : track.title,
    ...(track.album ? { album: track.album } : {}),
    ...(track.artworkUrl ? { artworkUrl: track.artworkUrl } : {}),
    stationId: track.stationId,
    stationName: track.stationName,
    providerId: track.providerId,
    startedAtIso: track.playedAtIso,
  };
}

export function filterRecentlyPlayedEntries(
  entries: readonly RecentlyPlayedEntry[],
  query: string,
): RecentlyPlayedEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return entries.slice();
  }

  return entries.filter((entry) => {
    const title = entry.title.toLowerCase();
    const artist = entry.artist.toLowerCase();
    const album = (entry.album ?? '').toLowerCase();
    const stationName = entry.stationName.toLowerCase();
    return (
      title.includes(normalized) ||
      artist.includes(normalized) ||
      album.includes(normalized) ||
      stationName.includes(normalized)
    );
  });
}

function mergeTwoHistoryEntries(
  newer: RecentlyPlayedEntry,
  older: RecentlyPlayedEntry,
): RecentlyPlayedEntry {
  return {
    ...newer,
    ...(newer.album ? {} : older.album ? { album: older.album } : {}),
    ...(newer.artworkUrl ? {} : older.artworkUrl ? { artworkUrl: older.artworkUrl } : {}),
    ...(newer.durationSec !== undefined
      ? {}
      : older.durationSec !== undefined
        ? { durationSec: older.durationSec }
        : {}),
  };
}

export function mergeRecentlyPlayedEntries(
  left: readonly RecentlyPlayedEntry[],
  right: readonly RecentlyPlayedEntry[],
  maxEntries: number = MAX_RECENTLY_PLAYED_ENTRIES,
): RecentlyPlayedEntry[] {
  const safeLimit =
    Number.isFinite(maxEntries) && maxEntries >= 0
      ? Math.min(Math.floor(maxEntries), MAX_RECENTLY_PLAYED_ENTRIES)
      : MAX_RECENTLY_PLAYED_ENTRIES;

  if (safeLimit === 0) {
    return [];
  }

  const combined = [...left, ...right].filter((entry) => isMeaningfulHistoryTrack(entry));

  combined.sort((a, b) => {
    const aMs = Date.parse(a.playedAtIso);
    const bMs = Date.parse(b.playedAtIso);
    const safeA = Number.isFinite(aMs) ? aMs : 0;
    const safeB = Number.isFinite(bMs) ? bMs : 0;
    return safeB - safeA;
  });

  const merged: RecentlyPlayedEntry[] = [];
  for (const entry of combined) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.canonicalKey.trim().toLowerCase() === entry.canonicalKey.trim().toLowerCase()
    ) {
      const prevMs = Date.parse(prev.playedAtIso);
      const entryMs = Date.parse(entry.playedAtIso);
      if (
        Number.isFinite(prevMs) &&
        Number.isFinite(entryMs) &&
        Math.abs(prevMs - entryMs) < RECENTLY_PLAYED_DEDUPE_WINDOW_MS
      ) {
        merged[merged.length - 1] = mergeTwoHistoryEntries(prev, entry);
        continue;
      }
    }

    merged.push(entry);
    if (merged.length >= safeLimit) {
      break;
    }
  }

  return merged;
}
