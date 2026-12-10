// @vitest-environment jsdom
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_APP_SETTINGS,
  MusicVisualizerEngine,
  VISUALIZER_MODES,
  type Station,
} from '@ez2listen/core';
import { usePlayerStore } from '../../src/renderer/store/use-player-store';
import { getDesktopAudioEngine } from '../../src/renderer/audio/audio-engine';
import { MusicVisualizerCanvas } from '../../src/renderer/components/player/MusicVisualizerCanvas';
import { AmbientFullscreenView } from '../../src/renderer/views/AmbientFullscreenView';
import { PlayerBar } from '../../src/renderer/components/player/PlayerBar';

const SAMPLE_STATION: Station = {
  id: 'radioparadise:main',
  providerId: 'radioparadise',
  remoteId: 'main',
  name: 'Radio Paradise — Main Mix',
  brandName: 'Radio Paradise',
  description: 'Eclectic ad-free FLAC music radio',
  adFreeTier: 'verified_zero_ads',
  tags: ['eclectic', 'flac', 'zero-ads'],
  accentPrimary: '#8B5CF6',
  accentSecondary: '#38BDF8',
  streams: [
    {
      url: 'https://stream.radioparadise.com/flac',
      protocol: 'direct',
      codec: 'FLAC',
      bitrateKbps: 900,
    },
  ],
};

function createMockCanvas2dContext(): CanvasRenderingContext2D {
  const gradient = {
    addColorStop: vi.fn(),
  } as unknown as CanvasGradient;

  return {
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    transform: vi.fn(),
    setTransform: vi.fn(),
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
    roundRect: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    shadowBlur: 0,
    shadowColor: 'transparent',
    lineCap: 'round',
    lineJoin: 'round',
  } as unknown as CanvasRenderingContext2D;
}

