import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  getSoundscapeStations,
  type NowPlayingTrack,
  type Station,
  type VisualizerModeId,
} from '@ez2listen/core';

const mockPlayStation = vi.fn().mockResolvedValue(undefined);
const mockPause = vi.fn();
const mockResume = vi.fn().mockResolvedValue(undefined);
const mockSetMuted = vi.fn();
const mockSetVolume = vi.fn();
const mockSetEqBands = vi.fn();
const mockSetEqBandGain = vi.fn();
const mockCancelSleepFadeOut = vi.fn();
const mockStartSleepFadeOut = vi.fn();
const mockSubscribe = vi.fn(() => () => {});
const mockSetNavHandlers = vi.fn();
const mockUpdateMediaSession = vi.fn();
const mockGetLiveFrequencyData = vi.fn<() => Uint8Array | null>(() => new Uint8Array([120, 95, 80, 64]));

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: mockPlayStation,
    pause: mockPause,
    resume: mockResume,
    setMuted: mockSetMuted,
    setVolume: mockSetVolume,
    setEqBands: mockSetEqBands,
    setEqBandGain: mockSetEqBandGain,
    cancelSleepFadeOut: mockCancelSleepFadeOut,
    startSleepFadeOut: mockStartSleepFadeOut,
    subscribe: mockSubscribe,
    setMediaSessionNavigationHandlers: mockSetNavHandlers,
    updateMediaSessionMetadata: mockUpdateMediaSession,
    getLiveFrequencyData: mockGetLiveFrequencyData,
    getFrequencyData: () => new Uint8Array(128),
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { MusicVisualizerOverlay } from '../src/components/MusicVisualizerOverlay';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

function createMockCanvasContext(): CanvasRenderingContext2D {
  const gradientStub = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    transform: vi.fn(),
    setTransform: vi.fn(),
    resetTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    rect: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    createLinearGradient: vi.fn(() => gradientStub),
    createRadialGradient: vi.fn(() => gradientStub),
    setLineDash: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000000',
    strokeStyle: '#ffffff',
    lineWidth: 1,
    lineCap: 'round',
    lineJoin: 'round',
    shadowBlur: 0,
    shadowColor: 'transparent',
  } as unknown as CanvasRenderingContext2D;
}

const SAMPLE_STATION: Station = {
  id: 'rp:main',
  providerId: 'radioparadise',
  remoteId: 'main',
  slug: 'radio-paradise-main',
  name: 'Radio Paradise Main Mix',
  brandName: 'Radio Paradise',
  adFreeTier: 'verified_zero_ad',
  accentPrimary: '#7C3AED',
  accentSecondary: '#06B6D4',
  streams: [{ url: 'https://stream.example.com/rp', protocol: 'http', codec: 'MP3' }],
};

const SAMPLE_TRACK: NowPlayingTrack = {
  canonicalKey: 'radiohead::reckoner',
  artist: 'Radiohead',
  title: 'Reckoner',
  stationId: SAMPLE_STATION.id,
  detectedAtIso: '2026-12-09T22:00:00.000Z',
};

