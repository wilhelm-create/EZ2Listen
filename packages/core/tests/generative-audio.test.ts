import { afterEach, describe, expect, it, vi } from 'vitest';
import { SOUNDSCAPE_CONFIGS } from '../src/constants';
import {
  createSharedReverbNode,
  createSoftLimiter,
  isGenerativeSoundscapeId,
  startGenerativeLayer,
  type GenerativeSoundscapeId,
} from '../src/generative-audio';
import {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  SoundscapeGenerator,
  createNoiseBuffer,
  getSoundscapeStations,
  type NoiseBufferMode,
} from '../src/soundscapes';
import type { SoundscapeId } from '../src/types';

interface MockAudioStats {
  ctx: AudioContext;
  destination: AudioNode;
  setCurrentTime: (t: number) => void;
  startedCount: () => number;
  stoppedCount: () => number;
  disconnectedCount: () => number;
  convolverCalls: () => number;
  compressorCalls: () => number;
  bufferCalls: () => number;
  setTargetCalls: () => number;
}

function createRichMockAudioContext(options?: { minimal?: boolean }): MockAudioStats {
  const minimal = options?.minimal ?? false;
  let currentTime = 0;
  let started = 0;
  let stopped = 0;
  let disconnected = 0;
  let convolverCount = 0;
  let compressorCount = 0;
  let bufferCount = 0;
  let targetCalls = 0;

  const makeParam = () => {
    const param: {
      value: number;
      setValueAtTime?: ReturnType<typeof vi.fn>;
      linearRampToValueAtTime?: ReturnType<typeof vi.fn>;
      exponentialRampToValueAtTime?: ReturnType<typeof vi.fn>;
      setTargetAtTime?: ReturnType<typeof vi.fn>;
    } = { value: 0 };

    if (!minimal) {
      param.setValueAtTime = vi.fn((v: number) => {
        param.value = v;
      });
      param.linearRampToValueAtTime = vi.fn((v: number) => {
        param.value = v;
      });
      param.exponentialRampToValueAtTime = vi.fn((v: number) => {
        param.value = v;
      });
      param.setTargetAtTime = vi.fn((v: number) => {
        targetCalls += 1;
        param.value = v;
      });
    }
    return param;
  };

  const makeBaseNode = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(() => {
      disconnected += 1;
    }),
  });

  const baseCtx: Record<string, unknown> = {
    sampleRate: 44100,
    get currentTime(): number {
      return currentTime;
    },
    createBuffer: vi.fn((channels: number, length: number) => {
      bufferCount += 1;
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate: 44100,
        getChannelData: (index: number) => channelArrays[index] ?? new Float32Array(length),
      };
    }),
    createBufferSource: vi.fn(() => ({
      ...makeBaseNode(),
      buffer: null,
      loop: false,
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
    createBiquadFilter: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'lowpass',
      frequency: makeParam(),
      Q: makeParam(),
      gain: makeParam(),
    })),
    createGain: vi.fn(() => ({
      ...makeBaseNode(),
      gain: makeParam(),
    })),
    createOscillator: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'sine',
      frequency: makeParam(),
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
  };

  if (!minimal) {
    baseCtx.createChannelMerger = vi.fn(() => makeBaseNode());
    baseCtx.createConvolver = vi.fn(() => {
      convolverCount += 1;
      return {
        ...makeBaseNode(),
        buffer: null,
      };
    });
    baseCtx.createDynamicsCompressor = vi.fn(() => {
      compressorCount += 1;
      return {
        ...makeBaseNode(),
        threshold: makeParam(),
        knee: makeParam(),
        ratio: makeParam(),
        attack: makeParam(),
        release: makeParam(),
      };
    });
    baseCtx.createStereoPanner = vi.fn(() => ({
      ...makeBaseNode(),
      pan: makeParam(),
    }));
    baseCtx.createDelay = vi.fn(() => ({
      ...makeBaseNode(),
      delayTime: makeParam(),
    }));
    baseCtx.createWaveShaper = vi.fn(() => ({
      ...makeBaseNode(),
      curve: null,
      oversample: 'none',
    }));
  }

  return {
    ctx: baseCtx as unknown as AudioContext,
    destination: makeBaseNode() as unknown as AudioNode,
    setCurrentTime: (t: number) => {
      currentTime = t;
    },
    startedCount: () => started,
    stoppedCount: () => stopped,
    disconnectedCount: () => disconnected,
    convolverCalls: () => convolverCount,
    compressorCalls: () => compressorCount,
    bufferCalls: () => bufferCount,
    setTargetCalls: () => targetCalls,
  };
}

const ALL_21_SOUNDSCAPE_IDS: readonly SoundscapeId[] = SOUNDSCAPE_CONFIGS.map((c) => c.id);