beforeEach(() => {
  window.localStorage.clear();
  usePlayerStore.setState({
    initialized: false,
    activeView: 'discover',
    stations: [SAMPLE_STATION],
    activeStation: SAMPLE_STATION,
    nowPlaying: null,
    isPlaying: true,
    isBuffering: false,
    isFullscreen: true,
    likedSongs: [],
    pinnedStations: [],
    settings: { ...DEFAULT_APP_SETTINGS },
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('MusicVisualizerCanvas', () => {
  it('renders canvas, caps DPR at 1.5, reads live FFT bins, and invokes MusicVisualizerEngine.render', () => {
    const mockCtx = createMockCanvas2dContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);

    const mockBins = new Uint8Array(64);
    mockBins[2] = 210;
    mockBins[12] = 160;
    const freqSpy = vi
      .spyOn(getDesktopAudioEngine(), 'getFrequencyData')
      .mockReturnValue(mockBins);

    const renderSpy = vi.spyOn(MusicVisualizerEngine.prototype, 'render');

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      value: 3,
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 1280,
      height: 720,
      top: 0,
      left: 0,
      right: 1280,
      bottom: 720,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(
      createElement(MusicVisualizerCanvas, {
        isPlaying: true,
        mode: 'kaleidoscope',
        intensity: 1.35,
        accentPrimary: '#8B5CF6',
        accentSecondary: '#38BDF8',
      }),
    );

    const canvas = container.querySelector('canvas[data-visualizer-canvas="true"]') as HTMLCanvasElement;
    expect(canvas).toBeTruthy();
    expect(canvas.getAttribute('data-visualizer-mode')).toBe('kaleidoscope');

    // DPR is capped at 1.5 (default fallback 1280x720 -> 1920x1080)
    expect(canvas.width).toBe(1920);
    expect(canvas.height).toBe(1080);

    // Run one animation frame
    expect(rafCallbacks.length).toBeGreaterThan(0);
    act(() => {
      rafCallbacks[0]?.(16.67);
    });

    expect(freqSpy).toHaveBeenCalled();
    expect(renderSpy).toHaveBeenCalledTimes(1);
    const frameInput = renderSpy.mock.calls[0]?.[3];
    expect(frameInput?.mode).toBe('kaleidoscope');
    expect(frameInput?.isPlaying).toBe(true);
    expect(frameInput?.intensity).toBe(1.35);
    expect(frameInput?.reducedMotion).toBe(true);
    expect(frameInput?.bins).toBe(mockBins);
    expect(frameInput?.palette?.primary).toBe('#8B5CF6');
    expect(frameInput?.palette?.secondary).toBe('#38BDF8');
  });

  it('invokes onActiveMixSceneChange only when engine.getActiveMixScene() changes', () => {
    const mockCtx = createMockCanvas2dContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);
    vi.spyOn(getDesktopAudioEngine(), 'getFrequencyData').mockReturnValue(new Uint8Array(64));

    let currentScene: 'kaleidoscope' | 'synthwave' | 'fireflies' = 'kaleidoscope';
    vi.spyOn(MusicVisualizerEngine.prototype, 'getActiveMixScene').mockImplementation(
      () => currentScene,
    );

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const onActiveMixSceneChange = vi.fn();

    render(
      createElement(MusicVisualizerCanvas, {
        isPlaying: true,
        mode: 'mix',
        onActiveMixSceneChange,
      }),
    );

    // Frame 1: initial scene emitted once
    act(() => {
      rafCallbacks[0]?.(16.67);
    });
    expect(onActiveMixSceneChange).toHaveBeenCalledTimes(1);
    expect(onActiveMixSceneChange).toHaveBeenLastCalledWith('kaleidoscope');

    // Frame 2: same scene -> no duplicate callback / no extra React re-render
    act(() => {
      rafCallbacks[1]?.(33.34);
    });
    expect(onActiveMixSceneChange).toHaveBeenCalledTimes(1);

    // Frame 3: scene advances to synthwave -> callback fires
    currentScene = 'synthwave';
    act(() => {
      rafCallbacks[2]?.(50.0);
    });
    expect(onActiveMixSceneChange).toHaveBeenCalledTimes(2);
    expect(onActiveMixSceneChange).toHaveBeenLastCalledWith('synthwave');

    // Frame 4: still synthwave -> stays at 2 calls
    act(() => {
      rafCallbacks[3]?.(66.67);
    });
    expect(onActiveMixSceneChange).toHaveBeenCalledTimes(2);

    // Frame 5: advances to fireflies -> callback fires
    currentScene = 'fireflies';
    act(() => {
      rafCallbacks[4]?.(83.34);
    });
    expect(onActiveMixSceneChange).toHaveBeenCalledTimes(3);
    expect(onActiveMixSceneChange).toHaveBeenLastCalledWith('fireflies');
  });

  it('pauses rAF when !isPlaying or document.hidden, resumes on visibilitychange, and guards onMetrics', () => {
    const mockCtx = createMockCanvas2dContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);
    vi.spyOn(getDesktopAudioEngine(), 'getFrequencyData').mockReturnValue(new Uint8Array(64));

    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    const cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    let hidden = false;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => hidden,
    });

    const onMetrics = vi.fn();
    const renderSpy = vi.spyOn(MusicVisualizerEngine.prototype, 'render').mockReturnValue({
      bass: 0.2,
      mid: 0.1,
      treble: 0.1,
      energy: 0.15,
      beat: 0,
      peakFlux: 0.05,
      isLiveFft: true,
    });

    try {
      const { rerender } = render(
        createElement(MusicVisualizerCanvas, {
          isPlaying: true,
          mode: 'kaleidoscope',
          onMetrics,
        }),
      );

      expect(rafSpy).toHaveBeenCalledTimes(1);

      // Frame 1 at 200ms emits metrics once
      act(() => {
        rafCallbacks[0]?.(200);
      });
      expect(onMetrics).toHaveBeenCalledTimes(1);
      expect(rafSpy).toHaveBeenCalledTimes(2);

      // Frame 2 at 400ms with identical metrics does NOT emit again
      act(() => {
        rafCallbacks[1]?.(400);
      });
      expect(onMetrics).toHaveBeenCalledTimes(1);
      expect(rafSpy).toHaveBeenCalledTimes(3);

      // Tab hidden pauses loop via cancelAnimationFrame
      hidden = true;
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
      expect(cafSpy).toHaveBeenCalled();

      // Tab visible again while playing resumes loop
      hidden = false;
      const callsBeforeResume = rafSpy.mock.calls.length;
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
      expect(rafSpy.mock.calls.length).toBe(callsBeforeResume + 1);

      // Pausing playback renders one idle frame and does not reschedule rAF
      rerender(
        createElement(MusicVisualizerCanvas, {
          isPlaying: false,
          mode: 'kaleidoscope',
          onMetrics,
        }),
      );
      const callsOnPause = rafSpy.mock.calls.length;
      act(() => {
        rafCallbacks[rafCallbacks.length - 1]?.(600);
      });
      expect(renderSpy).toHaveBeenCalled();
      expect(rafSpy.mock.calls.length).toBe(callsOnPause);
    } finally {
      delete (document as unknown as { hidden?: boolean }).hidden;
    }
  });
});

