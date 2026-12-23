import { afterEach, describe, expect, it, vi } from 'vitest';
import { SOUNDSCAPE_CONFIGS } from '../src/constants';
import {
  GENERATIVE_WORKLET_MODULE_SOURCE,
  GENERATIVE_WORKLET_PROCESSOR_NAME,
  createSharedReverbNode,
  createSoftLimiter,
  isGenerativeSoundscapeId,
  isGenerativeWorkletReady,
  preloadGenerativeWorklet,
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

  it('executes GENERATIVE_WORKLET_MODULE_SOURCE across all 4 engines for 60s with zero NaN, bounded peak, continuous RMS > 1e-3, and clean stop', () => {
    interface WorkletProcessorInstance {
      port: { onmessage: ((ev: { data: unknown }) => void) | null };
      process: (inputs: Float32Array[][], outputs: Float32Array[][]) => boolean;
    }
    type WorkletCtor = new (options: {
      processorOptions?: { engineId?: string };
    }) => WorkletProcessorInstance;

    const registered = new Map<string, WorkletCtor>();
    class MockAudioWorkletProcessor {
      public port: { onmessage: ((ev: { data: unknown }) => void) | null } = { onmessage: null };
    }
    const registerProcessor = vi.fn((name: string, ctor: WorkletCtor) => {
      registered.set(name, ctor);
    });

    const sampleRate = 44100;
    const loader = new Function(
      'AudioWorkletProcessor',
      'registerProcessor',
      'sampleRate',
      'currentFrame',
      GENERATIVE_WORKLET_MODULE_SOURCE,
    );
    loader(MockAudioWorkletProcessor, registerProcessor, sampleRate, 0);

    expect(registerProcessor).toHaveBeenCalledTimes(1);
    const ProcessorCtor = registered.get(GENERATIVE_WORKLET_PROCESSOR_NAME);
    expect(ProcessorCtor).toBeDefined();

    const quantum = 128;
    const totalSeconds = 60;
    const totalSamples = sampleRate * totalSeconds;
    const totalQuanta = Math.ceil(totalSamples / quantum);
    const outL = new Float32Array(quantum);
    const outR = new Float32Array(quantum);

    for (const genId of GENERATIVE_IDS) {
      const processor = new ProcessorCtor!({ processorOptions: { engineId: genId } });
      let maxAbs = 0;
      let sampleIdx = 0;

      const secSumSq = new Float64Array(totalSeconds);
      const secCount = new Uint32Array(totalSeconds);
      let earlySumSqL = 0;
      let earlySumSqR = 0;
      let earlyCount = 0;
      let midSumSqL = 0;
      let midSumSqR = 0;
      let midCount = 0;
      let lateSumSqL = 0;
      let lateSumSqR = 0;
      let lateCount = 0;

      let nonFiniteCount = 0;
      let stoppedEarly = false;

      for (let q = 0; q < totalQuanta; q += 1) {
        const keepAlive = processor.process([], [[outL, outR]]);
        if (!keepAlive) {
          stoppedEarly = true;
        }
        for (let i = 0; i < quantum && sampleIdx < totalSamples; i += 1, sampleIdx += 1) {
          const l = outL[i]!;
          const r = outR[i]!;
          if (!Number.isFinite(l) || !Number.isFinite(r)) {
            nonFiniteCount += 1;
            continue;
          }
          const absL = Math.abs(l);
          const absR = Math.abs(r);
          if (absL > maxAbs) maxAbs = absL;
          if (absR > maxAbs) maxAbs = absR;

          const sec = Math.floor(sampleIdx / sampleRate);
          secSumSq[sec] = (secSumSq[sec] ?? 0) + (l * l + r * r) * 0.5;
          secCount[sec] = (secCount[sec] ?? 0) + 1;

          if (sec < 5) {
            earlySumSqL += l * l;
            earlySumSqR += r * r;
            earlyCount += 1;
          } else if (sec >= 25 && sec < 35) {
            midSumSqL += l * l;
            midSumSqR += r * r;
            midCount += 1;
          } else if (sec >= 55) {
            lateSumSqL += l * l;
            lateSumSqR += r * r;
            lateCount += 1;
          }
        }
      }

      expect(stoppedEarly).toBe(false);
      expect(nonFiniteCount).toBe(0);
      expect(maxAbs).toBeGreaterThan(0.01);
      expect(maxAbs).toBeLessThanOrEqual(0.98);
      expect(Math.sqrt(earlySumSqL / earlyCount)).toBeGreaterThan(1e-3);
      expect(Math.sqrt(earlySumSqR / earlyCount)).toBeGreaterThan(1e-3);
      expect(Math.sqrt(midSumSqL / midCount)).toBeGreaterThan(1e-3);
      expect(Math.sqrt(midSumSqR / midCount)).toBeGreaterThan(1e-3);
      expect(Math.sqrt(lateSumSqL / lateCount)).toBeGreaterThan(1e-3);
      expect(Math.sqrt(lateSumSqR / lateCount)).toBeGreaterThan(1e-3);

      // Every single 1s window from second 1..59 must stay above 1e-3 RMS
      // (prevents Chromium AudioStreamMonitor silence cutoff)
      for (let sec = 1; sec < totalSeconds; sec += 1) {
        const rms = Math.sqrt((secSumSq[sec] ?? 0) / Math.max(1, secCount[sec] ?? 1));
        expect(rms, `${genId} second ${sec} RMS=${rms}`).toBeGreaterThan(1e-3);
      }

      // Stop message returns false on next process() call
      processor.port.onmessage?.({ data: { type: 'stop' } });
      expect(processor.process([], [[outL, outR]])).toBe(false);
    }
  });

  it('caches preloadGenerativeWorklet per AudioContext, runs zero setInterval timers on Tier 1, hot-swaps cleanly, and falls back when addModule rejects', async () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementation(() => 'blob:mock-worklet-url');
    const revokeObjectUrlSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => undefined);
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');

    const workletNodes: Array<{
      processorName: string;
      options: unknown;
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
      postMessage: ReturnType<typeof vi.fn>;
    }> = [];

    class MockAudioWorkletNode {
      public port: { postMessage: ReturnType<typeof vi.fn> };
      public connect = vi.fn();
      public disconnect = vi.fn();
      public constructor(_ctx: AudioContext, processorName: string, options: unknown) {
        const postMessage = vi.fn();
        this.port = { postMessage };
        workletNodes.push({
          processorName,
          options,
          connect: this.connect,
          disconnect: this.disconnect,
          postMessage,
        });
      }
    }
    vi.stubGlobal('AudioWorkletNode', MockAudioWorkletNode);

    // 1. Preload caches per AudioContext + Tier 1 uses zero setInterval calls
    const mock1 = createRichMockAudioContext({ minimal: false });
    const addModule1 = vi.fn().mockResolvedValue(undefined);
    (mock1.ctx as unknown as { audioWorklet: { addModule: typeof addModule1 } }).audioWorklet = {
      addModule: addModule1,
    };

    const [okA, okB] = await Promise.all([
      preloadGenerativeWorklet(mock1.ctx),
      preloadGenerativeWorklet(mock1.ctx),
    ]);
    expect(okA).toBe(true);
    expect(okB).toBe(true);
    expect(isGenerativeWorkletReady(mock1.ctx)).toBe(true);
    expect(addModule1).toHaveBeenCalledTimes(1);
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-worklet-url');

    const intervalsBeforeTier1 = setIntervalSpy.mock.calls.length;
    const handle1 = startGenerativeLayer(mock1.ctx, mock1.destination, 'gen-lofi-rhodes');
    expect(setIntervalSpy.mock.calls.length).toBe(intervalsBeforeTier1);
    expect(workletNodes).toHaveLength(1);
    expect(workletNodes[0]!.processorName).toBe(GENERATIVE_WORKLET_PROCESSOR_NAME);
    expect(workletNodes[0]!.connect).toHaveBeenCalledTimes(1);
    // Tier 1 uses in-worklet stereo reverb + soft limiter: zero external ConvolverNode / duplicate compressor
    expect(mock1.convolverCalls()).toBe(0);
    expect(mock1.compressorCalls()).toBe(0);

    handle1.stop();
    expect(workletNodes[0]!.postMessage).toHaveBeenCalledWith({ type: 'stop' });
    expect(workletNodes[0]!.disconnect).toHaveBeenCalled();

    // 2. Hot-swap when startGenerativeLayer runs before preload resolves
    const mock2 = createRichMockAudioContext({ minimal: false });
    let resolveAddModule2!: () => void;
    const addModule2 = vi.fn(
      () =>
        new Promise<void>((res) => {
          resolveAddModule2 = res;
        }),
    );
    (mock2.ctx as unknown as { audioWorklet: { addModule: typeof addModule2 } }).audioWorklet = {
      addModule: addModule2,
    };

    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const handle2 = startGenerativeLayer(mock2.ctx, mock2.destination, 'gen-eno-ambient');
    expect(workletNodes).toHaveLength(1); // Fallback active immediately
    resolveAddModule2();
    await vi.waitFor(() => {
      expect(workletNodes).toHaveLength(2);
    });
    expect(clearIntervalSpy).toHaveBeenCalled(); // Fallback timer cleared on swap
    handle2.stop();
    expect(workletNodes[1]!.postMessage).toHaveBeenCalledWith({ type: 'stop' });

    // 3. Graceful Tier 2 fallback when addModule rejects
    const mock3 = createRichMockAudioContext({ minimal: false });
    const addModule3 = vi.fn().mockRejectedValue(new Error('CSP blocked'));
    (mock3.ctx as unknown as { audioWorklet: { addModule: typeof addModule3 } }).audioWorklet = {
      addModule: addModule3,
    };

    const ok3 = await preloadGenerativeWorklet(mock3.ctx);
    expect(ok3).toBe(false);
    expect(isGenerativeWorkletReady(mock3.ctx)).toBe(false);
    const handle3 = startGenerativeLayer(mock3.ctx, mock3.destination, 'gen-singing-bowls');
    expect(workletNodes).toHaveLength(2); // Stayed on Tier 2 fallback
    handle3.stop();
    expect(mock3.stoppedCount()).toBe(mock3.startedCount());

    // 4. Transient addModule failure is NOT permanently cached and retries cleanly
    const mock4 = createRichMockAudioContext({ minimal: false });
    const addModule4 = vi
      .fn()
      .mockRejectedValueOnce(new Error('Transient unlock error'))
      .mockResolvedValueOnce(undefined);
    (mock4.ctx as unknown as { audioWorklet: { addModule: typeof addModule4 } }).audioWorklet = {
      addModule: addModule4,
    };

    const firstAttempt = await preloadGenerativeWorklet(mock4.ctx);
    expect(firstAttempt).toBe(false);
    expect(isGenerativeWorkletReady(mock4.ctx)).toBe(false);

    const secondAttempt = await preloadGenerativeWorklet(mock4.ctx);
    expect(secondAttempt).toBe(true);
    expect(isGenerativeWorkletReady(mock4.ctx)).toBe(true);
    expect(addModule4).toHaveBeenCalledTimes(2);

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    setIntervalSpy.mockRestore();
    clearIntervalSpy.mockRestore();
  });

  it('runs optimized worklet cleanly at 44.1kHz, 48kHz, and 96kHz with peak < 0.95, smooth continuity, stereo decorrelation, and mono output support', () => {
    interface WorkletProcessorInstance {
      port: { onmessage: ((ev: { data: unknown }) => void) | null };
      process: (inputs: Float32Array[][], outputs: Float32Array[][]) => boolean;
    }
    type WorkletCtor = new (options: {
      processorOptions?: { engineId?: string };
    }) => WorkletProcessorInstance;

    class MockAudioWorkletProcessor {
      public port: { onmessage: ((ev: { data: unknown }) => void) | null } = { onmessage: null };
    }

    const quantum = 128;
    const outL = new Float32Array(quantum);
    const outR = new Float32Array(quantum);
    const monoOut = new Float32Array(quantum);

    for (const sampleRate of [44100, 48000, 96000]) {
      let ProcessorCtor: WorkletCtor | undefined;
      const registerProcessor = (_name: string, ctor: WorkletCtor) => {
        ProcessorCtor = ctor;
      };
      const loader = new Function(
        'AudioWorkletProcessor',
        'registerProcessor',
        'sampleRate',
        'currentFrame',
        GENERATIVE_WORKLET_MODULE_SOURCE,
      );
      loader(MockAudioWorkletProcessor, registerProcessor, sampleRate, 0);
      expect(ProcessorCtor).toBeDefined();

      // Render 5 seconds per engine per sample rate
      const quantaCount = Math.ceil((sampleRate * 5) / quantum);

      for (const genId of GENERATIVE_IDS) {
        const proc = new ProcessorCtor!({ processorOptions: { engineId: genId } });
        let maxAbs = 0;
        let maxDelta = 0;
        let prevL = 0;
        let prevR = 0;
        let diffEnergy = 0;
        let totalSamples = 0;
        let nonFiniteCount = 0;
        let stoppedEarly = false;

        for (let q = 0; q < quantaCount; q += 1) {
          if (!proc.process([], [[outL, outR]])) {
            stoppedEarly = true;
          }
          for (let i = 0; i < quantum; i += 1) {
            const l = outL[i]!;
            const r = outR[i]!;
            if (!Number.isFinite(l) || !Number.isFinite(r)) {
              nonFiniteCount += 1;
              continue;
            }
            const absMax = Math.max(Math.abs(l), Math.abs(r));
            if (absMax > maxAbs) maxAbs = absMax;
            if (totalSamples > 0) {
              const delta = Math.max(Math.abs(l - prevL), Math.abs(r - prevR));
              if (delta > maxDelta) maxDelta = delta;
            }
            const lrDiff = l - r;
            diffEnergy += lrDiff * lrDiff;
            prevL = l;
            prevR = r;
            totalSamples += 1;
          }
        }

        expect(stoppedEarly).toBe(false);
        expect(nonFiniteCount, `${genId} @ ${sampleRate}Hz non-finite`).toBe(0);
        expect(maxAbs, `${genId} @ ${sampleRate}Hz peak`).toBeGreaterThan(0.01);
        expect(maxAbs, `${genId} @ ${sampleRate}Hz peak`).toBeLessThan(0.95);
        expect(maxDelta, `${genId} @ ${sampleRate}Hz continuity`).toBeLessThan(0.15);
        // Built-in stereo reverb + panning must produce genuine stereo decorrelation (L != R)
        expect(
          Math.sqrt(diffEnergy / totalSamples),
          `${genId} @ ${sampleRate}Hz stereo diff RMS`,
        ).toBeGreaterThan(1e-4);

        // Mono output channel layout must also render cleanly without NaN/throw
        expect(proc.process([], [[monoOut]])).toBe(true);
        let monoMax = 0;
        for (let i = 0; i < quantum; i += 1) {
          const m = monoOut[i]!;
          if (!Number.isFinite(m)) nonFiniteCount += 1;
          if (Math.abs(m) > monoMax) monoMax = Math.abs(m);
        }
        expect(nonFiniteCount).toBe(0);
        expect(monoMax).toBeLessThan(0.95);
      }
    }
  });
});
