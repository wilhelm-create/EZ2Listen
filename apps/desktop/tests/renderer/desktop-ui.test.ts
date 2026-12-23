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
import {
  ShareModal,
  buildDesktopShareDeepLink,
} from '../../src/renderer/components/modals/ShareModal';
import {
  AmbientFullscreenView,
  generateClientQrMatrix,
} from '../../src/renderer/views/AmbientFullscreenView';
import { SettingsView } from '../../src/renderer/views/SettingsView';
import { LikedSongsView } from '../../src/renderer/views/LikedSongsView';
import { WorldDirectoryView } from '../../src/renderer/views/WorldDirectoryView';
import { MultiSourcesView } from '../../src/renderer/views/MultiSourcesView';
import { TravelPacksView } from '../../src/renderer/views/TravelPacksView';
import { PlayerBar } from '../../src/renderer/components/player/PlayerBar';
import { DesktopAudioEngine } from '../../src/renderer/audio/audio-engine';
import { stationMatchesCategory } from '../../src/renderer/lib/categories';
import * as core from '@ez2listen/core';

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

  it('passes station/soundscape deep-link URL and CORS artwork into renderShareCardToCanvas', async () => {
    const renderSpy = vi
      .spyOn(core, 'renderShareCardToCanvas')
      .mockReturnValue('data:image/png;base64,iVBORw0KGgo=');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const createdImages: Array<{
      crossOrigin: string | null;
      src: string;
      onload: null | (() => void);
    }> = [];
    const OrigImage = globalThis.Image;
    class MockImage {
      crossOrigin: string | null = null;
      private _src = '';
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;
      constructor() {
        createdImages.push(this);
      }
      get src() {
        return this._src;
      }
      set src(val: string) {
        this._src = val;
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    try {
      const stationWithArt: Station = {
        ...SAMPLE_STATION,
        slug: 'rp-main',
        artworkUrl: 'https://img.radioparadise.com/covers/l/123.jpg',
      };
      const soundscapeStation: Station = {
        id: 'soundscape:brown-noise',
        providerId: 'soundscape',
        remoteId: 'brown-noise',
        name: 'Brown Noise',
        adFreeTier: 'royalty_free_safe',
        lobbySafe: true,
        tags: ['sleep'],
        streams: [{ url: 'procedural://soundscape/brown-noise', protocol: 'procedural', codec: 'WEBAUDIO' }],
      };

      expect(buildDesktopShareDeepLink(stationWithArt, SAMPLE_TRACK)).toBe(
        'https://ez2listen.com/?station=rp-main',
      );
      expect(buildDesktopShareDeepLink(soundscapeStation, null)).toBe(
        'https://ez2listen.com/?soundscape=brown-noise',
      );

      usePlayerStore.getState().openShareModal({
        track: { ...SAMPLE_TRACK, artworkUrl: 'https://img.radioparadise.com/covers/l/123.jpg' },
        station: stationWithArt,
      });

      render(createElement(ShareModal));

      expect(renderSpy).toHaveBeenCalled();
      const firstPayload = renderSpy.mock.calls[0]?.[1] as {
        shareUrl?: string;
        artworkImage?: unknown;
      };
      expect(firstPayload.shareUrl).toBe('https://ez2listen.com/?station=rp-main');
      expect(createdImages[0]?.crossOrigin).toBe('anonymous');
      expect(createdImages[0]?.src).toBe('https://img.radioparadise.com/covers/l/123.jpg');

      createdImages[0]?.onload?.();
      await waitFor(() => {
        const lastCall = renderSpy.mock.calls[renderSpy.mock.calls.length - 1]?.[1] as {
          artworkImage?: unknown;
          shareUrl?: string;
        };
        expect(lastCall.artworkImage).toBe(createdImages[0]);
        expect(lastCall.shareUrl).toBe('https://ez2listen.com/?station=rp-main');
      });
    } finally {
      globalThis.Image = OrigImage;
    }
  });

  it('renders SettingsView with 1-click OBS Overlay URL + !radio copy button and DMCA-safe lobbySafe guidance', async () => {
    const copyTextMock = vi.fn().mockResolvedValue(true);
    Object.defineProperty(window, 'ez2listen', {
      configurable: true,
      value: { copyText: copyTextMock },
    });
    usePlayerStore.setState({
      telemetry: {
        status: 'playing',
        localProxyUrl: 'http://127.0.0.1:45123/stream?token=abc',
        dvrBufferedSeconds: 0,
        isLiveEdge: true,
        isRecording: false,
        adShieldActive: false,
        blockedAdsCount: 0,
      },
    });

    try {
      const { container } = render(createElement(SettingsView));
      expect(screen.getByText('http://127.0.0.1:45123/obs-overlay')).toBeTruthy();
      expect(screen.getByText(/DMCA-Safe VOD Tip:/i)).toBeTruthy();
      expect(container.innerHTML).not.toMatch(
        /\b(?:bg|text|border|ring|from|to|via)-(?:green|emerald|lime|teal)-\d{2,3}\b/i,
      );

      fireEvent.click(
        screen.getByRole('button', { name: /Copy OBS Overlay URL & !radio command/i }),
      );
      await waitFor(() => {
        expect(copyTextMock).toHaveBeenCalledWith(
          expect.stringContaining('http://127.0.0.1:45123/obs-overlay'),
        );
        expect(copyTextMock).toHaveBeenCalledWith(expect.stringContaining('!radio'));
      });
    } finally {
      delete (window as unknown as { ez2listen?: unknown }).ez2listen;
    }
  });

  it('supports client-side QR corner pill, Lobby-Safe Only lock, and ez2listen://lobby hydration in AmbientFullscreenView', async () => {
    const matrix = generateClientQrMatrix('https://ez2listen.com/?preset=lobby-safe&stay=Popcorn');
    expect(matrix.length).toBeGreaterThanOrEqual(25);
    expect(matrix[0]?.length).toBe(matrix.length);
    // Top-left 7x7 finder outer ring checks
    expect(matrix[0]?.[0]).toBe(true);
    expect(matrix[0]?.[6]).toBe(true);
    expect(matrix[6]?.[0]).toBe(true);
    expect(matrix[1]?.[1]).toBe(false);
    expect(matrix[3]?.[3]).toBe(true);

    const soundscapeStation: Station = {
      id: 'soundscape:brown-noise',
      providerId: 'soundscape',
      remoteId: 'brown-noise',
      name: 'Brown Noise',
      adFreeTier: 'royalty_free_safe',
      lobbySafe: true,
      tags: ['sleep'],
      streams: [{ url: 'procedural://soundscape/brown-noise', protocol: 'procedural', codec: 'WEBAUDIO' }],
    };

    const playStationSpy = vi.fn(async (station: Station) => {
      usePlayerStore.setState({ activeStation: station });
    });
    usePlayerStore.setState({
      stations: [SAMPLE_STATION, soundscapeStation],
      activeStation: SAMPLE_STATION,
      playStation: playStationSpy,
    });

    (window as Window & { __EZ2LISTEN_DEEP_LINK__?: unknown }).__EZ2LISTEN_DEEP_LINK__ = {
      action: 'lobby',
      lobbySafeOnly: true,
      stayLabel: 'Popcorn Hostel',
      soundscapeId: 'brown-noise',
    };

    try {
      render(createElement(AmbientFullscreenView));

      expect(screen.getByTestId('lobby-stay-badge').textContent).toContain('Popcorn Hostel');
      expect(screen.getByTestId('lobby-safe-badge')).toBeTruthy();
      expect(screen.getByLabelText('ez2listen.com QR Corner Pill')).toBeTruthy();

      await waitFor(() => {
        expect(playStationSpy).toHaveBeenCalledWith(soundscapeStation);
      });

      // Toggle QR pill off and back on
      fireEvent.click(screen.getByRole('button', { name: /Hide ez2listen\.com QR/i }));
      expect(screen.queryByLabelText('ez2listen.com QR Corner Pill')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /Show ez2listen\.com QR/i }));
      expect(screen.getByLabelText('ez2listen.com QR Corner Pill')).toBeTruthy();
    } finally {
      delete (window as Window & { __EZ2LISTEN_DEEP_LINK__?: unknown }).__EZ2LISTEN_DEEP_LINK__;
    }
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

  it('supports DesktopAudioEngine startMix and post-EQ / pre-sleepGain Radio + Ambience Overlay', async () => {
    const connections: Array<{ from: unknown; to: unknown }> = [];
    class FakeAudioParam {
      value = 0;
      setValueAtTime = vi.fn((v: number) => {
        this.value = v;
      });
      setTargetAtTime = vi.fn((v: number) => {
        this.value = v;
      });
      linearRampToValueAtTime = vi.fn((v: number) => {
        this.value = v;
      });
      cancelScheduledValues = vi.fn();
    }
    class FakeNode {
      connect = vi.fn((target: unknown) => {
        connections.push({ from: this, to: target });
        return target;
      });
      disconnect = vi.fn();
    }
    class FakeGainNode extends FakeNode {
      gain = new FakeAudioParam();
    }
    class FakeBiquadNode extends FakeNode {
      type = 'peaking';
      frequency = new FakeAudioParam();
      Q = new FakeAudioParam();
      gain = new FakeAudioParam();
    }
    class FakeCompressorNode extends FakeNode {
      threshold = new FakeAudioParam();
      knee = new FakeAudioParam();
      ratio = new FakeAudioParam();
      attack = new FakeAudioParam();
      release = new FakeAudioParam();
    }
    class FakeAnalyserNode extends FakeNode {
      fftSize = 256;
      smoothingTimeConstant = 0.78;
      frequencyBinCount = 128;
      getByteFrequencyData = vi.fn();
    }
    class FakeBufferSourceNode extends FakeNode {
      buffer: unknown = null;
      loop = false;
      start = vi.fn();
      stop = vi.fn();
    }
    class FakeOscillatorNode extends FakeNode {
      type = 'sine';
      frequency = new FakeAudioParam();
      start = vi.fn();
      stop = vi.fn();
    }
    class FakeAudioContext {
      state = 'running';
      currentTime = 0;
      sampleRate = 44100;
      destination = new FakeNode();
      resume = vi.fn(async () => undefined);
      createGain = vi.fn(() => new FakeGainNode());
      createBiquadFilter = vi.fn(() => new FakeBiquadNode());
      createDynamicsCompressor = vi.fn(() => new FakeCompressorNode());
      createAnalyser = vi.fn(() => new FakeAnalyserNode());
      createMediaElementSource = vi.fn(() => new FakeNode());
      createBuffer = vi.fn((_ch: number, len: number) => ({
        getChannelData: () => new Float32Array(len),
      }));
      createBufferSource = vi.fn(() => new FakeBufferSourceNode());
      createOscillator = vi.fn(() => new FakeOscillatorNode());
      createStereoPanner = vi.fn(() => Object.assign(new FakeNode(), { pan: new FakeAudioParam() }));
      createChannelMerger = vi.fn(() => new FakeNode());
    }

    const origAudioCtx = (window as unknown as { AudioContext?: unknown }).AudioContext;
    (window as unknown as { AudioContext?: unknown }).AudioContext = FakeAudioContext;
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});

    try {
      const engine = new DesktopAudioEngine();

      // Primary multi-layer mix (capped to MAX_SOUNDSCAPE_MIX_LAYERS = 4)
      engine.startMix([
        { id: 'soft-rain', gain: 70 },
        { id: 'vinyl-crackle', gain: 40 },
        { id: 'cozy-bistro', gain: 50 },
        { id: 'gen-eno-ambient', gain: 60 },
        { id: 'brown-noise', gain: 50 },
      ]);
      expect(engine.getState().isPlaying).toBe(true);

      // Independent Radio + Ambience Overlay routed post-EQ / pre-sleepGain
      engine.startOverlay([
        { id: 'soft-rain', gain: 65 },
        { id: 'vinyl-crackle', gain: 35 },
      ]);
      expect(engine.getState().overlayActive).toBe(true);
      expect(engine.getState().overlayLayers).toHaveLength(2);

      engine.setOverlayVolume(0.55);
      expect(engine.getState().overlayVolume).toBe(0.55);

      // Switching radio station does NOT kill the overlay
      await engine.playStation(SAMPLE_STATION);
      expect(engine.getState().overlayActive).toBe(true);
      expect(engine.getState().overlayLayers).toHaveLength(2);

      // Verify overlayGain connects to sleepGain (not preampGain / eqFilters)
      const internal = engine as unknown as {
        overlayGain: FakeGainNode | null;
        sleepGain: FakeGainNode | null;
        preampGain: FakeGainNode | null;
      };
      expect(internal.overlayGain).not.toBeNull();
      expect(internal.sleepGain).not.toBeNull();
      expect(
        connections.some((c) => c.from === internal.overlayGain && c.to === internal.sleepGain),
      ).toBe(true);
      expect(
        connections.some((c) => c.from === internal.overlayGain && c.to === internal.preampGain),
      ).toBe(false);

      engine.stopOverlay();
      expect(engine.getState().overlayActive).toBe(false);
      expect(engine.getState().overlayLayers).toHaveLength(0);
    } finally {
      (window as unknown as { AudioContext?: unknown }).AudioContext = origAudioCtx;
    }
  });

  it('matches expanded genres & moods in categories.ts and filters new providers in MultiSourcesView & WorldDirectoryView', () => {
    const flacStation = core.getCuratedZeroAdStations().find((s) => s.providerId === 'flacradio');
    const fmStation = core.getCuratedZeroAdStations().find((s) => s.providerId === 'francemusique');
    const czStation = core.getCuratedZeroAdStations().find((s) => s.providerId === 'concertzender');
    const pubStation = core.getCuratedZeroAdStations().find((s) => s.providerId === 'publicradio');
    const indieStation = core.getCuratedZeroAdStations().find((s) => s.providerId === 'indieradio');
    const genEno = core.getSoundscapeStations().find((s) => s.id === 'soundscape:gen-eno-ambient');
    const bistro = core.getSoundscapeStations().find((s) => s.id === 'soundscape:cozy-bistro');

    expect(flacStation && stationMatchesCategory(flacStation, 'flac-lossless')).toBe(true);
    expect(genEno && stationMatchesCategory(genEno, 'generative-music')).toBe(true);
    expect(bistro && stationMatchesCategory(bistro, 'cafe-bistro')).toBe(true);
    expect(fmStation && stationMatchesCategory(fmStation, 'classical-piano')).toBe(true);
    expect(czStation && stationMatchesCategory(czStation, 'classical-piano')).toBe(true);

    const sampleSet = [flacStation, fmStation, czStation, pubStation, indieStation].filter(
      (s): s is Station => Boolean(s),
    );
    usePlayerStore.setState({ stations: sampleSet });

    const { unmount } = render(createElement(MultiSourcesView));
    fireEvent.click(screen.getByRole('button', { name: /FLAC Lossless/i }));
    expect(screen.getByText(flacStation!.name)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Indie & Community/i }));
    expect(screen.getByText(indieStation!.name)).toBeTruthy();
    unmount();

    render(createElement(WorldDirectoryView));
    fireEvent.click(screen.getByRole('button', { name: /FLAC Lossless/i }));
    expect(screen.getByText(flacStation!.name)).toBeTruthy();
  });

  it('renders Lobby / Commercial Safe vs Personal Only badges in TravelPacksView and Overlay toggle in PlayerBar', () => {
    const { unmount } = render(createElement(TravelPacksView));
    expect(screen.getByText(/All Packs \(27\)/i)).toBeTruthy();
    expect(screen.getAllByText('Lobby / Commercial Safe').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Personal Only (NC)').length).toBeGreaterThan(0);
    unmount();

    usePlayerStore.setState({ overlayLayers: [], overlayVolume: 0.35 });
    render(createElement(PlayerBar));
    fireEvent.click(screen.getByRole('button', { name: 'Radio + Ambience Overlay' }));
    expect(screen.getByText('+ Rain')).toBeTruthy();
    expect(screen.getByText('+ Vinyl')).toBeTruthy();
    expect(screen.getByText('+ Café')).toBeTruthy();
    expect(screen.getByText('+ 40Hz')).toBeTruthy();
    expect(screen.getByText('+ Eno Pad')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '+ Rain' }));
    expect(usePlayerStore.getState().overlayLayers.some((l) => l.id === 'soft-rain')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(usePlayerStore.getState().overlayLayers).toHaveLength(0);
  });

  it('shows Listen Together copy and Copy Direct Link in ShareModal, and tunes via ez2listen:deep-link', async () => {
    const copyTextMock = vi.fn().mockResolvedValue(true);
    Object.defineProperty(window, 'ez2listen', {
      value: {
        ...(window.ez2listen ?? {}),
        copyText: copyTextMock,
      },
      configurable: true,
      writable: true,
    });

    const rpStation: Station = {
      ...SAMPLE_STATION,
      slug: 'rp-main',
    };
    usePlayerStore.setState({ stations: [rpStation], activeStation: null });

    usePlayerStore.getState().openShareModal({
      track: SAMPLE_TRACK,
      station: rpStation,
    });
    const { unmount } = render(createElement(ShareModal));
    expect(screen.getByText(/Listen Together — Share Live Station/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Copy Direct Link' }));
    await waitFor(() => {
      expect(copyTextMock).toHaveBeenCalledWith('https://ez2listen.com/?station=rp-main');
    });
    unmount();

    const playStationSpy = vi.spyOn(usePlayerStore.getState(), 'playStation').mockResolvedValue();
    render(createElement(DesktopAppRoot));
    window.dispatchEvent(
      new CustomEvent('ez2listen:deep-link', {
        detail: { action: 'station', stationId: 'rp-main' },
      }),
    );

    await waitFor(() => {
      expect(playStationSpy).toHaveBeenCalledWith(expect.objectContaining({ id: rpStation.id }));
    });
    playStationSpy.mockRestore();
  });
});
