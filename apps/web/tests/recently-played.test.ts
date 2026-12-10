import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  MAX_RECENTLY_PLAYED_ENTRIES,
  buildCanonicalTrackKey,
  filterRecentlyPlayedEntries,
  mergeRecentlyPlayedEntries,
  recordHistoryTrackEntry,
  type NowPlayingTrack,
  type RecentlyPlayedEntry,
} from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    resume: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn(),
    playPreview: vi.fn().mockResolvedValue(undefined),
    stopPreview: vi.fn(),
    setMuted: vi.fn(),
    setVolume: vi.fn(),
    setCrossfadeMs: vi.fn(),
    setStationGainDb: vi.fn(),
    setEqBands: vi.fn(),
    setEqBandGain: vi.fn(),
    cancelSleepFadeOut: vi.fn(),
    startSleepFadeOut: vi.fn(),
    triggerAdBridge: vi.fn(),
    restoreFromBridge: vi.fn(),
    getState: () => ({ dspActive: false }),
    subscribe: vi.fn(() => () => {}),
    setMediaSessionNavigationHandlers: vi.fn(),
    updateMediaSessionMetadata: vi.fn(),
  }),
}));

import { RecentlyPlayedDrawer } from '../src/components/RecentlyPlayedDrawer';
import {
  CloudSyncProfileSchema,
  createEmptyCloudSyncProfile,
  mergeCloudSyncProfiles,
  type CloudSyncProfile,
} from '../src/lib/cloud-sync-schema';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

function makeEntry(
  artist: string,
  title: string,
  playedAtIso: string,
  overrides?: Partial<RecentlyPlayedEntry>,
): RecentlyPlayedEntry {
  return {
    canonicalKey: buildCanonicalTrackKey(artist, title),
    title,
    artist,
    stationId: 'rp:main',
    stationName: 'Radio Paradise Main Mix',
    providerId: 'radioparadise',
    playedAtIso,
    ...overrides,
  };
}

