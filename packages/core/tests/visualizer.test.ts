import { describe, expect, it } from 'vitest';
import {
  MIX_SCENE_ORDER,
  MusicVisualizerEngine,
  VISUALIZER_MODES,
  extractAudioMetrics,
  type AudioReactiveMetrics,
  type VisualizerModeId,
  type VisualizerSceneId,
} from '../src/index';

interface MockCanvasBundle {
  ctx: CanvasRenderingContext2D;
  counts: {
    save: number;
    restore: number;
    fillRect: number;
    fill: number;
    stroke: number;
    beginPath: number;
    arc: number;
    bezierCurveTo: number;
    quadraticCurveTo: number;
    createRadialGradient: number;
    createLinearGradient: number;
    fillsByComposite: Record<string, number>;
  };
}

function createMockCanvas2D(options?: { omitGradients?: boolean }): MockCanvasBundle {
  const counts = {
    save: 0,
    restore: 0,
    fillRect: 0,
    fill: 0,
    stroke: 0,
    beginPath: 0,
    arc: 0,
    bezierCurveTo: 0,
    quadraticCurveTo: 0,
    createRadialGradient: 0,
    createLinearGradient: 0,
    fillsByComposite: {} as Record<string, number>,
  };

  const noop = () => undefined;
  const makeGradient = () => ({
    addColorStop: noop,
  });

  const ctxObj: Record<string, unknown> = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    save: () => {
      counts.save += 1;
    },
    restore: () => {
      counts.restore += 1;
    },
    translate: noop,
    rotate: noop,
    scale: noop,
    fillRect: () => {
      counts.fillRect += 1;
    },
    clearRect: noop,
    beginPath: () => {
      counts.beginPath += 1;
    },
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: () => {
      counts.arc += 1;
    },
    bezierCurveTo: () => {
      counts.bezierCurveTo += 1;
    },
    quadraticCurveTo: () => {
      counts.quadraticCurveTo += 1;
    },
    fill: () => {
      counts.fill += 1;
      const op = String(ctxObj.globalCompositeOperation);
      counts.fillsByComposite[op] = (counts.fillsByComposite[op] ?? 0) + 1;
    },
    stroke: () => {
      counts.stroke += 1;
    },
  };

  if (!options?.omitGradients) {
    ctxObj.createRadialGradient = () => {
      counts.createRadialGradient += 1;
      return makeGradient();
    };
    ctxObj.createLinearGradient = () => {
      counts.createLinearGradient += 1;
      return makeGradient();
    };
  }

  return {
    ctx: ctxObj as unknown as CanvasRenderingContext2D,
    counts,
  };
}

function createFftBins(length: number, fillFn: (index: number) => number): Uint8Array {
  const bins = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bins[i] = Math.max(0, Math.min(255, Math.round(fillFn(i))));
  }
  return bins;
}

function expectValidMetrics(metrics: AudioReactiveMetrics): void {
  for (const key of ['bass', 'mid', 'treble', 'energy', 'beat', 'peakFlux'] as const) {
    expect(Number.isFinite(metrics[key])).toBe(true);
    expect(metrics[key]).toBeGreaterThanOrEqual(0);
    expect(metrics[key]).toBeLessThanOrEqual(1);
  }
  expect(typeof metrics.isLiveFft).toBe('boolean');
}

describe('VISUALIZER_MODES', () => {
  it('exposes all fourteen modes with complete metadata and includes all thirteen scenes in MIX_SCENE_ORDER', () => {
    expect(VISUALIZER_MODES).toHaveLength(14);
    const ids = VISUALIZER_MODES.map((mode) => mode.id);
    expect(ids).toEqual([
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
    ]);
    expect(MIX_SCENE_ORDER).toEqual([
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
    ]);

    for (const mode of VISUALIZER_MODES) {
      expect(mode.name.trim().length).toBeGreaterThan(0);
      expect(mode.shortLabel.trim().length).toBeGreaterThan(0);
      expect(mode.description.trim().length).toBeGreaterThan(10);
    }
  });
});

