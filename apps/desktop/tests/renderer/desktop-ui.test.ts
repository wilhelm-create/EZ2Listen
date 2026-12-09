// @vitest-environment jsdom
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import { DEFAULT_APP_SETTINGS } from '@ez2listen/core';
import { usePlayerStore } from '../../src/renderer/store/use-player-store';
import { SleepCrossfadeController } from '../../src/renderer/audio/sleep-crossfade';
import { updateMediaSessionMetadata } from '../../src/renderer/audio/smtc-media-session';
import { DesktopAppRoot } from '../../src/renderer/components/layout/DesktopShell';
import { ShareModal } from '../../src/renderer/components/modals/ShareModal';
import { LikedSongsView } from '../../src/renderer/views/LikedSongsView';
import { WorldDirectoryView } from '../../src/renderer/views/WorldDirectoryView';

const SAMPLE_STATION: Station = {
  id: 'radioparadise:main',
  providerId: 'radioparadise',
  remoteId: 'main',
  name: 'Radio Paradise — Main Mix',
  brandName: 'Radio Paradise',
  description: 'Eclectic ad-free FLAC music radio',
  adFreeTier: 'verified_zero_ads',
  tags: ['eclectic', 'flac', 'zero-ads'],
  accentPrimary: '#3B82F6',
  accentSecondary: '#60A5FA',
  streams: [
    {
      url: 'https://stream.radioparadise.com/flac',
      protocol: 'direct',
      codec: 'FLAC',
      bitrateKbps: 900,
    },
  ],
};

const SAMPLE_TRACK: NowPlayingTrack = {
  canonicalKey: 'radiohead::everything in its right place',
  title: 'Everything In Its Right Place',
  artist: 'Radiohead',
  rawStreamTitle: 'Radiohead - Everything In Its Right Place',
  album: 'Kid A',
  releaseYear: 2000,
  previewUrl: 'https://audio-ssl.itunes.apple.com/preview.m4a',
  stationId: SAMPLE_STATION.id,
  stationName: SAMPLE_STATION.name,
  providerId: 'radioparadise',
  startedAtIso: '2026-01-01T12:00:00.000Z',
};