function makeNowPlayingTrack(
  artist: string,
  title: string,
  overrides?: Partial<NowPlayingTrack>,
): NowPlayingTrack {
  return {
    canonicalKey: buildCanonicalTrackKey(artist, title),
    title,
    artist,
    rawStreamTitle: artist ? `${artist} - ${title}` : title,
    stationId: 'rp:main',
    stationName: 'Radio Paradise Main Mix',
    providerId: 'radioparadise',
    startedAtIso: '2026-12-10T08:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => {
  useWebPlayerStore.setState({
    likedSongs: [],
    recentlyPlayed: [],
    deletedSongKeys: {},
    activeStation: null,
    nowPlaying: null,
    previewingKey: null,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Recently Played Listening Timeline', () => {
  it('dedupes consecutive identical tracks within 10 minutes with metadata backfill, allows re-entry after 10 min or non-consecutive plays, and rejects placeholders', () => {
    let timeline: RecentlyPlayedEntry[] = [];

    timeline = recordHistoryTrackEntry(
      timeline,
      makeEntry('Air', 'La Femme d’Argent', '2026-12-10T08:00:00.000Z'),
    );
    expect(timeline).toHaveLength(1);

    // Consecutive duplicate within 10 min backfills album/artwork/duration
    timeline = recordHistoryTrackEntry(
      timeline,
      makeEntry('Air', 'La Femme d’Argent', '2026-12-10T08:05:00.000Z', {
        album: 'Moon Safari',
        artworkUrl: 'https://img.example.com/moon-safari.jpg',
        durationSec: 430,
      }),
    );
    expect(timeline).toHaveLength(1);
    expect(timeline[0]?.album).toBe('Moon Safari');
    expect(timeline[0]?.artworkUrl).toBe('https://img.example.com/moon-safari.jpg');
    expect(timeline[0]?.durationSec).toBe(430);

    // Same consecutive track after 10 min -> new entry
    timeline = recordHistoryTrackEntry(
      timeline,
      makeEntry('Air', 'La Femme d’Argent', '2026-12-10T08:11:00.000Z'),
    );
    expect(timeline).toHaveLength(2);

    // Non-consecutive A -> B -> A within 10 min -> both kept
    timeline = recordHistoryTrackEntry(
      timeline,
      makeEntry('Boards of Canada', 'Roygbiv', '2026-12-10T08:13:00.000Z'),
    );
    timeline = recordHistoryTrackEntry(
      timeline,
      makeEntry('Air', 'La Femme d’Argent', '2026-12-10T08:15:00.000Z'),
    );
    expect(timeline).toHaveLength(4);
    expect(timeline[0]?.title).toBe('La Femme d’Argent');
    expect(timeline[1]?.title).toBe('Roygbiv');

    // Placeholders and procedural soundscapes rejected
    timeline = recordHistoryTrackEntry(
      timeline,
      makeNowPlayingTrack('', '---', { canonicalKey: '::---' }),
    );
    timeline = recordHistoryTrackEntry(
      timeline,
      makeNowPlayingTrack('EZ2Listen Procedural Audio', 'Soft Rain', {
        providerId: 'soundscape',
        stationId: 'soundscape:soft-rain',
        stationName: 'Soft Rain',
      }),
    );
    timeline = recordHistoryTrackEntry(
      timeline,
      makeNowPlayingTrack('', 'Unknown Track', {
        canonicalKey: '::unknown track',
      }),
    );
    expect(timeline).toHaveLength(4);
  });

  it('enforces the 100-entry cap on record and merge', () => {
    let timeline: RecentlyPlayedEntry[] = [];
    for (let i = 1; i <= 120; i += 1) {
      const iso = new Date(Date.UTC(2026, 11, 10, 8, 0, i)).toISOString();
      timeline = recordHistoryTrackEntry(
        timeline,
        makeEntry(`Artist ${i}`, `Track ${i}`, iso),
      );
    }

    expect(timeline).toHaveLength(MAX_RECENTLY_PLAYED_ENTRIES);
    expect(timeline[0]?.title).toBe('Track 120');
    expect(timeline[99]?.title).toBe('Track 21');

    const extra: RecentlyPlayedEntry[] = [
      makeEntry('Extra Artist', 'Extra Track', '2026-12-10T09:00:00.000Z'),
    ];
    const merged = mergeRecentlyPlayedEntries(timeline, extra);
    expect(merged).toHaveLength(MAX_RECENTLY_PLAYED_ENTRIES);
    expect(merged[0]?.title).toBe('Extra Track');
  });

  it('filters entries case-insensitively across title, artist, album, and stationName', () => {
    const entries: RecentlyPlayedEntry[] = [
      makeEntry('Tycho', 'Awake', '2026-12-10T08:10:00.000Z', {
        album: 'Awake LP',
        stationId: 'somafm:groovesalad',
        stationName: 'SomaFM Groove Salad',
      }),
      makeEntry('Nils Frahm', 'Says', '2026-12-10T08:05:00.000Z', {
        album: 'Spaces',
        stationId: 'fip:main',
        stationName: 'FIP Radio',
      }),
    ];

    expect(filterRecentlyPlayedEntries(entries, '')).toHaveLength(2);
    expect(filterRecentlyPlayedEntries(entries, 'tycho').map((e) => e.title)).toEqual(['Awake']);
    expect(filterRecentlyPlayedEntries(entries, 'SAYS').map((e) => e.artist)).toEqual([
      'Nils Frahm',
    ]);
    expect(filterRecentlyPlayedEntries(entries, 'awake lp')).toHaveLength(1);
    expect(filterRecentlyPlayedEntries(entries, 'fip radio').map((e) => e.title)).toEqual([
      'Says',
    ]);
  });

  it('preserves cloud-sync backward compatibility and merges recentlyPlayed safely', () => {
    const legacyPayload = createEmptyCloudSyncProfile('2026-12-10T08:00:00.000Z');
    const legacyParsed = CloudSyncProfileSchema.safeParse(legacyPayload);
    expect(legacyParsed.success).toBe(true);

    const localEntry = makeEntry('Miles Davis', 'So What', '2026-12-10T08:00:00.000Z');
    const remoteEntry = makeEntry('Miles Davis', 'So What', '2026-12-10T08:03:00.000Z', {
      album: 'Kind of Blue',
      artworkUrl: 'https://img.example.com/kind-of-blue.jpg',
    });
    const remoteOther = makeEntry('Khruangbin', 'Time (You and I)', '2026-12-10T08:20:00.000Z');

    const localProfile: CloudSyncProfile = {
      ...createEmptyCloudSyncProfile('2026-12-10T08:10:00.000Z'),
      recentlyPlayed: [localEntry],
    };
    const remoteProfile: CloudSyncProfile = {
      ...createEmptyCloudSyncProfile('2026-12-10T08:25:00.000Z'),
      recentlyPlayed: [remoteOther, remoteEntry],
    };

    const withHistoryParsed = CloudSyncProfileSchema.safeParse(remoteProfile);
    expect(withHistoryParsed.success).toBe(true);

    const merged = mergeCloudSyncProfiles(localProfile, remoteProfile);
    expect(merged.recentlyPlayed).toHaveLength(2);
    expect(merged.recentlyPlayed?.[0]?.title).toBe('Time (You and I)');
    expect(merged.recentlyPlayed?.[1]?.title).toBe('So What');
    expect(merged.recentlyPlayed?.[1]?.album).toBe('Kind of Blue');

    // Store export + applySyncedProfile without recentlyPlayed keeps local history intact
    const store = useWebPlayerStore.getState();
    store.recordPlayedTrack(localEntry);
    const exported = useWebPlayerStore.getState().exportSyncProfile();
    expect(exported.recentlyPlayed).toHaveLength(1);
    expect(CloudSyncProfileSchema.safeParse(exported).success).toBe(true);

    store.applySyncedProfile(legacyPayload);
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(1);

    store.applySyncedProfile(remoteProfile);
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(2);
  });

  it('supports RecentlyPlayedDrawer search, like toggle, replay station, inline clear confirm/cancel, and 44px touch targets', () => {
    const onReplayStation = vi.fn();

    function Harness(): React.ReactElement {
      const recentlyPlayed = useWebPlayerStore((s) => s.recentlyPlayed);
      const likedSongs = useWebPlayerStore((s) => s.likedSongs);
      const toggleLikeSong = useWebPlayerStore((s) => s.toggleLikeSong);
      const clearRecentlyPlayed = useWebPlayerStore((s) => s.clearRecentlyPlayed);

      return React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(RecentlyPlayedDrawer, {
          open: true,
          onClose: () => {},
          recentlyPlayed,
          likedSongs,
          onToggleLikeTrack: (track: RecentlyPlayedEntry) => toggleLikeSong(track),
          onReplayStation,
          onClearRecentlyPlayed: clearRecentlyPlayed,
        }),
      );
    }

    const store = useWebPlayerStore.getState();
    store.recordPlayedTrack(
      makeEntry('Tycho', 'Awake', '2026-12-10T08:05:00.000Z', {
        album: 'Awake LP',
        stationId: 'somafm:groovesalad',
        stationName: 'SomaFM Groove Salad',
      }),
    );
    store.recordPlayedTrack(
      makeEntry('Nils Frahm', 'Says', '2026-12-10T08:10:00.000Z', {
        stationId: 'fip:main',
        stationName: 'FIP Radio',
      }),
    );

    render(React.createElement(Harness));

    const searchInput = screen.getByRole('searchbox');
    expect(searchInput.className).toContain('min-h-[44px]');

    fireEvent.change(searchInput, { target: { value: 'Tycho' } });
    expect(screen.getByText('Awake')).toBeTruthy();
    expect(screen.queryByText('Says')).toBeNull();

    // Replay station button
    const replayButton = screen.getByRole('button', {
      name: /Replay Station: SomaFM Groove Salad/i,
    });
    expect(replayButton.className).toContain('min-h-[44px]');
    fireEvent.click(replayButton);
    expect(onReplayStation).toHaveBeenCalledWith('somafm:groovesalad');

    // Like toggle
    const likeButton = screen.getByRole('button', { name: 'Like Awake' });
    expect(likeButton.className).toContain('min-h-[44px]');
    expect(likeButton.className).toContain('min-w-[44px]');
    expect(likeButton.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(likeButton);
    expect(useWebPlayerStore.getState().likedSongs).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Unlike Awake' }).getAttribute('aria-pressed')).toBe(
      'true',
    );

    // Clear search and test inline Clear History confirm/cancel
    fireEvent.change(searchInput, { target: { value: '' } });
    const clearButton = screen.getByRole('button', { name: /Clear History/i });
    expect(clearButton.className).toContain('min-h-[44px]');
    fireEvent.click(clearButton);

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    expect(cancelButton.className).toContain('min-h-[44px]');
    fireEvent.click(cancelButton);
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: /Clear History/i }));
    const confirmButton = screen.getByRole('button', { name: /Confirm Clear/i });
    expect(confirmButton.className).toContain('min-h-[44px]');
    fireEvent.click(confirmButton);
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(0);
  });

  it('renders relative timestamps, mobile-first bottom-sheet classes, and closes on Escape', () => {
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now);
    const onClose = vi.fn();

    const entries: RecentlyPlayedEntry[] = [
      makeEntry('Air', 'Alpha', new Date(now - 20_000).toISOString()),
      makeEntry('Tycho', 'Beta', new Date(now - 5 * 60_000).toISOString()),
      makeEntry('Bonobo', 'Gamma', new Date(now - 2 * 3600_000).toISOString()),
    ];

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(RecentlyPlayedDrawer, {
          open: true,
          onClose,
          recentlyPlayed: entries,
          likedSongs: [],
          onToggleLikeTrack: () => {},
          onReplayStation: () => {},
          onClearRecentlyPlayed: () => {},
        }),
      ),
    );

    const dialog = screen.getByRole('dialog');
    const sheet = dialog.firstElementChild;
    expect(sheet?.className).toContain('rounded-t-2xl');
    expect(sheet?.className).toContain('pb-[env(safe-area-inset-bottom)]');
    expect(sheet?.className).toContain('overflow-x-hidden');
    expect(sheet?.className).toContain('motion-reduce:transition-none');

    expect(screen.getByText(/Just now/i)).toBeTruthy();
    expect(screen.getByText(/5m ago/i)).toBeTruthy();
    expect(screen.getByText(/2h ago/i)).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