describe('extractAudioMetrics', () => {
  it('separates bass, mid, and treble bands accurately from live FFT bins', () => {
    const bassHeavy = createFftBins(64, (i) => (i < 8 ? 235 : 0));
    const bassMetrics = extractAudioMetrics(bassHeavy, true, 1.0);
    expectValidMetrics(bassMetrics);
    expect(bassMetrics.isLiveFft).toBe(true);
    expect(bassMetrics.bass).toBeGreaterThan(0.8);
    expect(bassMetrics.mid).toBeLessThan(0.05);
    expect(bassMetrics.treble).toBeLessThan(0.05);

    const midHeavy = createFftBins(64, (i) => (i >= 10 && i < 32 ? 210 : 0));
    const midMetrics = extractAudioMetrics(midHeavy, true, 1.0);
    expectValidMetrics(midMetrics);
    expect(midMetrics.isLiveFft).toBe(true);
    expect(midMetrics.mid).toBeGreaterThan(0.75);
    expect(midMetrics.bass).toBeLessThan(0.05);
    expect(midMetrics.treble).toBeLessThan(0.05);

    const trebleHeavy = createFftBins(64, (i) => (i >= 36 ? 200 : 0));
    const trebleMetrics = extractAudioMetrics(trebleHeavy, true, 1.0);
    expectValidMetrics(trebleMetrics);
    expect(trebleMetrics.isLiveFft).toBe(true);
    expect(trebleMetrics.treble).toBeGreaterThan(0.75);
    expect(trebleMetrics.bass).toBeLessThan(0.05);
  });

  it('detects sudden beat transients and smoothly decays beat impulse over time', () => {
    const quietBins = createFftBins(64, () => 18);
    const kickBins = createFftBins(64, (i) => (i < 10 ? 245 : i < 30 ? 110 : 40));

    const baseline = extractAudioMetrics(quietBins, true, 1.0);
    expect(baseline.isLiveFft).toBe(true);
    expect(baseline.beat).toBe(0);

    const hit = extractAudioMetrics(kickBins, true, 1.016, baseline, 1 / 60);
    expectValidMetrics(hit);
    expect(hit.isLiveFft).toBe(true);
    expect(hit.beat).toBeGreaterThan(0.5);
    expect(hit.peakFlux).toBeGreaterThan(0.35);

    let decaying = hit;
    for (let step = 0; step < 30; step += 1) {
      decaying = extractAudioMetrics(quietBins, true, 1.032 + step * (1 / 60), decaying, 1 / 60);
    }
    expectValidMetrics(decaying);
    expect(decaying.beat).toBeLessThan(hit.beat * 0.25);
    expect(decaying.peakFlux).toBeLessThan(hit.peakFlux * 0.35);
  });

  it('generates an expressive procedural groove when playing with null or silent FFT bins', () => {
    const zeroBins = new Uint8Array(64);
    const lowNoiseBins = createFftBins(64, () => 2); // <= 3 threshold

    const samples: AudioReactiveMetrics[] = [];
    let prev: AudioReactiveMetrics | undefined;
    for (let i = 0; i < 90; i += 1) {
      const bins = i % 3 === 0 ? null : i % 3 === 1 ? zeroBins : lowNoiseBins;
      prev = extractAudioMetrics(bins, true, i * (1 / 30), prev, 1 / 30);
      expectValidMetrics(prev);
      expect(prev.isLiveFft).toBe(false);
      samples.push(prev);
    }

    const bassValues = samples.map((s) => s.bass);
    const beatValues = samples.map((s) => s.beat);
    const energyValues = samples.map((s) => s.energy);

    expect(Math.max(...bassValues) - Math.min(...bassValues)).toBeGreaterThan(0.15);
    expect(Math.max(...beatValues)).toBeGreaterThan(0.45);
    expect(Math.max(...energyValues)).toBeGreaterThan(0.3);
  });

  it('drifts calmly when paused and decays residual beat', () => {
    const activeKick = extractAudioMetrics(
      createFftBins(64, (i) => (i < 10 ? 250 : 90)),
      true,
      2.0,
    );
    expect(activeKick.beat).toBeGreaterThan(0.5);

    let paused = activeKick;
    for (let i = 0; i < 60; i += 1) {
      paused = extractAudioMetrics(null, false, 2.0 + i * (1 / 30), paused, 1 / 30);
    }
    expectValidMetrics(paused);
    expect(paused.isLiveFft).toBe(false);
    expect(paused.energy).toBeLessThan(0.2);
    expect(paused.beat).toBeLessThan(0.05);
  });

  it('isolates bass, mid, and treble cleanly on high-resolution 512-bin (fftSize=1024) FFT arrays', () => {
    // At 48 kHz with 512 bins (~46.8 Hz/bin): kick is bins 1..5, mid is bins 10..45, treble is bins 80..220
    const kick512 = createFftBins(512, (i) => (i >= 1 && i <= 5 ? 230 : 0));
    const kickMetrics = extractAudioMetrics(kick512, true, 1.0);
    expectValidMetrics(kickMetrics);
    expect(kickMetrics.isLiveFft).toBe(true);
    expect(kickMetrics.bass).toBeGreaterThan(0.75);
    expect(kickMetrics.mid).toBeLessThan(0.05);
    expect(kickMetrics.treble).toBeLessThan(0.05);

    const mid512 = createFftBins(512, (i) => (i >= 10 && i <= 45 ? 205 : 0));
    const midMetrics = extractAudioMetrics(mid512, true, 1.0);
    expect(midMetrics.mid).toBeGreaterThan(0.7);
    expect(midMetrics.bass).toBeLessThan(0.05);
    expect(midMetrics.treble).toBeLessThan(0.05);

    const treble512 = createFftBins(512, (i) => (i >= 80 && i <= 220 ? 195 : 0));
    const trebleMetrics = extractAudioMetrics(treble512, true, 1.0);
    expect(trebleMetrics.treble).toBeGreaterThan(0.7);
    expect(trebleMetrics.bass).toBeLessThan(0.05);
  });
});

