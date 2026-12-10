import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  buildCanonicalTrackKey,
  type HistoryTrackEntry,
  type NowPlayingApiResponse,
  type NowPlayingTrack,
  type Station,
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

import { LikedSongsDrawer } from '../src/components/LikedSongsDrawer';
import { CloudSyncProfileSchema } from '../src/lib/cloud-sync-schema';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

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

function makeHistoryEntry(
  artist: string,
  title: string,
  playedAtIso: string,
  overrides?: Partial<HistoryTrackEntry>,
): HistoryTrackEntry {
  return {
    canonicalKey: buildCanonicalTrackKey(artist, title),
    title,
    artist,
    stationId: 'somafm:groovesalad',
    stationName: 'SomaFM Groove Salad',
    providerId: 'somafm',
    playedAtIso,
    ...overrides,
  };
}

const SAMPLE_STATION: Station = {
  id: 'rp:main',
  providerId: 'radioparadise',
  remoteId: '0',
  name: 'Radio Paradise Main Mix',
  adFreeTier: 'verified_zero_ads',
  tags: ['eclectic', 'flac'],
  streams: [
    {
      url: 'https://stream.radioparadise.com/aac-320',
      protocol: 'direct',
      codec: 'AAC',
      bitrateKbps: 320,
    },
  ],
};

