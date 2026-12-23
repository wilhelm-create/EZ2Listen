import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  GENERATIVE_WORKLET_PROCESSOR_NAME,
  type Station,
} from '@ez2listen/core';
import {
  PROCEDURAL_KEEPALIVE_DURATION_SEC,
  PROCEDURAL_KEEPALIVE_SAMPLE_RATE,
  WebAudioEngine,
  buildProceduralKeepaliveWavBuffer,
} from '../src/lib/web-audio-engine';

function makeGenerativeStation(id = 'gen-lofi-rhodes'): Station {
  return {
    id: `soundscape:${id}`,
    providerId: 'soundscape',
    remoteId: id,
    name: 'Generative Lo-Fi Rhodes (0-MB Music)',
    brandName: 'EZ2Listen Soundscapes',
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: ['0-mb', 'generative'],
    accentPrimary: '#6366F1',
    accentSecondary: '#3B82F6',
    streams: [
      {
        url: `procedural://soundscape/${id}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Procedural Web Audio (0 MB)',
      },
    ],
  };
}

function makeLiveStation(): Station {
  return {
    id: 'somafm:groovesalad',
    providerId: 'somafm',
    remoteId: 'groovesalad',
    name: 'SomaFM Groove Salad',
    brandName: 'SomaFM',
    adFreeTier: 'verified_zero_ads',
    lobbySafe: true,
    tags: ['ambient'],
    accentPrimary: '#10B981',
    accentSecondary: '#059669',
    streams: [
      {
        url: 'https://ice2.somafm.com/groovesalad-128-mp3',
        protocol: 'icecast',
        codec: 'MP3',
      },
    ],
  };
}

interface MockAudioInstance {
  src: string;
  crossOrigin: string | null;
  preload: string;
  loop: boolean;
  volume: number;
  muted: boolean;
  paused: boolean;
  readyState: number;
  attributes: Record<string, string>;
  setAttribute: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
  addEventListener: (event: string, listener: () => void) => void;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  emit: (event: string) => void;
}

function createAudioHarness() {
  const instances: MockAudioInstance[] = [];

  class MockAudio implements MockAudioInstance {
    public src = '';
    public crossOrigin: string | null = null;
    public preload = 'none';
    public loop = false;
    public volume = 1;
    public muted = false;
    public paused = true;
    public readyState = 4;
    public attributes: Record<string, string> = {};
    private listeners = new Map<string, Array<() => void>>();

    public setAttribute = vi.fn((name: string, value: string) => {
      this.attributes[name] = value;
    });

    public removeAttribute = vi.fn((name: string) => {
      delete this.attributes[name];
      if (name === 'src') {
        this.src = '';
      }
    });

    public play = vi.fn(async () => {
      this.paused = false;
      this.emit('playing');
    });

    public pause = vi.fn(() => {
      this.paused = true;
      this.emit('pause');
    });

    public load = vi.fn();

    public constructor() {
      instances.push(this);
    }

    public addEventListener(event: string, listener: () => void): void {
      const list = this.listeners.get(event) ?? [];
      list.push(listener);
      this.listeners.set(event, list);
    }

    public emit(event: string): void {
      for (const fn of this.listeners.get(event) ?? []) {
        fn();
      }
    }
  }

  return { instances, MockAudio };
}

function createDeferred(): { promise: Promise<void>; resolve: () => void } {
  let resolve!: () => void;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

function createMockAudioContextClass(options?: {
  initialState?: string;
  resumeDeferred?: () => Promise<void>;
  addModule?: ReturnType<typeof vi.fn>;
}) {
  const contexts: MockAudioContext[] = [];
  const constructorArgs: Array<unknown> = [];
  const createMediaElementSourceSpy = vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() }));

  const makeParam = (initial = 1) => ({
    value: initial,
    setValueAtTime: vi.fn(function (this: { value: number }, v: number) {
      this.value = v;
    }),
    linearRampToValueAtTime: vi.fn(function (this: { value: number }, v: number) {
      this.value = v;
    }),
    exponentialRampToValueAtTime: vi.fn(function (this: { value: number }, v: number) {
      this.value = v;
    }),
    setTargetAtTime: vi.fn(function (this: { value: number }, v: number) {
      this.value = v;
    }),
    cancelScheduledValues: vi.fn(),
  });

  const makeNode = () => ({ connect: vi.fn(), disconnect: vi.fn() });

  class MockAudioContext {
    public state: string = options?.initialState ?? 'suspended';
    public currentTime = 0;
    public sampleRate = 44100;
    public destination = makeNode();
    public audioWorklet?: { addModule: ReturnType<typeof vi.fn> };
    private listeners = new Map<string, Array<() => void>>();

    public constructor(ctxOptions?: unknown) {
      constructorArgs.push(ctxOptions);
      if (options?.addModule) {
        this.audioWorklet = { addModule: options.addModule };
      }
      contexts.push(this);
    }

    public addEventListener = vi.fn((event: string, fn: () => void) => {
      const list = this.listeners.get(event) ?? [];
      list.push(fn);
      this.listeners.set(event, list);
    });

    public removeEventListener = vi.fn((event: string, fn: () => void) => {
      const list = this.listeners.get(event) ?? [];
      this.listeners.set(
        event,
        list.filter((item) => item !== fn),
      );
    });

    public emitStateChange(nextState: string): void {
      this.state = nextState;
      for (const fn of this.listeners.get('statechange') ?? []) {
        fn();
      }
    }

    public resume = vi.fn(async () => {
      if (options?.resumeDeferred) {
        await options.resumeDeferred();
      }
      this.state = 'running';
    });

    public suspend = vi.fn(async () => {
      this.state = 'suspended';
    });

    public close = vi.fn(async () => {
      this.state = 'closed';
    });

    public createGain = vi.fn(() => ({ ...makeNode(), gain: makeParam(1) }));
    public createBiquadFilter = vi.fn(() => ({
      ...makeNode(),
      type: 'peaking',
      frequency: makeParam(1000),
      Q: makeParam(1),
      gain: makeParam(0),
    }));
    public createAnalyser = vi.fn(() => ({
      ...makeNode(),
      fftSize: 1024,
      smoothingTimeConstant: 0.55,
      minDecibels: -85,
      maxDecibels: -12,
      frequencyBinCount: 512,
      getByteFrequencyData: vi.fn(),
    }));
    public createBuffer = vi.fn((channels: number, length: number, sampleRate: number) => {
      const arrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: (idx: number) => arrays[idx] ?? new Float32Array(length),
      };
    });
    public createBufferSource = vi.fn(() => ({
      ...makeNode(),
      buffer: null,
      loop: false,
      start: vi.fn(),
      stop: vi.fn(),
    }));
    public createOscillator = vi.fn(() => ({
      ...makeNode(),
      type: 'sine',
      frequency: makeParam(440),
      start: vi.fn(),
      stop: vi.fn(),
    }));
    public createWaveShaper = vi.fn(() => ({
      ...makeNode(),
      curve: null,
      oversample: 'none',
    }));
    public createMediaElementSource = createMediaElementSourceSpy;
  }

  return { MockAudioContext, contexts, constructorArgs, createMediaElementSourceSpy };
}

describe('buildProceduralKeepaliveWavBuffer', () => {
  it('builds a valid 10s 48000Hz 16-bit mono PCM WAV with <= 1 LSB amplitude, non-zero energy, and zero DC offset', () => {
    const buffer = buildProceduralKeepaliveWavBuffer();
    const expectedSamples = PROCEDURAL_KEEPALIVE_SAMPLE_RATE * PROCEDURAL_KEEPALIVE_DURATION_SEC;
    const expectedDataBytes = expectedSamples * 2;
    expect(buffer.byteLength).toBe(44 + expectedDataBytes);

    const view = new DataView(buffer);
    const readAscii = (offset: number, len: number) =>
      Array.from({ length: len }, (_, i) => String.fromCharCode(view.getUint8(offset + i))).join('');

    expect(readAscii(0, 4)).toBe('RIFF');
    expect(view.getUint32(4, true)).toBe(36 + expectedDataBytes);
    expect(readAscii(8, 4)).toBe('WAVE');
    expect(readAscii(12, 4)).toBe('fmt ');
    expect(view.getUint32(16, true)).toBe(16);
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(1); // mono
    expect(view.getUint32(24, true)).toBe(PROCEDURAL_KEEPALIVE_SAMPLE_RATE);
    expect(view.getUint32(28, true)).toBe(PROCEDURAL_KEEPALIVE_SAMPLE_RATE * 2);
    expect(view.getUint16(32, true)).toBe(2);
    expect(view.getUint16(34, true)).toBe(16);
    expect(readAscii(36, 4)).toBe('data');
    expect(view.getUint32(40, true)).toBe(expectedDataBytes);

    let maxAbs = 0;
    let nonZeroCount = 0;
    let dcSum = 0;
    for (let i = 0; i < expectedSamples; i += 1) {
      const sample = view.getInt16(44 + i * 2, true);
      const abs = Math.abs(sample);
      if (abs > maxAbs) maxAbs = abs;
      if (abs > 0) nonZeroCount += 1;
      dcSum += sample;
    }

    expect(maxAbs).toBe(1);
    expect(nonZeroCount).toBeGreaterThan(0);
    expect(dcSum).toBe(0);
  });
});

describe('WebAudioEngine procedural mobile background keepalive', () => {
  const originalAudio = globalThis.Audio;
  const originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;
  const originalMediaMetadata = globalThis.MediaMetadata;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalMediaSessionDesc = Object.getOwnPropertyDescriptor(navigator, 'mediaSession');
  const originalAudioSessionDesc = Object.getOwnPropertyDescriptor(navigator, 'audioSession');

  let audioHarness: ReturnType<typeof createAudioHarness>;
  let createObjectUrlSpy: ReturnType<typeof vi.fn>;
  let revokeObjectUrlSpy: ReturnType<typeof vi.fn>;
  let fakeMediaSession: {
    metadata: MediaMetadata | null;
    playbackState: MediaSessionPlaybackState;
    setActionHandler: ReturnType<typeof vi.fn>;
    setPositionState: ReturnType<typeof vi.fn>;
  };
  let fakeAudioSession: { type: string };
  let engine: WebAudioEngine | null = null;

  beforeEach(() => {
    audioHarness = createAudioHarness();
    globalThis.Audio = audioHarness.MockAudio as unknown as typeof Audio;

    let blobCounter = 0;
    createObjectUrlSpy = vi.fn(() => `blob:keepalive-${++blobCounter}`);
    revokeObjectUrlSpy = vi.fn();
    URL.createObjectURL = createObjectUrlSpy as unknown as typeof URL.createObjectURL;
    URL.revokeObjectURL = revokeObjectUrlSpy as unknown as typeof URL.revokeObjectURL;

    fakeMediaSession = {
      metadata: null,
      playbackState: 'none',
      setActionHandler: vi.fn(),
      setPositionState: vi.fn(),
    };
    fakeAudioSession = { type: 'auto' };

    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: fakeMediaSession,
    });
    Object.defineProperty(navigator, 'audioSession', {
      configurable: true,
      value: fakeAudioSession,
    });

    class MockMediaMetadata {
      public title: string;
      public artist: string;
      public album: string;
      public artwork: MediaImage[];
      public constructor(init: MediaMetadataInit) {
        this.title = init.title ?? '';
        this.artist = init.artist ?? '';
        this.album = init.album ?? '';
        this.artwork = init.artwork ?? [];
      }
    }
    globalThis.MediaMetadata = MockMediaMetadata as unknown as typeof MediaMetadata;
  });

  afterEach(() => {
    engine?.destroy();
    engine = null;
    vi.useRealTimers();
    globalThis.Audio = originalAudio;
    (window as unknown as { AudioContext?: unknown }).AudioContext = originalAudioContext;
    globalThis.MediaMetadata = originalMediaMetadata;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;

    if (originalMediaSessionDesc) {
      Object.defineProperty(navigator, 'mediaSession', originalMediaSessionDesc);
    } else {
      Reflect.deleteProperty(navigator, 'mediaSession');
    }
    if (originalAudioSessionDesc) {
      Object.defineProperty(navigator, 'audioSession', originalAudioSessionDesc);
    } else {
      Reflect.deleteProperty(navigator, 'audioSession');
    }
    vi.restoreAllMocks();
  });

  it('starts keepalive <audio> synchronously before AudioContext.resume() resolves and wires MediaSession + iOS audioSession', async () => {
    const resumeGate = createDeferred();
    const ctxSetup = createMockAudioContextClass({
      initialState: 'suspended',
      resumeDeferred: () => resumeGate.promise,
    });
    (window as unknown as { AudioContext: unknown }).AudioContext = ctxSetup.MockAudioContext;

    engine = new WebAudioEngine();
    const playPromise = engine.playStation(makeGenerativeStation('gen-lofi-rhodes'));

    // Synchronously triggered inside user gesture BEFORE await ctx.resume() completes
    expect(fakeAudioSession.type).toBe('playback');
    expect(audioHarness.instances).toHaveLength(1);
    const keepaliveEl = audioHarness.instances[0]!;
    expect(keepaliveEl.loop).toBe(true);
    expect(keepaliveEl.muted).toBe(false);
    expect(keepaliveEl.volume).toBe(1);
    expect(keepaliveEl.src).toBe('blob:keepalive-1');
    expect(keepaliveEl.attributes.playsinline).toBe('');
    expect(keepaliveEl.attributes['webkit-playsinline']).toBe('');
    expect(keepaliveEl.play).toHaveBeenCalledTimes(1);
    expect(ctxSetup.createMediaElementSourceSpy).not.toHaveBeenCalled();

    resumeGate.resolve();
    await playPromise;

    expect(engine.getState().isPlaying).toBe(true);
    expect(fakeMediaSession.metadata?.title).toBe('Generative Lo-Fi Rhodes (0-MB Music)');
    expect(fakeMediaSession.playbackState).toBe('playing');
    expect(fakeMediaSession.setPositionState).toHaveBeenCalledWith({
      duration: Infinity,
      playbackRate: 1,
      position: 0,
    });

    // Fallback check when browser rejects duration: Infinity
    fakeMediaSession.setPositionState.mockImplementationOnce(() => {
      throw new TypeError('Infinity not supported');
    });
    await engine.playSoundscapeMix(
      [
        { id: 'gen-eno-ambient', gain: 80 },
        { id: 'soft-rain', gain: 40 },
      ],
      'Deep Night Mix',
    );
    expect(fakeMediaSession.metadata?.title).toBe('Deep Night Mix');
    expect(fakeMediaSession.setPositionState).toHaveBeenCalledWith();
    expect(keepaliveEl.play.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it('handles pause, iOS interrupted AudioContext recovery, timeupdate watchdog, and external OS pause/play sync', async () => {
    const ctxSetup = createMockAudioContextClass({ initialState: 'suspended' });
    (window as unknown as { AudioContext: unknown }).AudioContext = ctxSetup.MockAudioContext;

    engine = new WebAudioEngine();
    await engine.playStation(makeGenerativeStation('gen-eno-ambient'));

    const keepaliveEl = audioHarness.instances[0]!;
    const ctx = ctxSetup.contexts[0]!;
    expect(ctx.state).toBe('running');

    // Engine pause suspends AudioContext and pauses keepalive element
    engine.pause();
    expect(engine.getState().status).toBe('paused');
    expect(engine.getState().isPlaying).toBe(false);
    expect(keepaliveEl.pause).toHaveBeenCalled();
    expect(ctx.suspend).toHaveBeenCalled();

    // Simulate Apple WebKit 'interrupted' state while paused, then resume
    ctx.state = 'interrupted';
    await engine.resume();
    expect(ctx.resume).toHaveBeenCalled();
    expect(ctx.state).toBe('running');
    expect(engine.getState().isPlaying).toBe(true);
    expect(keepaliveEl.paused).toBe(false);

    // timeupdate watchdog recovers an interrupted AudioContext mid-playback
    const resumeCallsBeforeTimeupdate = ctx.resume.mock.calls.length;
    ctx.state = 'interrupted';
    keepaliveEl.emit('timeupdate');
    await Promise.resolve();
    expect(ctx.resume.mock.calls.length).toBeGreaterThan(resumeCallsBeforeTimeupdate);

    // External OS pause (e.g. phone call / Audio Focus loss) syncs engine state to paused
    keepaliveEl.paused = true;
    keepaliveEl.emit('pause');
    expect(engine.getState().status).toBe('paused');
    expect(engine.getState().isPlaying).toBe(false);

    // External OS play (e.g. Bluetooth / lock-screen play) resumes engine
    keepaliveEl.emit('play');
    await vi.waitFor(() => {
      expect(engine?.getState().isPlaying).toBe(true);
    });
  });

  it('pauses keepalive on live stream switch, sleep fade completion, stop, overlay stop, and revokes blob URL on destroy', async () => {
    vi.useFakeTimers();
    const ctxSetup = createMockAudioContextClass({ initialState: 'suspended' });
    (window as unknown as { AudioContext: unknown }).AudioContext = ctxSetup.MockAudioContext;

    engine = new WebAudioEngine();
    await engine.playStation(makeGenerativeStation('gen-deep-space'));

    const keepaliveEl = audioHarness.instances[0]!;
    expect(keepaliveEl.paused).toBe(false);

    // Switching to live stream pauses procedural keepalive
    await engine.playStation(makeLiveStation());
    expect(keepaliveEl.paused).toBe(true);
    expect(audioHarness.instances.length).toBeGreaterThanOrEqual(2);

    // Back to procedural & complete sleep fade-out -> keepalive pauses cleanly
    await engine.playStation(makeGenerativeStation('gen-singing-bowls'));
    expect(keepaliveEl.paused).toBe(false);
    engine.startSleepFadeOut(200);
    vi.advanceTimersByTime(300);
    expect(engine.getState().status).toBe('paused');
    expect(keepaliveEl.paused).toBe(true);

    // Stop and standalone overlay lifecycle
    await engine.resume();
    expect(keepaliveEl.paused).toBe(false);
    engine.stop();
    expect(keepaliveEl.paused).toBe(true);

    await engine.startOverlay([{ id: 'soft-rain', gain: 50 }]);
    expect(keepaliveEl.paused).toBe(false);
    engine.stopOverlay();
    expect(keepaliveEl.paused).toBe(true);

    // Destroy revokes keepalive blob URL
    engine.destroy();
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:keepalive-1');
    engine = null;
  });

  it('creates AudioContext with latencyHint playback, preloads AudioWorklet for generative stations, runs zero setInterval timers, and stops worklet on stop()', async () => {
    const addModuleSpy = vi.fn().mockResolvedValue(undefined);
    const ctxSetup = createMockAudioContextClass({
      initialState: 'suspended',
      addModule: addModuleSpy,
    });
    (window as unknown as { AudioContext: unknown }).AudioContext = ctxSetup.MockAudioContext;

    const workletNodes: Array<{
      processorName: string;
      options: { processorOptions?: { engineId?: string } };
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
      postMessage: ReturnType<typeof vi.fn>;
    }> = [];
    class MockAudioWorkletNode {
      public port: { postMessage: ReturnType<typeof vi.fn> };
      public connect = vi.fn();
      public disconnect = vi.fn();
      public constructor(
        _ctx: AudioContext,
        processorName: string,
        options: { processorOptions?: { engineId?: string } },
      ) {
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
    const origAudioWorkletNode = (globalThis as unknown as { AudioWorkletNode?: unknown })
      .AudioWorkletNode;
    (globalThis as unknown as { AudioWorkletNode: unknown }).AudioWorkletNode =
      MockAudioWorkletNode;
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');

    try {
      engine = new WebAudioEngine();
      await engine.playStation(makeGenerativeStation('gen-lofi-rhodes'));

      expect(ctxSetup.constructorArgs[0]).toEqual({ latencyHint: 'playback' });
      expect(addModuleSpy).toHaveBeenCalledTimes(1);
      expect(setIntervalSpy).not.toHaveBeenCalled();
      expect(workletNodes).toHaveLength(1);
      expect(workletNodes[0]!.processorName).toBe(GENERATIVE_WORKLET_PROCESSOR_NAME);
      expect(workletNodes[0]!.options.processorOptions?.engineId).toBe('gen-lofi-rhodes');
      expect(workletNodes[0]!.connect).toHaveBeenCalledTimes(1);

      // Keepalive URL was created and worklet blob URL was revoked cleanly
      expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:keepalive-1');

      engine.stop();
      expect(workletNodes[0]!.postMessage).toHaveBeenCalledWith({ type: 'stop' });
      expect(workletNodes[0]!.disconnect).toHaveBeenCalled();

      engine.destroy();
      expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:keepalive-2');
      engine = null;
    } finally {
      setIntervalSpy.mockRestore();
      (globalThis as unknown as { AudioWorkletNode?: unknown }).AudioWorkletNode =
        origAudioWorkletNode;
    }
  });

  it('matches keepalive WAV sample rate to AudioContext.sampleRate (48000 Hz) and skips redundant timeupdate resume when running', async () => {
    const ctxSetup = createMockAudioContextClass({ initialState: 'suspended' });
    class Mock48kAudioContext extends ctxSetup.MockAudioContext {
      public override sampleRate = 48000;
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = Mock48kAudioContext;

    const capturedWavBuffers: ArrayBuffer[] = [];
    const origBlob = globalThis.Blob;
    class CapturingBlob extends origBlob {
      public constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        if (options?.type === 'audio/wav' && parts?.[0] instanceof ArrayBuffer) {
          capturedWavBuffers.push(parts[0]);
        }
      }
    }
    globalThis.Blob = CapturingBlob as unknown as typeof Blob;

    try {
      engine = new WebAudioEngine();
      await engine.playStation(makeGenerativeStation('gen-eno-ambient'));

      expect(capturedWavBuffers).toHaveLength(1);
      const view = new DataView(capturedWavBuffers[0]!);
      expect(view.getUint32(24, true)).toBe(48000);

      const ctx = ctxSetup.contexts[0]!;
      const keepaliveEl = audioHarness.instances[0]!;
      expect(ctx.state).toBe('running');
      const resumeCallsBefore = ctx.resume.mock.calls.length;

      // When AudioContext is already running, 4 Hz timeupdate events must not call resume()
      keepaliveEl.emit('timeupdate');
      expect(ctx.resume.mock.calls.length).toBe(resumeCallsBefore);
    } finally {
      globalThis.Blob = origBlob;
    }
  });

  it('wires AnalyserNode as a parallel side-tap detached on visibilitychange -> hidden without interrupting masterGain', async () => {
    const ctxSetup = createMockAudioContextClass({ initialState: 'running' });
    (window as unknown as { AudioContext: unknown }).AudioContext = ctxSetup.MockAudioContext;

    const origVisDesc = Object.getOwnPropertyDescriptor(document, 'visibilityState');
    let currentVisibility: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => currentVisibility,
    });

    try {
      engine = new WebAudioEngine();
      await engine.playStation(makeGenerativeStation('gen-deep-space'));

      const ctx = ctxSetup.contexts[0]!;
      // createGain order: preamp(0), primaryGain(1), bridgeGain(2), corsStreamGain(3),
      // dspOutputGain(4), analyserTapGain(5), master(6), overlayGain(7)
      const dspOutputGain = ctx.createGain.mock.results[4]!.value as {
        connect: ReturnType<typeof vi.fn>;
        disconnect: ReturnType<typeof vi.fn>;
      };
      const analyserTapGain = ctx.createGain.mock.results[5]!.value as {
        connect: ReturnType<typeof vi.fn>;
        disconnect: ReturnType<typeof vi.fn>;
      };
      const masterGain = ctx.createGain.mock.results[6]!.value as {
        connect: ReturnType<typeof vi.fn>;
        disconnect: ReturnType<typeof vi.fn>;
      };
      const analyser = ctx.createAnalyser.mock.results[0]!.value as {
        connect: ReturnType<typeof vi.fn>;
      };

      // Analyser is NOT in-line before masterGain
      expect(analyser.connect).not.toHaveBeenCalled();
      expect(dspOutputGain.connect).toHaveBeenCalledWith(masterGain);
      expect(dspOutputGain.connect).toHaveBeenCalledWith(analyserTapGain);
      expect(analyserTapGain.connect).toHaveBeenCalledWith(analyser);

      // Screen turns off -> analyserTapGain disconnects, masterGain stays connected
      currentVisibility = 'hidden';
      document.dispatchEvent(new Event('visibilitychange'));
      expect(analyserTapGain.disconnect).toHaveBeenCalledTimes(1);
      expect(dspOutputGain.disconnect).not.toHaveBeenCalled();
      expect(masterGain.disconnect).not.toHaveBeenCalled();

      // Screen turns back on -> analyserTapGain reconnects to analyser
      currentVisibility = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
      expect(analyserTapGain.connect).toHaveBeenCalledTimes(2);
    } finally {
      if (origVisDesc) {
        Object.defineProperty(document, 'visibilityState', origVisDesc);
      } else {
        Reflect.deleteProperty(document, 'visibilityState');
      }
    }
  });

  it('bypasses EQ, Crossfeed, and Warmth by default and dynamically wires/bypasses only active stages', async () => {
    const ctxSetup = createMockAudioContextClass({ initialState: 'running' });
    class FullBypassMockAudioContext extends ctxSetup.MockAudioContext {
      public createChannelSplitter = vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() }));
      public createChannelMerger = vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() }));
      public createDelay = vi.fn(() => ({
        connect: vi.fn(),
        disconnect: vi.fn(),
        delayTime: {
          value: 0,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          setTargetAtTime: vi.fn(),
          cancelScheduledValues: vi.fn(),
        },
      }));
    }
    (window as unknown as { AudioContext: unknown }).AudioContext = FullBypassMockAudioContext;

    engine = new WebAudioEngine();
    await engine.playStation(makeGenerativeStation('gen-singing-bowls'));

    const ctx = ctxSetup.contexts[0]! as InstanceType<typeof FullBypassMockAudioContext>;
    const preampGain = ctx.createGain.mock.results[0]!.value as {
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    };
    const dspOutputGain = ctx.createGain.mock.results[8]!.value as {
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    };
    const firstEqFilter = ctx.createBiquadFilter.mock.results[0]!.value;
    const lastEqFilter = ctx.createBiquadFilter.mock.results[9]!.value as {
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    };
    const splitter = ctx.createChannelSplitter.mock.results[0]!.value;
    const merger = ctx.createChannelMerger.mock.results[0]!.value as {
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    };
    const waveShaper = ctx.createWaveShaper.mock.results[0]!.value;

    // Default flat/off: preampGain -> dspOutputGain directly (0 active DSP nodes)
    expect(preampGain.connect).toHaveBeenCalledTimes(1);
    expect(preampGain.connect).toHaveBeenCalledWith(dspOutputGain);
    expect(lastEqFilter.connect).not.toHaveBeenCalled();
    expect(merger.connect).not.toHaveBeenCalled();

    // Enable EQ -> preampGain -> eqHead ... eqTail -> dspOutputGain (crossfeed/warmth still bypassed)
    engine.setEqBandGain(1000, 3);
    expect(preampGain.disconnect).toHaveBeenCalledTimes(1);
    expect(preampGain.connect).toHaveBeenLastCalledWith(firstEqFilter);
    expect(lastEqFilter.connect).toHaveBeenLastCalledWith(dspOutputGain);
    expect(merger.connect).not.toHaveBeenCalled();

    // Enable Crossfeed + Warmth -> full chain wired
    engine.setCrossfeedPreset('natural');
    expect(lastEqFilter.connect).toHaveBeenLastCalledWith(splitter);
    expect(merger.connect).toHaveBeenLastCalledWith(dspOutputGain);

    engine.setWarmthMode('tube-warmth');
    expect(merger.connect).toHaveBeenLastCalledWith(waveShaper);

    // Reset all back to flat/off -> bypassed directly to dspOutputGain again
    engine.setEqBandGain(1000, 0);
    engine.setCrossfeedPreset('off');
    engine.setWarmthMode('off');
    expect(preampGain.connect).toHaveBeenLastCalledWith(dspOutputGain);
  });
});