describe('MusicVisualizerEngine', () => {
  const allModes: VisualizerModeId[] = [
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
  ];
  const newScenes: VisualizerSceneId[] = [
    'synthwave',
    'fluid',
    'wave',
    'vortex',
    'fireflies',
    'cyberpulse',
    'lightning',
    'hypercube',
    'supernova',
  ];

  it.each(allModes)('renders %s mode cleanly with balanced canvas state', (mode) => {
    const engine = new MusicVisualizerEngine();
    const { ctx, counts } = createMockCanvas2D();
    const liveBins = createFftBins(64, (i) => 40 + ((i * 19) % 190));

    let lastMetrics = engine.getMetrics();
    for (let frame = 0; frame < 6; frame += 1) {
      lastMetrics = engine.render(ctx, 960, 540, {
        bins: liveBins,
        isPlaying: true,
        dtSec: 1 / 60,
        mode,
        palette: {
          primary: '#6366F1',
          secondary: '#06B6D4',
          tertiary: '#F472B6',
        },
        intensity: 1.15,
      });
    }

    expectValidMetrics(lastMetrics);
    expect(lastMetrics.isLiveFft).toBe(true);
    expect(counts.fillRect).toBeGreaterThan(0);
    expect(counts.fill + counts.stroke).toBeGreaterThan(20);
    expect(counts.save).toBe(counts.restore);
  });

  it.each(newScenes)('renders %s cleanly under Vivid 1.35, reducedMotion, fallback audio, and zero-size safety', (scene) => {
    const engine = new MusicVisualizerEngine();
    const { ctx, counts } = createMockCanvas2D();
    const punchyBins = createFftBins(64, (i) => (i < 12 ? 245 : i > 40 ? 225 : 155));

    // Zero-size safety guard
    const zeroMetrics = engine.render(ctx, 0, 0, {
      bins: punchyBins,
      isPlaying: true,
      dtSec: 1 / 60,
      mode: scene,
      intensity: 1.35,
    });
    expectValidMetrics(zeroMetrics);
    expect(counts.fillRect).toBe(0);
    expect(counts.save).toBe(0);

    // Vivid 1.35 with live FFT (multiple frames to trigger ripples/shockwaves/motion)
    for (let frame = 0; frame < 12; frame += 1) {
      const m = engine.render(ctx, 1280, 720, {
        bins: frame % 4 === 0 ? punchyBins : createFftBins(64, () => 45),
        isPlaying: true,
        dtSec: 1 / 30,
        mode: scene,
        intensity: 1.35,
      });
      expectValidMetrics(m);
    }

    // Fallback synthesis (null bins) + reducedMotion
    for (let frame = 0; frame < 6; frame += 1) {
      const m = engine.render(ctx, 1280, 720, {
        bins: null,
        isPlaying: true,
        dtSec: 1 / 30,
        mode: scene,
        intensity: 1.0,
        reducedMotion: true,
      });
      expectValidMetrics(m);
      expect(m.isLiveFft).toBe(false);
    }

    expect(counts.fill + counts.stroke).toBeGreaterThan(40);
    expect(counts.save).toBe(counts.restore);
  });

  it('cycles smoothly through all thirteen scenes in mix mode over simulated time including crossfades', () => {
    const engine = new MusicVisualizerEngine();
    const { ctx, counts } = createMockCanvas2D();
    const bins = createFftBins(64, (i) => (i < 8 ? 220 : 80));

    const visitedScenes = new Set<string>();
    const orderedTransitions: string[] = [];

    // 13 scenes * 18s = 234s full cycle; simulate 245s at 10fps (dtSec 0.1s -> 2450 frames)
    for (let step = 0; step < 2450; step += 1) {
      engine.render(ctx, 800, 450, {
        bins,
        isPlaying: true,
        dtSec: 0.1,
        mode: 'mix',
      });
      const active = engine.getActiveMixScene();
      visitedScenes.add(active);
      if (orderedTransitions[orderedTransitions.length - 1] !== active) {
        orderedTransitions.push(active);
      }
    }

    expect(visitedScenes).toEqual(new Set(MIX_SCENE_ORDER));
    expect(orderedTransitions.slice(0, 14)).toEqual([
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
      'kaleidoscope',
    ]);
    expect(counts.save).toBe(counts.restore);
  });

  it('respects reducedMotion by slowing progression and avoiding harsh beat shockwaves', () => {
    const normalEngine = new MusicVisualizerEngine();
    const reducedEngine = new MusicVisualizerEngine();
    const normalCanvas = createMockCanvas2D();
    const reducedCanvas = createMockCanvas2D();

    const quiet = createFftBins(64, () => 15);
    const kick = createFftBins(64, (i) => (i < 10 ? 250 : 60));

    // Advance 20 seconds of simulated time in mix mode:
    // normalEngine crosses the 18s threshold to 'aurora', reducedEngine advances at 40% speed (8s -> stays 'kaleidoscope')
    for (let i = 0; i < 200; i += 1) {
      const bins = i % 10 === 0 ? kick : quiet;
      normalEngine.render(normalCanvas.ctx, 640, 360, {
        bins,
        isPlaying: true,
        dtSec: 0.1,
        mode: 'mix',
        reducedMotion: false,
      });
      reducedEngine.render(reducedCanvas.ctx, 640, 360, {
        bins,
        isPlaying: true,
        dtSec: 0.1,
        mode: 'mix',
        reducedMotion: true,
      });
    }

    expect(normalEngine.getActiveMixScene()).toBe('aurora');
    expect(reducedEngine.getActiveMixScene()).toBe('kaleidoscope');
    expect(reducedCanvas.counts.save).toBe(reducedCanvas.counts.restore);
  });

  it('handles zero-size and invalid canvas dimensions safely as a draw no-op', () => {
    const engine = new MusicVisualizerEngine();
    const { ctx, counts } = createMockCanvas2D();

    const m1 = engine.render(ctx, 0, 500, {
      bins: null,
      isPlaying: true,
      dtSec: 1 / 60,
      mode: 'kaleidoscope',
    });
    const m2 = engine.render(ctx, 500, -10, {
      bins: null,
      isPlaying: false,
      dtSec: Number.NaN,
      mode: 'prism',
    });
    const m3 = engine.render(ctx, Number.NaN, 300, {
      bins: null,
      isPlaying: true,
      dtSec: 1 / 60,
      mode: 'nebula',
    });

    expectValidMetrics(m1);
    expectValidMetrics(m2);
    expectValidMetrics(m3);
    expect(counts.fillRect).toBe(0);
    expect(counts.fill).toBe(0);
    expect(counts.stroke).toBe(0);
    expect(counts.save).toBe(0);
  });

  it('renders safely on minimal headless Canvas2D mocks without gradient APIs and with diverse palettes', () => {
    const engine = new MusicVisualizerEngine();
    const { ctx, counts } = createMockCanvas2D({ omitGradients: true });

    const palettes = [
      undefined,
      { primary: '#f0a', secondary: 'rgb(20, 210, 255)' },
      { primary: 'hsl(280, 85%, 60%)', secondary: '#14b8a6', tertiary: 'invalid-color' },
    ];

    for (const mode of allModes) {
      for (const palette of palettes) {
        const metrics = engine.render(ctx, 480, 270, {
          bins: null,
          isPlaying: true,
          dtSec: 1 / 60,
          mode,
          palette,
          intensity: 2.5, // clamped safely
        });
        expectValidMetrics(metrics);
      }
    }

    expect(counts.fill + counts.stroke).toBeGreaterThan(50);
    expect(counts.save).toBe(counts.restore);
  });

  it('resets internal timers, scene index, and metrics cleanly', () => {
    const engine = new MusicVisualizerEngine();
    const { ctx } = createMockCanvas2D();
    const loud = createFftBins(64, () => 220);

    for (let i = 0; i < 220; i += 1) {
      engine.render(ctx, 640, 360, {
        bins: loud,
        isPlaying: true,
        dtSec: 0.1,
        mode: 'mix',
      });
    }
    expect(engine.getActiveMixScene()).toBe('aurora');
    expect(engine.getMetrics().isLiveFft).toBe(true);

    engine.reset();
    expect(engine.getActiveMixScene()).toBe('kaleidoscope');
    expect(engine.getMetrics().isLiveFft).toBe(false);
    expect(engine.getMetrics().beat).toBe(0);
  });

  it('uses screen/source-over for broad fills to prevent additive white blowout even at vivid intensity', () => {
    const quietBins = createFftBins(64, () => 20);
    const loudBins = createFftBins(64, () => 240);

    const zeroLighterFillModes: VisualizerSceneId[] = [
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
    ];

    for (const mode of zeroLighterFillModes) {
      const engine = new MusicVisualizerEngine();
      const { ctx, counts } = createMockCanvas2D();
      // Run multiple frames including a quiet->loud beat transient so shockwaves & ripples trigger
      engine.render(ctx, 1280, 720, {
        bins: quietBins,
        isPlaying: true,
        dtSec: 1 / 60,
        mode,
        intensity: 1.35,
      });
      for (let frame = 0; frame < 4; frame += 1) {
        engine.render(ctx, 1280, 720, {
          bins: loudBins,
          isPlaying: true,
          dtSec: 1 / 60,
          mode,
          intensity: 1.35,
        });
      }
      expect(counts.fillsByComposite.lighter ?? 0).toBe(0);
      expect((counts.fillsByComposite.screen ?? 0) + (counts.fillsByComposite['source-over'] ?? 0)).toBeGreaterThan(0);
      expect(counts.save).toBe(counts.restore);
    }

    // Kaleidoscope uses screen/source-over for all broad petals, ribbons, prisms & iris backing,
    // reserving lighter fills strictly for the 12 tiny treble sparkle points.
    const kalEngine = new MusicVisualizerEngine();
    const kalCanvas = createMockCanvas2D();
    kalEngine.render(kalCanvas.ctx, 1280, 720, {
      bins: loudBins,
      isPlaying: true,
      dtSec: 1 / 60,
      mode: 'kaleidoscope',
      intensity: 1.35,
    });
    expect(kalCanvas.counts.fillsByComposite.screen ?? 0).toBeGreaterThanOrEqual(24);
    expect(kalCanvas.counts.fillsByComposite['source-over'] ?? 0).toBeGreaterThanOrEqual(12);
    expect(kalCanvas.counts.fillsByComposite.lighter ?? 0).toBeLessThanOrEqual(12);
  });

  it('detects adaptive kick onsets on moderate-volume 512-bin music inside MusicVisualizerEngine', () => {
    const engine = new MusicVisualizerEngine();
    const { ctx } = createMockCanvas2D();
    const grooveFloor = createFftBins(512, (i) => (i < 40 ? 48 : 20));
    const moderateKick = createFftBins(512, (i) => (i >= 1 && i <= 5 ? 142 : i < 40 ? 52 : 22));

    for (let i = 0; i < 12; i += 1) {
      engine.render(ctx, 1280, 720, {
        bins: grooveFloor,
        isPlaying: true,
        dtSec: 1 / 60,
        mode: 'cyberpulse',
      });
    }

    const hit = engine.render(ctx, 1280, 720, {
      bins: moderateKick,
      isPlaying: true,
      dtSec: 1 / 60,
      mode: 'cyberpulse',
    });
    expectValidMetrics(hit);
    expect(hit.isLiveFft).toBe(true);
    expect(hit.beat).toBeGreaterThan(0.65);
  });
});