describe('MusicVisualizerOverlay & WebPlayerShell integration', () => {
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext;
  let originalFetch: typeof globalThis.fetch;
  let rafQueue: Array<FrameRequestCallback>;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    window.localStorage.clear();
    rafQueue = [];
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    originalFetch = globalThis.fetch;

    const mockCtx = createMockCanvasContext();
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    globalThis.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ stations: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
  });

  afterEach(() => {
    cleanup();
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    globalThis.fetch = originalFetch;
    rafSpy.mockRestore();
    cafSpy.mockRestore();
    vi.clearAllMocks();
    useWebPlayerStore.setState({
      activeStation: null,
      nowPlaying: null,
      isPlaying: false,
      dspActive: false,
    });
  });

  it('opens the fullscreen visualizer overlay from WebPlayerShell, renders canvas, and closes via button', () => {
    const stations = getSoundscapeStations();
    render(
      React.createElement(WebPlayerShell, {
        initialStations: stations,
      }),
    );

    const openBtn = screen.getByTestId('open-visualizer-button');
    expect(openBtn).toBeTruthy();
    expect(screen.queryByTestId('music-visualizer-overlay')).toBeNull();

    fireEvent.click(openBtn);

    const overlay = screen.getByTestId('music-visualizer-overlay');
    expect(overlay).toBeTruthy();
    expect(overlay.getAttribute('data-mode')).toBe('mix');

    const canvas = screen.getByTestId('music-visualizer-canvas') as HTMLCanvasElement;
    expect(canvas.tagName).toBe('CANVAS');
    expect(rafQueue.length).toBeGreaterThan(0);

    // Run one animation frame to confirm render executes cleanly without throwing
    act(() => {
      const firstFrame = rafQueue.shift();
      firstFrame?.(16.67);
    });
    expect(mockGetLiveFrequencyData).toHaveBeenCalled();

    const closeBtn = screen.getByRole('button', { name: 'Close visualizer' });
    fireEvent.click(closeBtn);
    expect(screen.queryByTestId('music-visualizer-overlay')).toBeNull();
  });

  it('switches visual modes and intensity via buttons and persists selection in localStorage', () => {
    const onClose = vi.fn();
    render(
      React.createElement(MusicVisualizerOverlay, {
        open: true,
        onClose,
        activeStation: SAMPLE_STATION,
        nowPlaying: SAMPLE_TRACK,
        isPlaying: true,
        dspActive: true,
        volume: 0.8,
        muted: false,
        isCurrentTrackLiked: false,
        canLikeTrack: true,
        onTogglePlayPause: vi.fn(),
        onPrevious: vi.fn(),
        onNext: vi.fn(),
        onToggleLike: vi.fn(),
        onSetVolume: vi.fn(),
        onToggleMute: vi.fn(),
      }),
    );

    const overlay = screen.getByTestId('music-visualizer-overlay');
    expect(overlay.getAttribute('data-mode')).toBe('mix');
    expect(overlay.getAttribute('data-intensity')).toBe('balanced');
    const hudTop = screen.getByTestId('visualizer-hud-top');
    expect(hudTop.innerHTML).toContain('text-white');
    expect(hudTop.innerHTML).not.toContain('text-slate-900');
    expect(screen.getByText('Reckoner')).toBeTruthy();
    expect(screen.getByText(/Radiohead/)).toBeTruthy();
    expect(screen.getByText('Live Audio Sync')).toBeTruthy();

    const modesToTest: Array<{ id: VisualizerModeId; label: string }> = [
      { id: 'kaleidoscope', label: 'Kaleidoscope' },
      { id: 'aurora', label: 'Aurora' },
      { id: 'prism', label: 'Prism' },
      { id: 'nebula', label: 'Nebula' },
      { id: 'synthwave', label: 'Synthwave' },
      { id: 'fluid', label: 'Plasma' },
      { id: 'wave', label: 'Waves' },
      { id: 'vortex', label: 'Vortex' },
      { id: 'fireflies', label: 'Fireflies' },
      { id: 'cyberpulse', label: 'Cyber EQ' },
      { id: 'lightning', label: 'Storm' },
      { id: 'hypercube', label: 'Hypercube' },
      { id: 'supernova', label: 'Supernova' },
      { id: 'mix', label: 'Auto Mix' },
    ];

    expect(overlay.querySelectorAll('[data-visualizer-mode]').length).toBe(14);
    expect(screen.getByTestId('visualizer-active-mix-scene').textContent).toContain('Auto Mix');

    for (const entry of modesToTest) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(entry.label) }));
      expect(overlay.getAttribute('data-mode')).toBe(entry.id);
      expect(window.localStorage.getItem('ez2listen-visualizer-mode')).toBe(entry.id);
      if (entry.id === 'mix') {
        expect(screen.getByTestId('visualizer-active-mix-scene')).toBeTruthy();
      } else {
        expect(screen.queryByTestId('visualizer-active-mix-scene')).toBeNull();
      }
    }

    fireEvent.click(screen.getByRole('button', { name: 'Vivid' }));
    expect(overlay.getAttribute('data-intensity')).toBe('vivid');
    expect(window.localStorage.getItem('ez2listen-visualizer-intensity')).toBe('vivid');

    fireEvent.click(screen.getByRole('button', { name: 'Calm' }));
    expect(overlay.getAttribute('data-intensity')).toBe('calm');
  });

  it('restores newly added visualizer modes from localStorage on mount', () => {
    window.localStorage.setItem('ez2listen-visualizer-mode', 'fireflies');

    render(
      React.createElement(MusicVisualizerOverlay, {
        open: true,
        onClose: vi.fn(),
        activeStation: SAMPLE_STATION,
        nowPlaying: SAMPLE_TRACK,
        isPlaying: true,
        dspActive: true,
        volume: 0.8,
        muted: false,
        isCurrentTrackLiked: false,
        canLikeTrack: true,
        onTogglePlayPause: vi.fn(),
        onPrevious: vi.fn(),
        onNext: vi.fn(),
        onToggleLike: vi.fn(),
        onSetVolume: vi.fn(),
        onToggleMute: vi.fn(),
      }),
    );

    const overlay = screen.getByTestId('music-visualizer-overlay');
    expect(overlay.getAttribute('data-mode')).toBe('fireflies');
    expect(
      screen.getByRole('button', { name: /Fireflies/ }).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('supports HUD Zen toggle and keyboard shortcuts (1-9, 0, M, Shift+M, H, F, Space, Escape)', () => {
    const onClose = vi.fn();
    const onTogglePlayPause = vi.fn();
    const requestFullscreenMock = vi.fn().mockResolvedValue(undefined);

    render(
      React.createElement(MusicVisualizerOverlay, {
        open: true,
        onClose,
        activeStation: SAMPLE_STATION,
        nowPlaying: SAMPLE_TRACK,
        isPlaying: true,
        dspActive: false,
        volume: 0.75,
        muted: false,
        isCurrentTrackLiked: true,
        canLikeTrack: true,
        onTogglePlayPause,
        onPrevious: vi.fn(),
        onNext: vi.fn(),
        onToggleLike: vi.fn(),
        onSetVolume: vi.fn(),
        onToggleMute: vi.fn(),
      }),
    );

    const overlay = screen.getByTestId('music-visualizer-overlay');
    Object.defineProperty(overlay, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreenMock,
    });

    // Keys 1..9 and 0 select modes directly
    fireEvent.keyDown(window, { key: '2' });
    expect(overlay.getAttribute('data-mode')).toBe('kaleidoscope');

    fireEvent.keyDown(window, { key: '4' });
    expect(overlay.getAttribute('data-mode')).toBe('prism');

    fireEvent.keyDown(window, { key: '6' });
    expect(overlay.getAttribute('data-mode')).toBe('synthwave');

    fireEvent.keyDown(window, { key: '7' });
    expect(overlay.getAttribute('data-mode')).toBe('fluid');

    fireEvent.keyDown(window, { key: '8' });
    expect(overlay.getAttribute('data-mode')).toBe('wave');

    fireEvent.keyDown(window, { key: '9' });
    expect(overlay.getAttribute('data-mode')).toBe('vortex');

    fireEvent.keyDown(window, { key: '0' });
    expect(overlay.getAttribute('data-mode')).toBe('fireflies');
    expect(window.localStorage.getItem('ez2listen-visualizer-mode')).toBe('fireflies');

    // M cycles to next mode (fireflies -> cyberpulse ... -> supernova -> mix -> kaleidoscope)
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('cyberpulse');
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('lightning');
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('hypercube');
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('supernova');
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('mix');
    fireEvent.keyDown(window, { key: 'm' });
    expect(overlay.getAttribute('data-mode')).toBe('kaleidoscope');

    // Shift+M cycles to previous mode (kaleidoscope -> mix -> supernova -> hypercube)
    fireEvent.keyDown(window, { key: 'M', shiftKey: true });
    expect(overlay.getAttribute('data-mode')).toBe('mix');
    fireEvent.keyDown(window, { key: 'M', shiftKey: true });
    expect(overlay.getAttribute('data-mode')).toBe('supernova');
    fireEvent.keyDown(window, { key: 'M', shiftKey: true });
    expect(overlay.getAttribute('data-mode')).toBe('hypercube');

    // H toggles Zen HUD visibility
    expect(overlay.getAttribute('data-hud-visible')).toBe('true');
    fireEvent.keyDown(window, { key: 'h' });
    expect(overlay.getAttribute('data-hud-visible')).toBe('false');
    expect(screen.getByTestId('visualizer-show-hud-button')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'H' });
    expect(overlay.getAttribute('data-hud-visible')).toBe('true');

    // Space toggles play/pause
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(onTogglePlayPause).toHaveBeenCalledTimes(1);

    // F triggers native Fullscreen request
    fireEvent.keyDown(window, { key: 'f' });
    expect(requestFullscreenMock).toHaveBeenCalledTimes(1);

    // Escape closes overlay when native fullscreen is not active
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders localized Romanian labels inside I18nProvider', () => {
    render(
      React.createElement(
        I18nProvider,
        { locale: 'ro' },
        React.createElement(MusicVisualizerOverlay, {
          open: true,
          onClose: vi.fn(),
          activeStation: SAMPLE_STATION,
          nowPlaying: SAMPLE_TRACK,
          isPlaying: true,
          dspActive: true,
          volume: 0.85,
          muted: false,
          isCurrentTrackLiked: false,
          canLikeTrack: true,
          onTogglePlayPause: vi.fn(),
          onPrevious: vi.fn(),
          onNext: vi.fn(),
          onToggleLike: vi.fn(),
          onSetVolume: vi.fn(),
          onToggleMute: vi.fn(),
        }),
      ),
    );

    expect(screen.getByText('Mix automat')).toBeTruthy();
    expect(screen.getByText('Caleidoscop')).toBeTruthy();
    expect(screen.getByText('Auroră')).toBeTruthy();
    expect(screen.getByText('Prismă')).toBeTruthy();
    expect(screen.getByText('Nebuloasă')).toBeTruthy();
    expect(screen.getByText('Synthwave')).toBeTruthy();
    expect(screen.getByText('Plasmă')).toBeTruthy();
    expect(screen.getByText('Valuri')).toBeTruthy();
    expect(screen.getByText('Vortex')).toBeTruthy();
    expect(screen.getByText('Licurici')).toBeTruthy();
    expect(screen.getByText('Cyber EQ')).toBeTruthy();
    expect(screen.getByText('Furtună')).toBeTruthy();
    expect(screen.getByText('Hipercub')).toBeTruthy();
    expect(screen.getByText('Supernovă')).toBeTruthy();
    expect(screen.getByText('Sincronizare audio live')).toBeTruthy();
  });
});