function StatefulDrawerHarness(): React.ReactElement {
  const likedSongs = useWebPlayerStore((s) => s.likedSongs);
  const recentlyPlayed = useWebPlayerStore((s) => s.recentlyPlayed);
  const previewingKey = useWebPlayerStore((s) => s.previewingKey);
  const toggleLikeSong = useWebPlayerStore((s) => s.toggleLikeSong);
  const clearRecentlyPlayed = useWebPlayerStore((s) => s.clearRecentlyPlayed);

  return (
    <I18nProvider locale="en">
      <LikedSongsDrawer
        open={true}
        onClose={() => {}}
        likedSongs={likedSongs}
        recentlyPlayed={recentlyPlayed}
        previewingKey={previewingKey}
        onPlayPreview={() => {}}
        onStopPreview={() => {}}
        onRemoveSong={(song) => toggleLikeSong(song)}
        onToggleLikeTrack={(track) => toggleLikeSong(track)}
        onClearRecentlyPlayed={clearRecentlyPlayed}
      />
    </I18nProvider>
  );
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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Recently Played Timeline (Local Song Journal)', () => {
  it('enforces the 100-entry cap with newest tracks first', () => {
    const store = useWebPlayerStore.getState();

    for (let i = 1; i <= 115; i += 1) {
      const iso = new Date(Date.UTC(2026, 11, 10, 6, 0, i)).toISOString();
      store.recordPlayedTrack(makeHistoryEntry(`Artist ${i}`, `Track ${i}`, iso));
    }

    const history = useWebPlayerStore.getState().recentlyPlayed;
    expect(history).toHaveLength(100);
    expect(history[0]?.title).toBe('Track 115');
    expect(history[99]?.title).toBe('Track 16');
  });

  it('dedupes consecutive identical canonicalKey tracks within 10 minutes, allows re-entry after 10 minutes or non-consecutive plays, and ignores placeholders', () => {
    const store = useWebPlayerStore.getState();

    // First play at 08:00 without artwork
    store.recordPlayedTrack(
      makeHistoryEntry('Air', 'La Femme d’Argent', '2026-12-10T08:00:00.000Z'),
    );
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(1);

    // Consecutive duplicate 4 minutes later (with enriched artwork/album) -> deduped, backfills metadata
    store.recordPlayedTrack(
      makeHistoryEntry('Air', 'La Femme d’Argent', '2026-12-10T08:04:00.000Z', {
        album: 'Moon Safari',
        artworkUrl: 'https://img.example.com/moon-safari.jpg',
      }),
    );
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(1);
    expect(useWebPlayerStore.getState().recentlyPlayed[0]?.album).toBe('Moon Safari');
    expect(useWebPlayerStore.getState().recentlyPlayed[0]?.artworkUrl).toBe(
      'https://img.example.com/moon-safari.jpg',
    );

    // Same consecutive track 11 minutes after 08:00 (>= 10 min) -> recorded as a new timeline entry
    store.recordPlayedTrack(
      makeHistoryEntry('Air', 'La Femme d’Argent', '2026-12-10T08:11:00.000Z'),
    );
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(2);

    // Non-consecutive play within 10 minutes (A -> B -> A) -> both plays kept in order
    store.recordPlayedTrack(
      makeHistoryEntry('Boards of Canada', 'Roygbiv', '2026-12-10T08:13:00.000Z'),
    );
    store.recordPlayedTrack(
      makeHistoryEntry('Air', 'La Femme d’Argent', '2026-12-10T08:15:00.000Z'),
    );
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(4);
    expect(useWebPlayerStore.getState().recentlyPlayed[0]?.title).toBe('La Femme d’Argent');
    expect(useWebPlayerStore.getState().recentlyPlayed[1]?.title).toBe('Roygbiv');

    // Placeholder / empty / station-only / procedural soundscape tracks must be ignored
    store.recordPlayedTrack(
      makeNowPlayingTrack('', '   ', { canonicalKey: '::' }),
    );
    store.recordPlayedTrack(
      makeNowPlayingTrack('', 'Radio Paradise Main Mix', {
        canonicalKey: '::radio paradise main mix',
        stationName: 'Radio Paradise Main Mix',
      }),
    );
    store.recordPlayedTrack(
      makeNowPlayingTrack('EZ2Listen Procedural Audio', 'Soft Rain', {
        providerId: 'soundscape',
        stationId: 'soundscape:soft-rain',
        stationName: 'Soft Rain',
      }),
    );
    store.recordPlayedTrack(
      makeNowPlayingTrack('Radio Paradise', 'Radio Paradise Main Mix', {
        canonicalKey: 'rp:main::live',
      }),
    );

    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(4);
  });

  it('auto-records real tracks when refreshNowPlaying resolves metadata', async () => {
    useWebPlayerStore.setState({ activeStation: SAMPLE_STATION });

    const resolvedTrack = makeNowPlayingTrack('Khruangbin', 'Time (You and I)', {
      album: 'Mordechai',
      artworkUrl: 'https://img.example.com/mordechai.jpg',
    });
    const apiPayload: NowPlayingApiResponse = {
      stationId: SAMPLE_STATION.id,
      track: resolvedTrack,
      isAdBreak: false,
      source: 'json',
      cachedAtIso: '2026-12-10T09:00:00.000Z',
    };

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(apiPayload), { status: 200 }));

    await useWebPlayerStore.getState().refreshNowPlaying();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(useWebPlayerStore.getState().nowPlaying?.title).toBe('Time (You and I)');
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(1);
    expect(useWebPlayerStore.getState().recentlyPlayed[0]?.title).toBe('Time (You and I)');
    expect(useWebPlayerStore.getState().recentlyPlayed[0]?.stationName).toBe(
      'Radio Paradise Main Mix',
    );
  });

  it('supports tab switching, cross-tab search filtering, one-tap Heart rescue into Liked Songs, and inline Clear History confirmation', () => {
    const store = useWebPlayerStore.getState();

    // Seed 1 liked song and 2 recently played entries
    store.toggleLikeSong(makeNowPlayingTrack('Miles Davis', 'So What'));
    store.recordPlayedTrack(
      makeHistoryEntry('Tycho', 'Awake', new Date(Date.now() - 5 * 60_000).toISOString(), {
        album: 'Awake LP',
        artworkUrl: 'https://img.example.com/tycho-awake.jpg',
      }),
    );
    store.recordPlayedTrack(
      makeHistoryEntry('Nils Frahm', 'Says', new Date(Date.now() - 30_000).toISOString(), {
        stationId: 'fip:main',
        stationName: 'FIP Radio',
      }),
    );

    render(<StatefulDrawerHarness />);

    // Verify segmented tabs & 44px mobile touch targets
    const likedTab = screen.getByRole('tab', { name: /Liked Songs/i });
    const recentTab = screen.getByRole('tab', { name: /Recently Played/i });
    expect(likedTab.getAttribute('aria-selected')).toBe('true');
    expect(recentTab.getAttribute('aria-selected')).toBe('false');
    expect(likedTab.className).toContain('min-h-[44px]');
    expect(recentTab.className).toContain('min-h-[44px]');
    expect(likedTab.textContent).toContain('1');
    expect(recentTab.textContent).toContain('2');

    // Liked tab displays initial liked track
    expect(screen.getByText('So What')).toBeTruthy();

    // Switch to Recently Played tab
    fireEvent.click(recentTab);
    expect(recentTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Says')).toBeTruthy();
    expect(screen.getByText('Awake')).toBeTruthy();
    expect(screen.getByText('FIP Radio')).toBeTruthy();
    expect(screen.getByText('SomaFM Groove Salad')).toBeTruthy();

    // Search filter works in Recently Played tab
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'Tycho' } });
    expect(screen.getByText('Awake')).toBeTruthy();
    expect(screen.queryByText('Says')).toBeNull();

    // Clear search filter
    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('Says')).toBeTruthy();

    // One-tap Heart rescue from Recently Played into Liked Songs
    const rescueButton = screen.getByRole('button', { name: 'Like Awake' });
    expect(rescueButton.className).toContain('min-h-[44px]');
    expect(rescueButton.className).toContain('min-w-[44px]');
    expect(rescueButton.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(rescueButton);

    // Rescued track is now in likedSongs and passes CloudSyncProfileSchema validation
    const updatedLiked = useWebPlayerStore.getState().likedSongs;
    expect(updatedLiked).toHaveLength(2);
    expect(updatedLiked.some((song) => song.title === 'Awake' && song.artist === 'Tycho')).toBe(
      true,
    );
    expect(likedTab.textContent).toContain('2');

    const unlikeButton = screen.getByRole('button', { name: 'Unlike Awake' });
    expect(unlikeButton.getAttribute('aria-pressed')).toBe('true');

    const syncValidation = CloudSyncProfileSchema.safeParse(
      useWebPlayerStore.getState().exportSyncProfile(),
    );
    expect(syncValidation.success).toBe(true);

    // Switch back to Liked Songs tab and filter for rescued song
    fireEvent.click(likedTab);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Awake' } });
    expect(screen.getByText('Awake')).toBeTruthy();
    expect(screen.queryByText('So What')).toBeNull();

    // Switch back to Recently Played tab, clear search, and test inline Clear History confirmation
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    fireEvent.click(recentTab);

    fireEvent.click(screen.getByRole('button', { name: /Clear History/i }));
    expect(screen.getByRole('button', { name: /Confirm Clear/i })).toBeTruthy();

    // Cancel keeps history intact
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(2);

    // Confirm Clear empties history
    fireEvent.click(screen.getByRole('button', { name: /Clear History/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Clear/i }));
    expect(useWebPlayerStore.getState().recentlyPlayed).toHaveLength(0);
    expect(screen.getByText('No recently played songs yet')).toBeTruthy();
  });
});