describe('AmbientFullscreenView visualizer upgrade', () => {
  it('defaults to mix mode, renders all 10 modes with icons, switches modes & intensity, and persists in localStorage', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const { container } = render(createElement(AmbientFullscreenView));

    const canvas = container.querySelector('canvas[data-visualizer-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(canvas?.getAttribute('data-visualizer-mode')).toBe('mix');
    expect(canvas?.getAttribute('data-visualizer-intensity')).toBe('1');

    // All 14 modes from VISUALIZER_MODES are rendered in the toolbar with icons
    const expectedIds = [
      'mix',
      'kaleidoscope',
      'aurora',
      'prism',
      'nebula',
      'synthwave',
      'fluid',
      'wave',
      'vortex',
      'fireflies',
      'cyberpulse',
      'lightning',
      'hypercube',
      'supernova',
    ] as const;
    expect(VISUALIZER_MODES).toHaveLength(14);
    expect(VISUALIZER_MODES.map((m) => m.id)).toEqual(expectedIds);

    for (const modeMeta of VISUALIZER_MODES) {
      const btn = container.querySelector(`button[data-mode-id="${modeMeta.id}"]`);
      expect(btn).toBeTruthy();
      expect(btn?.querySelector('svg')).toBeTruthy();
    }

    // Active Auto Mix scene badge is shown while in mix mode
    const mixBadge = screen.getByTestId('active-mix-scene-badge');
    expect(mixBadge.textContent).toContain('Auto Mix ·');

    // Switch through existing & new modes by clicking
    for (const targetId of [
      'kaleidoscope',
      'synthwave',
      'fluid',
      'wave',
      'vortex',
      'fireflies',
      'cyberpulse',
      'lightning',
      'hypercube',
      'supernova',
    ] as const) {
      const btn = container.querySelector(`button[data-mode-id="${targetId}"]`) as HTMLButtonElement;
      fireEvent.click(btn);
      expect(btn.getAttribute('aria-pressed')).toBe('true');
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe(targetId);
      expect(window.localStorage.getItem('ez2listen.desktop.visualizer.mode')).toBe(targetId);
    }

    // Active Auto Mix scene badge is hidden when a fixed scene is selected
    expect(screen.queryByTestId('active-mix-scene-badge')).toBeNull();

    // Switch intensity to Vivid (1.35) and Calm (0.65)
    const vividBtn = container.querySelector('button[data-intensity-id="vivid"]') as HTMLButtonElement;
    fireEvent.click(vividBtn);
    expect(vividBtn.getAttribute('aria-pressed')).toBe('true');
    expect(canvas?.getAttribute('data-visualizer-intensity')).toBe('1.35');

    const calmBtn = container.querySelector('button[data-intensity-id="calm"]') as HTMLButtonElement;
    fireEvent.click(calmBtn);
    expect(calmBtn.getAttribute('aria-pressed')).toBe('true');
    expect(canvas?.getAttribute('data-visualizer-intensity')).toBe('0.65');
  });

  it('restores any of the 10 persisted modes from localStorage and updates Auto Mix active scene label', () => {
    window.localStorage.setItem('ez2listen.desktop.visualizer.mode', 'vortex');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const { container, unmount } = render(createElement(AmbientFullscreenView));
    const canvas = container.querySelector('canvas[data-visualizer-canvas="true"]');
    expect(canvas?.getAttribute('data-visualizer-mode')).toBe('vortex');
    unmount();

    // Now test Auto Mix live scene label updates from engine.getActiveMixScene()
    window.localStorage.setItem('ez2listen.desktop.visualizer.mode', 'mix');
    const mockCtx = createMockCanvas2dContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);
    vi.spyOn(getDesktopAudioEngine(), 'getFrequencyData').mockReturnValue(new Uint8Array(64));
    vi.spyOn(MusicVisualizerEngine.prototype, 'getActiveMixScene').mockReturnValue('synthwave');

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    render(createElement(AmbientFullscreenView));
    act(() => {
      rafCallbacks[0]?.(16.67);
    });

    const mixBadge = screen.getByTestId('active-mix-scene-badge');
    const synthwaveName = VISUALIZER_MODES.find((m) => m.id === 'synthwave')?.name ?? 'Synthwave';
    expect(mixBadge.textContent).toContain(`Auto Mix · ${synthwaveName}`);
  });

  it('toggles Pure Visuals (Zen) mode to hide station card & QR panel, and auto-hides toolbar on idle', () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const { container } = render(createElement(AmbientFullscreenView));

    // Turn on QR pill first so we verify Pure Visuals hides both station overlay & QR pill
    fireEvent.click(screen.getByRole('button', { name: /Show ez2listen\.com QR/i }));
    expect(screen.getByTestId('ambient-station-overlay')).toBeTruthy();
    expect(screen.getByLabelText('ez2listen.com QR Corner Pill')).toBeTruthy();

    // Activate Pure Visuals Zen Mode
    const pureBtn = screen.getByTestId('pure-visuals-toggle');
    fireEvent.click(pureBtn);
    expect(pureBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByTestId('ambient-station-overlay')).toBeNull();
    expect(screen.queryByLabelText('ez2listen.com QR Corner Pill')).toBeNull();
    // Canvas remains mounted and full-bleed
    expect(container.querySelector('canvas[data-visualizer-canvas="true"]')).toBeTruthy();

    // After 3.5s idle, controls auto-hide
    const root = container.querySelector('[data-ambient-fullscreen="true"]');
    expect(root?.getAttribute('data-controls-visible')).toBe('true');
    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(root?.getAttribute('data-controls-visible')).toBe('false');

    // Mouse move wakes controls back up
    fireEvent.mouseMove(window);
    expect(root?.getAttribute('data-controls-visible')).toBe('true');

    // Exiting Pure Visuals restores station overlay & QR pill
    fireEvent.click(pureBtn);
    expect(screen.getByTestId('ambient-station-overlay')).toBeTruthy();
    expect(screen.getByLabelText('ez2listen.com QR Corner Pill')).toBeTruthy();
  });

  it('supports keyboard shortcuts: 1-9 & 0 select modes 1..10, M / Shift+M cycle mode, H toggles Pure Visuals, F toggles native fullscreen', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const toggleFsMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, 'ez2listen', {
      configurable: true,
      value: {
        toggleFullscreen: toggleFsMock,
      },
    });

    try {
      const { container } = render(createElement(AmbientFullscreenView));
      const canvas = container.querySelector('canvas[data-visualizer-canvas="true"]');

      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('mix');

      // M cycles forward: mix -> kaleidoscope -> aurora
      fireEvent.keyDown(window, { key: 'm' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('kaleidoscope');
      fireEvent.keyDown(window, { key: 'M' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('aurora');

      // Shift+M cycles backward: aurora -> kaleidoscope -> mix -> supernova (wraps around)
      fireEvent.keyDown(window, { key: 'M', shiftKey: true });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('kaleidoscope');
      fireEvent.keyDown(window, { key: 'm', shiftKey: true });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('mix');
      fireEvent.keyDown(window, { key: 'M', shiftKey: true });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('supernova');

      // M from supernova wraps forward back to mix
      fireEvent.keyDown(window, { key: 'm' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('mix');

      // Direct number shortcuts 6-9 and 0 select the 5 new modes
      fireEvent.keyDown(window, { key: '6' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('synthwave');
      fireEvent.keyDown(window, { key: '7' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('fluid');
      fireEvent.keyDown(window, { key: '8' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('wave');
      fireEvent.keyDown(window, { key: '9' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('vortex');
      fireEvent.keyDown(window, { key: '0' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('fireflies');
      fireEvent.keyDown(window, { key: '1' });
      expect(canvas?.getAttribute('data-visualizer-mode')).toBe('mix');

      // H toggles Pure Visuals Zen mode
      expect(screen.getByTestId('ambient-station-overlay')).toBeTruthy();
      fireEvent.keyDown(window, { key: 'h' });
      expect(screen.queryByTestId('ambient-station-overlay')).toBeNull();
      fireEvent.keyDown(window, { key: 'H' });
      expect(screen.getByTestId('ambient-station-overlay')).toBeTruthy();

      // F invokes native Electron fullscreen toggle
      fireEvent.keyDown(window, { key: 'f' });
      expect(toggleFsMock).toHaveBeenCalledTimes(1);
    } finally {
      delete (window as unknown as { ez2listen?: unknown }).ez2listen;
    }
  });
});

describe('PlayerBar visualizer launcher', () => {
  it('renders a prominent accessible Visuals button that toggles fullscreen mode', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const toggleFullscreenSpy = vi.fn().mockResolvedValue(undefined);
    usePlayerStore.setState({
      isFullscreen: false,
      toggleFullscreen: toggleFullscreenSpy,
    });

    render(createElement(PlayerBar));

    const visualsBtn = screen.getByRole('button', {
      name: /Fullscreen Music Visualizer/i,
    });
    expect(visualsBtn).toBeTruthy();
    expect(visualsBtn.textContent).toContain('Visuals');

    fireEvent.click(visualsBtn);
    expect(toggleFullscreenSpy).toHaveBeenCalledTimes(1);
  });
});
