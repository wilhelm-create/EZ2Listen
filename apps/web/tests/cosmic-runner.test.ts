import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { VisualizerPalette } from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    getLiveFrequencyData: () => null,
    getFrequencyData: () => new Uint8Array(128),
  }),
}));

import {
  BeatAnalyzer,
  createSyntheticBins,
  type AudioFeatures,
} from '../src/lib/game/beat-analyzer';
import {
  COSMIC_RUNNER_BEST_KEY,
  CosmicRunnerEngine,
} from '../src/lib/game/cosmic-runner-engine';
import { CosmicBeatGameOverlay } from '../src/components/CosmicBeatGameOverlay';
import { MusicVisualizerOverlay } from '../src/components/MusicVisualizerOverlay';
import { I18nProvider } from '../src/lib/i18n/context';

function makeFeatures(overrides: Partial<AudioFeatures> = {}): AudioFeatures {
  return {
    bass: 0.25,
    mid: 0.25,
    treble: 0.2,
    energy: 0.24,
    flux: 0,
    isBeat: false,
    beatStrength: 0,
    isDrop: false,
    source: 'live',
    ...overrides,
  };
}

function createMockCanvasContext(): CanvasRenderingContext2D {
  const gradientStub = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => gradientStub),
    createRadialGradient: vi.fn(() => gradientStub),
    globalAlpha: 1,
    fillStyle: '#000000',
    strokeStyle: '#ffffff',
    lineWidth: 1,
    shadowBlur: 0,
    shadowColor: 'transparent',
    font: '10px monospace',
    textAlign: 'left',
  } as unknown as CanvasRenderingContext2D;
}

const DEFAULT_PALETTE: VisualizerPalette = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

describe('BeatAnalyzer & createSyntheticBins', () => {
  it('createSyntheticBins is deterministic for identical inputs', () => {
    const a = createSyntheticBins(4.25, 128);
    const b = createSyntheticBins(4.25, 128);
    const c = createSyntheticBins(4.75, 128);

    expect(a.length).toBe(128);
    expect(Array.from(a)).toEqual(Array.from(b));
    expect(Array.from(a)).not.toEqual(Array.from(c));
  });

  it('detects beats on synthetic kick sequence and ignores flat signal', () => {
    const flatAnalyzer = new BeatAnalyzer();
    const flatBins = new Uint8Array(128).fill(48);
    let flatBeats = 0;

    for (let i = 0; i < 120; i++) {
      const res = flatAnalyzer.analyze(flatBins, 1 / 60);
      expect(res.source).toBe('live');
      if (res.isBeat) flatBeats += 1;
    }
    expect(flatBeats).toBe(0);

    const kickAnalyzer = new BeatAnalyzer();
    let detectedBeats = 0;
    const dt = 1 / 60;
    for (let i = 0; i < 300; i++) {
      const bins = createSyntheticBins(i * dt, 128);
      const res = kickAnalyzer.analyze(bins, dt);
      if (res.isBeat) detectedBeats += 1;
    }
    // 5 seconds at 118 BPM (~9-10 beats) should reliably trigger multiple beats
    expect(detectedBeats).toBeGreaterThanOrEqual(4);
  });

  it('falls back to synthetic source on null bins and recovers on live signal', () => {
    const analyzer = new BeatAnalyzer();

    const nullRes = analyzer.analyze(null, 1 / 60);
    expect(nullRes.source).toBe('synthetic');
    expect(nullRes.energy).toBeGreaterThan(0);

    // Silence for > 1.0s switches to synthetic, then loud live signal switches back
    const silentBins = new Uint8Array(128).fill(0);
    let lastSource: 'live' | 'synthetic' = 'live';
    for (let i = 0; i < 75; i++) {
      lastSource = analyzer.analyze(silentBins, 1 / 60).source;
    }
    expect(lastSource).toBe('synthetic');

    const liveBins = new Uint8Array(128).fill(90);
    const recovered = analyzer.analyze(liveBins, 1 / 60);
    expect(recovered.source).toBe('live');
  });

  it('detects sustained drop energy', () => {
    const analyzer = new BeatAnalyzer();
    let sawDrop = false;
    const dt = 1 / 30;
    // Run across 25 seconds to pass through the synthetic 18s..25.5s drop
    for (let i = 0; i < 750; i++) {
      const res = analyzer.analyze(createSyntheticBins(i * dt, 128), dt);
      if (res.isDrop) {
        sawDrop = true;
        break;
      }
    }
    expect(sawDrop).toBe(true);
  });
});