const GENERATIVE_IDS: readonly GenerativeSoundscapeId[] = [
  'gen-eno-ambient',
  'gen-lofi-rhodes',
  'gen-deep-space',
  'gen-singing-bowls',
];

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('21 procedural soundscapes & generative music engine', () => {
  it('exposes all 21 lobby-safe procedural soundscapes in catalog', () => {
    expect(ALL_21_SOUNDSCAPE_IDS).toHaveLength(21);
    const stations = getSoundscapeStations();
    expect(stations).toHaveLength(21);
    for (const station of stations) {
      expect(station.providerId).toBe('soundscape');
      expect(station.adFreeTier).toBe('royalty_free_safe');
      expect(station.lobbySafe).toBe(true);
      expect(station.streams[0]?.protocol).toBe('procedural');
    }
    expect(MAX_SOUNDSCAPE_MIX_LAYERS).toBe(4);
  });

  it('starts, switches, and cleanly stops all 21 SoundscapeIds on rich Web Audio mocks', () => {
    const generator = new SoundscapeGenerator();
    const mock = createRichMockAudioContext({ minimal: false });

    for (const id of ALL_21_SOUNDSCAPE_IDS) {
      generator.start(id, mock.ctx, mock.destination);
      expect(generator.isRunning()).toBe(true);
      expect(generator.getActiveId()).toBe(id);
    }

    generator.stop();
    expect(generator.isRunning()).toBe(false);
    expect(generator.getActiveId()).toBeNull();
    expect(generator.getActiveLayers()).toEqual([]);
    expect(mock.startedCount()).toBeGreaterThanOrEqual(30);
    expect(mock.stoppedCount()).toBe(mock.startedCount());
    expect(mock.disconnectedCount()).toBeGreaterThan(0);
    expect(mock.compressorCalls()).toBeGreaterThan(0);
    expect(mock.convolverCalls()).toBeGreaterThanOrEqual(4);
  });

  it('starts and cleanly stops all 21 SoundscapeIds on minimal mocks without optional Web Audio nodes', () => {
    const generator = new SoundscapeGenerator();
    const mock = createRichMockAudioContext({ minimal: true });

    for (const id of ALL_21_SOUNDSCAPE_IDS) {
      generator.start(id, mock.ctx, mock.destination);
      expect(generator.isRunning()).toBe(true);
      expect(generator.getActiveId()).toBe(id);
    }

    generator.stop();
    expect(generator.isRunning()).toBe(false);
    expect(mock.startedCount()).toBeGreaterThanOrEqual(30);
    expect(mock.stoppedCount()).toBe(mock.startedCount());
    expect(mock.disconnectedCount()).toBeGreaterThan(0);
  });

  it('runs lookahead scheduler ticks for all 4 generative engines and halts cleanly on stop()', () => {
    vi.useFakeTimers();

    for (const genId of GENERATIVE_IDS) {
      expect(isGenerativeSoundscapeId(genId)).toBe(true);
      const mock = createRichMockAudioContext({ minimal: false });
      const cleanups: Array<() => void> = [];

      const handle = startGenerativeLayer(mock.ctx, mock.destination, genId, (fn) => {
        cleanups.push(fn);
      });
      expect(handle.id).toBe(genId);
      expect(cleanups).toHaveLength(1);

      const startedBeforeTicks = mock.startedCount();
      // Advance audio clock + interval ticks so lookahead schedules new events
      mock.setCurrentTime(1.5);
      vi.advanceTimersByTime(600);
      mock.setCurrentTime(18.0);
      vi.advanceTimersByTime(600);

      const startedAfterTicks = mock.startedCount();
      expect(startedAfterTicks).toBeGreaterThan(startedBeforeTicks);

      // Cleanup via registered callback (idempotent)
      cleanups[0]!();
      handle.stop();

      const stoppedAfterCleanup = mock.stoppedCount();
      expect(stoppedAfterCleanup).toBe(startedAfterTicks);

      // Advancing timers after stop must schedule zero new nodes
      mock.setCurrentTime(40.0);
      vi.advanceTimersByTime(1000);
      expect(mock.startedCount()).toBe(startedAfterTicks);
    }
  });

  it('caches shared 2.8s reverb IR per AudioContext and provides graceful fallback', () => {
    const rich = createRichMockAudioContext({ minimal: false });
    const rev1 = createSharedReverbNode(rich.ctx, 2.8);
    const rev2 = createSharedReverbNode(rich.ctx, 2.8);
    expect(rev1).toBeDefined();
    expect(rev2).toBeDefined();
    expect(rich.convolverCalls()).toBe(2);
    // Impulse response buffer created once and reused across ConvolverNodes on same ctx
    expect(rich.bufferCalls()).toBe(1);

    const minimal = createRichMockAudioContext({ minimal: true });
    const fallbackRev = createSharedReverbNode(minimal.ctx, 2.8);
    expect(fallbackRev).toBeDefined();
    expect(createSoftLimiter(minimal.ctx)).toBeNull();
    expect(createSoftLimiter(rich.ctx)).not.toBeNull();
  });

  it('pools noise buffers per (AudioContext, mode, duration) and supports white, green, and violet modes', () => {
    const mock = createRichMockAudioContext({ minimal: false });
    const modes: readonly NoiseBufferMode[] = [
      'white',
      'pink',
      'brown',
      'green',
      'violet',
      'crackle',
    ];

    for (const mode of modes) {
      const bufA = createNoiseBuffer(mock.ctx, 2, mode);
      const bufB = createNoiseBuffer(mock.ctx, 2, mode);
      expect(bufA).toBe(bufB);

      const ch0 = bufA.getChannelData(0);
      expect(ch0.length).toBe(44100 * 2);
      let maxAbs = 0;
      let nonZero = 0;
      for (let i = 0; i < ch0.length; i += 1) {
        const v = ch0[i] ?? 0;
        const abs = Math.abs(v);
        if (abs > maxAbs) maxAbs = abs;
        if (abs > 0) nonZero += 1;
      }
      expect(maxAbs).toBeLessThanOrEqual(1);
      expect(nonZero).toBeGreaterThan(0);
    }

    // Exactly 1 createBuffer call per unique (ctx, mode, duration)
    expect(mock.bufferCalls()).toBe(modes.length);
  });

  it('uses smooth setTargetAtTime ramps for fade-in and setLayerGain when available', () => {
    const generator = new SoundscapeGenerator();
    const mock = createRichMockAudioContext({ minimal: false });

    generator.startMix(
      [
        { id: 'gen-deep-space', gain: 80 },
        { id: 'green-noise', gain: 50 },
        { id: 'white-noise', gain: 30 },
        { id: 'binaural-4hz-sleep', gain: 40 },
      ],
      mock.ctx,
      mock.destination,
    );

    const callsAfterStart = mock.setTargetCalls();
    expect(callsAfterStart).toBeGreaterThanOrEqual(1);

    generator.setLayerGain('green-noise', 65);
    expect(mock.setTargetCalls()).toBeGreaterThan(callsAfterStart);
    expect(generator.getActiveLayers().find((l) => l.id === 'green-noise')?.gain).toBe(65);

    generator.stop();
    expect(mock.stoppedCount()).toBe(mock.startedCount());
  });

  it('pre-fills extended 8s background lookahead on visibilitychange to hidden and cleans up listener on stop', () => {
    vi.useFakeTimers();
    const listeners = new Map<string, Set<() => void>>();
    const mockDocument = {
      visibilityState: 'visible' as 'visible' | 'hidden',
      addEventListener: vi.fn((event: string, fn: () => void) => {
        let set = listeners.get(event);
        if (!set) {
          set = new Set();
          listeners.set(event, set);
        }
        set.add(fn);
      }),
      removeEventListener: vi.fn((event: string, fn: () => void) => {
        listeners.get(event)?.delete(fn);
      }),
    };
    vi.stubGlobal('document', mockDocument);

    const mock = createRichMockAudioContext({ minimal: false });
    const handle = startGenerativeLayer(mock.ctx, mock.destination, 'gen-lofi-rhodes');
    const startedInForeground = mock.startedCount();
    expect(listeners.get('visibilitychange')?.size).toBe(1);

    // Transition to hidden without advancing timers -> immediate 8s lookahead pre-fill
    mockDocument.visibilityState = 'hidden';
    for (const fn of listeners.get('visibilitychange') ?? []) {
      fn();
    }

    const startedInBackground = mock.startedCount();
    expect(startedInBackground).toBeGreaterThan(startedInForeground + 20);

    handle.stop();
    expect(listeners.get('visibilitychange')?.size ?? 0).toBe(0);
    expect(mock.stoppedCount()).toBe(mock.startedCount());

    // Emitting visibilitychange after stop must schedule nothing
    mockDocument.visibilityState = 'visible';
    for (const fn of listeners.get('visibilitychange') ?? []) {
      fn();
    }
    expect(mock.startedCount()).toBe(startedInBackground);
  });

  it('recovers cleanly from large background timer jumps without overdue burst across all 4 generative engines', () => {
    vi.useFakeTimers();

    for (const genId of GENERATIVE_IDS) {
      const mock = createRichMockAudioContext({ minimal: false });
      const handle = startGenerativeLayer(mock.ctx, mock.destination, genId);
      const startedBeforeJump = mock.startedCount();

      // Simulate 65 seconds passing while mobile OS throttled JS timers
      mock.setCurrentTime(65.0);
      vi.advanceTimersByTime(120);

      const deltaAfterJump = mock.startedCount() - startedBeforeJump;
      expect(deltaAfterJump).toBeGreaterThan(0);
      // Bounded lookahead only — must not dump 65s worth of overdue notes (~600+ on lofi-rhodes)
      expect(deltaAfterJump).toBeLessThan(160);

      handle.stop();
      expect(mock.stoppedCount()).toBe(mock.startedCount());

      vi.advanceTimersByTime(1000);
      expect(mock.stoppedCount()).toBe(mock.startedCount());
    }
  });
});