beforeEach(() => {
  document.documentElement.classList.remove('dark');
  usePlayerStore.setState({
    initialized: false,
    activeView: 'discover',
    stations: [SAMPLE_STATION],
    likedSongs: [],
    pinnedStations: [],
    shareModalOpen: false,
    sharePayload: null,
    activeStation: null,
    nowPlaying: null,
    previewingUrl: null,
    settings: { ...DEFAULT_APP_SETTINGS },
    updateInfo: null,
    updateBannerDismissed: false,
    checkingUpdates: false,
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('usePlayerStore fallback & actions', () => {
  it('switches views cleanly without window.ez2listen bridge', () => {
    expect(usePlayerStore.getState().activeView).toBe('discover');
    usePlayerStore.getState().setView('directory');
    expect(usePlayerStore.getState().activeView).toBe('directory');
    usePlayerStore.getState().setView('liked');
    expect(usePlayerStore.getState().activeView).toBe('liked');
  });

  it('toggles like and unlike on a track', async () => {
    await usePlayerStore.getState().toggleLikeTrack(SAMPLE_TRACK);
    expect(usePlayerStore.getState().likedSongs).toHaveLength(1);
    expect(usePlayerStore.getState().likedSongs[0]?.title).toBe(SAMPLE_TRACK.title);

    await usePlayerStore.getState().toggleLikeTrack(SAMPLE_TRACK);
    expect(usePlayerStore.getState().likedSongs).toHaveLength(0);
  });

  it('pins and unpins a station', async () => {
    await usePlayerStore.getState().pinStation(SAMPLE_STATION);
    expect(usePlayerStore.getState().pinnedStations).toHaveLength(1);
    expect(usePlayerStore.getState().pinnedStations[0]?.station.id).toBe(SAMPLE_STATION.id);

    await usePlayerStore.getState().unpinStation(SAMPLE_STATION.id);
    expect(usePlayerStore.getState().pinnedStations).toHaveLength(0);
  });

  it('opens and closes ShareModal with payload', () => {
    usePlayerStore.getState().openShareModal({
      track: SAMPLE_TRACK,
      station: SAMPLE_STATION,
    });
    expect(usePlayerStore.getState().shareModalOpen).toBe(true);
    expect(usePlayerStore.getState().sharePayload?.track?.title).toBe(SAMPLE_TRACK.title);

    usePlayerStore.getState().closeShareModal();
    expect(usePlayerStore.getState().shareModalOpen).toBe(false);
  });
});

describe('SleepCrossfadeController', () => {
  it('counts down, ramps gain during fade window, and fires onComplete', () => {
    vi.useFakeTimers();

    const ticks: number[] = [];
    const gains: number[] = [];
    const onComplete = vi.fn();

    const controller = new SleepCrossfadeController({
      onTick: (sec) => ticks.push(sec),
      onGainRamp: (g) => gains.push(g),
      onComplete,
    });

    // 0.1 minutes = 6 seconds total, 3 seconds fade window
    controller.start(0.1, 3);
    expect(controller.getSnapshot().active).toBe(true);
    expect(controller.getSnapshot().remainingSeconds).toBe(6);

    vi.advanceTimersByTime(3000);
    expect(controller.getSnapshot().remainingSeconds).toBe(3);
    expect(controller.getSnapshot().isFading).toBe(true);

    vi.advanceTimersByTime(3000);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(gains[gains.length - 1]).toBe(0);
    expect(ticks[ticks.length - 1]).toBe(0);
    expect(controller.getSnapshot().active).toBe(false);
  });
});

describe('updateMediaSessionMetadata (Windows 11 SMTC)', () => {
  it('populates navigator.mediaSession.metadata with track and station info', () => {
    const mockMediaSession: {
      metadata: MediaMetadata | null;
      playbackState: MediaSessionPlaybackState;
      setActionHandler: ReturnType<typeof vi.fn>;
    } = {
      metadata: null,
      playbackState: 'none',
      setActionHandler: vi.fn(),
    };

    Object.defineProperty(navigator, 'mediaSession', {
      value: mockMediaSession,
      configurable: true,
    });

    const updated = updateMediaSessionMetadata(SAMPLE_TRACK, SAMPLE_STATION);
    expect(updated).toBe(true);
    expect(mockMediaSession.metadata?.title).toBe('Everything In Its Right Place');
    expect(mockMediaSession.metadata?.artist).toBe('Radiohead');
    expect(mockMediaSession.metadata?.album).toBe('Kid A');
  });
});

describe('Renderer UI components', () => {
  it('renders ShareModal cleanly when open', () => {
    // Mock canvas 2d context & toDataURL in jsdom
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,iVBORw0KGgo='
    );

    usePlayerStore.getState().openShareModal({
      track: SAMPLE_TRACK,
      station: SAMPLE_STATION,
    });

    render(createElement(ShareModal));

    expect(screen.getByRole('dialog', { name: 'Share Now Playing Card' })).toBeTruthy();
    expect(screen.getByText('Copy PNG to Clipboard')).toBeTruthy();
    expect(screen.getByText('Copy Share Text')).toBeTruthy();
    expect(screen.getByText('Share on X')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close Share Modal' }));
    expect(usePlayerStore.getState().shareModalOpen).toBe(false);
  });

  it('renders LikedSongsView with search, 30s preview, export, and share actions', async () => {
    await usePlayerStore.getState().toggleLikeTrack(SAMPLE_TRACK);

    render(createElement(LikedSongsView));

    expect(screen.getByText('Liked Songs (1)')).toBeTruthy();
    expect(screen.getByText('Everything In Its Right Place')).toBeTruthy();
    expect(screen.getByText('30s Preview')).toBeTruthy();
    expect(screen.getByText('.CSV')).toBeTruthy();
    expect(screen.getByText('.JSON')).toBeTruthy();
    expect(screen.getByText('.TXT')).toBeTruthy();

    const filterInput = screen.getByLabelText('Filter liked songs');
    fireEvent.change(filterInput, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByText('No songs match "nonexistent-xyz"')).toBeTruthy();
  });

  it('renders WorldDirectoryView with FLAC Lossless and World Directory filters', () => {
    usePlayerStore.setState({ stations: [SAMPLE_STATION] });
    render(createElement(WorldDirectoryView));

    expect(screen.getByText('Hi-Res FLAC & World Directory')).toBeTruthy();
    expect(screen.getByText('FLAC Lossless')).toBeTruthy();
    expect(screen.getByText('Travel & Sleep Soundscapes')).toBeTruthy();
    expect(screen.getByText(SAMPLE_STATION.name)).toBeTruthy();
  });

  it('renders redesigned Category-First DesktopShell with More Genres (Tango), theme toggle, and Update notification banner', async () => {
    const tangoStation: Station = {
      id: 'radiobrowser:tango-1',
      providerId: 'radiobrowser',
      remoteId: 'tango-1',
      name: 'Radio Tango Nacional',
      countryCode: 'AR',
      adFreeTier: 'curated_protected',
      tags: ['tango'],
      streams: [
        {
          url: 'https://tango.example.org/stream.mp3',
          protocol: 'icecast',
          codec: 'MP3',
          bitrateKbps: 128,
        },
      ],
    };

    const metallicaStation: Station = {
      id: 'radiobrowser:metallica-1',
      providerId: 'radiobrowser',
      remoteId: 'metallica-1',
      name: 'BOB! Metallica',
      countryCode: 'DE',
      adFreeTier: 'curated_protected',
      tags: ['metallica', 'metal', 'rock'],
      streams: [
        {
          url: 'https://streams.radiobob.de/metallica/mp3-192/homepage/',
          protocol: 'icecast',
          codec: 'MP3',
          bitrateKbps: 192,
        },
      ],
    };

    const searchStationsMock = vi.fn(
      async (q: string, opts?: { tag?: string; discoverRemote?: boolean }) => {
        if (opts?.tag === 'tango') return [tangoStation];
        if (q.toLowerCase().includes('metallica')) return [metallicaStation];
        return [];
      }
    );
    const searchArtistMock = vi.fn(async (q: string) => {
      if (q.toLowerCase().includes('metallica')) {
        return {
          name: 'Metallica',
          genre: 'Metal',
          mappedTag: 'metal',
          artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/metallica/600x600bb.jpg',
          tracks: [
            {
              canonicalKey: 'metallica::enter sandman',
              title: 'Enter Sandman',
              artist: 'Metallica',
              previewUrl: 'https://audio-ssl.mzstatic.com/enter-sandman.m4a',
            },
          ],
          albums: [
            {
              id: 'album-mop',
              title: 'Master of Puppets',
              artist: 'Metallica',
              releaseYear: 1986,
              trackCount: 8,
              artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/mop/600x600bb.jpg',
              appleMusicUrl: 'https://music.apple.com/album/master-of-puppets/123',
            },
          ],
        };
      }
      return null;
    });
    const openExternalUrlMock = vi.fn().mockResolvedValue(true);

    Object.defineProperty(window, 'ez2listen', {
      configurable: true,
      value: {
        getStations: vi.fn().mockResolvedValue([SAMPLE_STATION]),
        searchStations: searchStationsMock,
        searchArtist: searchArtistMock,
        getState: vi.fn().mockResolvedValue({
          likedSongs: [],
          pinnedStations: [],
          folders: [],
          customStations: [],
          eqPresets: [],
          settings: { ...DEFAULT_APP_SETTINGS },
          blockedAdsTotal: 0,
          recentStationIds: [],
        }),
        updateSettings: vi.fn(async (patch) => ({ ...DEFAULT_APP_SETTINGS, ...patch })),
        onMetadataUpdate: vi.fn(() => () => {}),
        onTelemetryUpdate: vi.fn(() => () => {}),
        onAdShieldEvent: vi.fn(() => () => {}),
        onGlobalAction: vi.fn(() => () => {}),
        onUpdateAvailable: vi.fn(() => () => {}),
        getUpdateStatus: vi.fn().mockResolvedValue({
          status: 'update-available',
          currentVersion: '1.0.0',
          latestVersion: '1.1.0',
          releaseUrl: 'https://github.com/wilhelm-create/EZ2Listen/releases/tag/v1.1.0',
          downloadUrl:
            'https://github.com/wilhelm-create/EZ2Listen/releases/download/v1.1.0/EZ2Listen-Setup-1.1.0-x64.exe',
          releaseNotes: 'Refreshed UI & genres',
          publishedAt: '2026-12-09T10:00:00Z',
          checkedAtIso: '2026-12-09T10:05:00Z',
        }),
        checkForUpdates: vi.fn(),
        openExternalUrl: openExternalUrlMock,
      },
    });

    try {
      render(createElement(DesktopAppRoot));

      // Update notification banner appears from getUpdateStatus
      await waitFor(() => {
        expect(screen.getByText(/New version available: v1\.1\.0/i)).toBeTruthy();
      });

      // Clicking Download Update calls openExternalUrl with the installer URL
      fireEvent.click(screen.getByRole('button', { name: /Download Update/i }));
      expect(openExternalUrlMock).toHaveBeenCalledWith(
        'https://github.com/wilhelm-create/EZ2Listen/releases/download/v1.1.0/EZ2Listen-Setup-1.1.0-x64.exe'
      );

      // Dismisses banner cleanly
      fireEvent.click(screen.getByRole('button', { name: /Dismiss update notification/i }));
      expect(screen.queryByText(/New version available: v1\.1\.0/i)).toBeNull();

      // Category-first UI & More Genres (Tango)
      expect(screen.getByText('Browse by Category')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /More Genres/i }));
      expect(screen.getByRole('dialog', { name: 'More music genres' })).toBeTruthy();
      fireEvent.change(screen.getByLabelText('Filter genres'), { target: { value: 'tango' } });
      fireEvent.click(screen.getByRole('button', { name: /Tango/i }));

      await waitFor(() => {
        expect(searchStationsMock).toHaveBeenCalledWith('tango', {
          tag: 'tango',
          discoverRemote: true,
        });
        expect(screen.getByText('Radio Tango Nacional')).toBeTruthy();
      });

      // Defaults to light mode, toggles to dark mode and back to light mode
      const toDarkBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
      fireEvent.click(toDarkBtn);
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });

      const toLightBtn = screen.getByRole('button', { name: /Switch to light mode/i });
      fireEvent.click(toLightBtn);
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(false);
      });

      // Live Band Search (Metallica) shows both Band Match card + live station
      const searchInput = screen.getByLabelText('Search stations, genres, or bands');
      fireEvent.change(searchInput, { target: { value: 'metallica' } });

      await waitFor(() => {
        expect(searchStationsMock).toHaveBeenCalledWith('metallica', {
          discoverRemote: true,
        });
        expect(searchArtistMock).toHaveBeenCalledWith('metallica');
        expect(screen.getByLabelText('Band match: Metallica')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Preview Enter Sandman' })).toBeTruthy();
        expect(screen.getByText('Master of Puppets')).toBeTruthy();
        expect(screen.getByText('1986 · 8 tracks')).toBeTruthy();
        expect(screen.getByText('BOB! Metallica')).toBeTruthy();
      });

      fireEvent.click(screen.getByRole('button', { name: 'Open album Master of Puppets' }));
      expect(openExternalUrlMock).toHaveBeenCalledWith(
        'https://music.apple.com/album/master-of-puppets/123'
      );
    } finally {
      delete (window as unknown as { ez2listen?: unknown }).ez2listen;
    }
  });
});