describe('CosmicRunnerEngine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('resets to ready state and moves ship up on thrust vs down on gravity', () => {
    const engine = new CosmicRunnerEngine(12345);
    engine.resize(960, 540);
    expect(engine.getSnapshot().state).toBe('ready');

    engine.start();
    const startSnap = engine.getSnapshot();
    expect(startSnap.state).toBe('playing');
    const initialY = startSnap.shipY;

    // Thrusting upward decreases Y in canvas coordinates
    for (let i = 0; i < 15; i++) {
      engine.update(1 / 60, { thrust: true }, makeFeatures());
    }
    const thrustY = engine.getSnapshot().shipY;
    expect(thrustY).toBeLessThan(initialY);

    // Releasing thrust applies gravity and moves Y downward
    engine.reset(12345);
    engine.start();
    for (let i = 0; i < 15; i++) {
      engine.update(1 / 60, { thrust: false }, makeFeatures());
    }
    const gravityY = engine.getSnapshot().shipY;
    expect(gravityY).toBeGreaterThan(initialY);
  });

  it('spawns spikes regularly on beats after grace period', () => {
    const engine = new CosmicRunnerEngine(777);
    engine.resize(960, 540);
    engine.start();

    expect(engine.getSnapshot().spikeCount).toBe(0);

    // Grace period (~2.8s): early beats do not spawn spikes yet
    engine.update(
      1 / 30,
      { thrust: false },
      makeFeatures({ isBeat: true, beatStrength: 0.85, flux: 0.28, bass: 0.8 }),
    );
    expect(engine.getSnapshot().spikeCount).toBe(0);

    // Advance past 3s while feeding alternating bass & melodic beats
    for (let i = 0; i < 140; i++) {
      const snap = engine.getSnapshot();
      const isBeat = i % 15 === 0;
      const isMelodic = i % 30 === 15;
      engine.update(
        1 / 30,
        { thrust: snap.shipY > 270 },
        makeFeatures({
          isBeat,
          beatStrength: isBeat ? 0.78 : 0,
          flux: isBeat ? 0.24 : 0,
          bass: isMelodic ? 0.25 : 0.75,
          bassFlux: isMelodic ? 0.04 : 0.28,
          mid: isMelodic ? 0.72 : 0.28,
          treble: isMelodic ? 0.65 : 0.2,
          highFlux: isMelodic ? 0.32 : 0.05,
        }),
      );
    }
    expect(engine.getSnapshot().spikeCount).toBeGreaterThanOrEqual(2);
  });

  it('spawns spikes and a UFO within 15-25s when driven by BeatAnalyzer synthetic signal', () => {
    const analyzer = new BeatAnalyzer();
    const engine = new CosmicRunnerEngine(2026);
    engine.resize(1280, 720);
    engine.start();

    let maxSpikesAt12s = 0;
    let sawUfoInWindow = false;
    const dt = 1 / 30;

    for (let frame = 0; frame < 750; frame++) {
      const tSec = frame * dt;
      const features = analyzer.analyze(null, dt);
      const snap = engine.getSnapshot();
      engine.update(dt, { thrust: snap.shipY > 360 }, features);
      const after = engine.getSnapshot();
      if (tSec <= 12.0) {
        maxSpikesAt12s = Math.max(maxSpikesAt12s, after.spikeCount);
      }
      if (tSec >= 14.0 && tSec <= 25.0 && after.ufoCount > 0) {
        sawUfoInWindow = true;
      }
    }

    expect(maxSpikesAt12s).toBeGreaterThanOrEqual(3);
    expect(sawUfoInWindow).toBe(true);
  });

  it('reduces lives on collision and transitions to gameover after 3 hits', () => {
    const engine = new CosmicRunnerEngine(999);
    engine.resize(960, 540);
    engine.start();

    let sawTwoLives = false;
    let sawOneLife = false;
    // Free-fall into floor repeatedly across invulnerability windows
    for (let i = 0; i < 360; i++) {
      engine.update(1 / 30, { thrust: false }, makeFeatures());
      const snap = engine.getSnapshot();
      if (snap.lives === 2) sawTwoLives = true;
      if (snap.lives === 1) sawOneLife = true;
      if (snap.state === 'gameover') break;
    }

    const finalSnap = engine.getSnapshot();
    expect(sawTwoLives).toBe(true);
    expect(sawOneLife).toBe(true);
    expect(finalSnap.lives).toBe(0);
    expect(finalSnap.state).toBe('gameover');
  });

  it('collects orbs to increase combo/score and persists best score in localStorage', () => {
    const engine = new CosmicRunnerEngine(2026);
    engine.resize(960, 540);
    engine.start();

    let prevScore = 0;
    for (let frame = 0; frame < 420; frame++) {
      const snapBefore = engine.getSnapshot();
      const targetY = snapBefore.nextOrbY ?? 270;
      const shouldThrust = snapBefore.shipY > targetY + 4;
      const isBeatFrame = frame % 20 === 0;
      engine.update(
        1 / 30,
        { thrust: shouldThrust },
        makeFeatures({
          isBeat: isBeatFrame,
          beatStrength: isBeatFrame ? 0.45 : 0,
          flux: isBeatFrame ? 0.1 : 0,
        }),
      );
      const snapAfter = engine.getSnapshot();
      expect(snapAfter.score).toBeGreaterThanOrEqual(prevScore);
      prevScore = snapAfter.score;
      if (snapAfter.orbs >= 2) break;
    }

    const snap = engine.getSnapshot();
    expect(snap.orbs).toBeGreaterThanOrEqual(1);
    expect(snap.combo).toBeGreaterThanOrEqual(2);
    expect(snap.score).toBeGreaterThan(0);

    const storedBest = Number.parseInt(
      window.localStorage.getItem(COSMIC_RUNNER_BEST_KEY) ?? '0',
      10,
    );
    expect(storedBest).toBe(snap.best);
    expect(storedBest).toBeGreaterThan(0);
  });

  it('renders cleanly to a mocked CanvasRenderingContext2D', () => {
    const engine = new CosmicRunnerEngine(42);
    const ctx = createMockCanvasContext();
    engine.resize(800, 500);
    engine.start();
    engine.update(
      1 / 60,
      { thrust: true },
      makeFeatures({ isBeat: true, beatStrength: 0.9, isDrop: true, bass: 0.85 }),
    );
    expect(() => engine.render(ctx, 800, 500, 1.5)).not.toThrow();
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});

