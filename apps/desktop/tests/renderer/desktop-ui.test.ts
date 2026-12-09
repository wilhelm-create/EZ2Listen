// @vitest-environment jsdom
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import { usePlayerStore } from '../../src/renderer/store/use-player-store';
import { SleepCrossfadeController } from '../../src/renderer/audio/sleep-crossfade';
import { updateMediaSessionMetadata } from '../../src/renderer/audio/smtc-media-session';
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
  usePlayerStore.setState({
    activeView: 'discover',
    likedSongs: [],
    pinnedStations: [],
    shareModalOpen: false,
    sharePayload: null,
    activeStation: null,
    nowPlaying: null,
    previewingUrl: null,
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
});