describe('CosmicBeatGameOverlay & MusicVisualizerOverlay integration', () => {
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext;
  let rafQueue: Array<FrameRequestCallback>;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    window.localStorage.clear();
    rafQueue = [];
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => null,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    rafSpy.mockRestore();
    cafSpy.mockRestore();
    vi.clearAllMocks();
  });

  it('opens CosmicBeatGameOverlay gracefully when canvas ctx is null, shows Start, and calls onClose', () => {
    const onClose = vi.fn();
    const onTogglePlayPause = vi.fn();

    render(
      React.createElement(CosmicBeatGameOverlay, {
        open: true,
        onClose,
        palette: DEFAULT_PALETTE,
        isPlaying: false,
        onTogglePlayPause,
        trackTitle: 'Midnight City',
        trackSubtitle: 'Synthwave FM',
      }),
    );

    const dialog = screen.getByTestId('cosmic-game-overlay');
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('data-phase')).toBe('start');
    expect(screen.getByText('Cosmic Beat Runner')).toBeTruthy();
    expect(screen.getByTestId('cosmic-game-signal-badge').textContent).toContain('Demo signal');

    const startBtn = screen.getByTestId('cosmic-game-start-button');
    expect(startBtn).toBeTruthy();
    fireEvent.click(startBtn);
    expect(dialog.getAttribute('data-phase')).toBe('countdown');
    expect(screen.getByTestId('cosmic-game-countdown')).toBeTruthy();

    // Advance one rAF frame safely even with null 2d context
    act(() => {
      rafQueue.shift()?.(32);
    });

    const closeBtn = screen.getByTestId('cosmic-game-close-button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('launches from MusicVisualizerOverlay and isolates game keyboard events from visualizer', () => {
    const onCloseVisualizer = vi.fn();
    const onTogglePlayPause = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'ro' },
        React.createElement(MusicVisualizerOverlay, {
          open: true,
          onClose: onCloseVisualizer,
          activeStation: null,
          nowPlaying: null,
          isPlaying: true,
          dspActive: false,
          volume: 0.8,
          muted: false,
          isCurrentTrackLiked: false,
          canLikeTrack: false,
          onTogglePlayPause,
          onPrevious: vi.fn(),
          onNext: vi.fn(),
          onToggleLike: vi.fn(),
          onSetVolume: vi.fn(),
          onToggleMute: vi.fn(),
        }),
      ),
    );

    const launchBtn = screen.getByTestId('open-cosmic-game-button');
    expect(launchBtn.textContent).toContain('Joc');
    expect(screen.queryByTestId('cosmic-game-overlay')).toBeNull();

    fireEvent.click(launchBtn);

    const gameOverlay = screen.getByTestId('cosmic-game-overlay');
    expect(gameOverlay).toBeTruthy();

    // Pressing Space while game is open should NOT trigger visualizer play/pause
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(onTogglePlayPause).not.toHaveBeenCalled();

    // Pressing Escape on start menu closes game overlay, NOT the visualizer underneath
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('cosmic-game-overlay')).toBeNull();
    expect(onCloseVisualizer).not.toHaveBeenCalled();
  });
});
