import {
  GENERATIVE_WORKLET_MODULE_SOURCE,
  GENERATIVE_WORKLET_PROCESSOR_NAME,
} from './generative-worklet-source';
import type { SoundscapeId } from './types';

export { GENERATIVE_WORKLET_MODULE_SOURCE, GENERATIVE_WORKLET_PROCESSOR_NAME };

export type GenerativeSoundscapeId =
  | 'gen-eno-ambient'
  | 'gen-lofi-rhodes'
  | 'gen-deep-space'
  | 'gen-singing-bowls';

const GENERATIVE_IDS: ReadonlySet<SoundscapeId> = new Set<GenerativeSoundscapeId>([
  'gen-eno-ambient',
  'gen-lofi-rhodes',
  'gen-deep-space',
  'gen-singing-bowls',
]);

export function isGenerativeSoundscapeId(id: SoundscapeId): id is GenerativeSoundscapeId {
  return GENERATIVE_IDS.has(id);
}

export interface GenerativeLayerHandle {
  readonly id: GenerativeSoundscapeId;
  stop(): void;
}

const SCHEDULER_TICK_MS = 100;
const FOREGROUND_LOOKAHEAD_SECONDS = 2.0;
const BACKGROUND_LOOKAHEAD_SECONDS = 8.0;
const OVERDUE_CATCHUP_THRESHOLD_SECONDS = 0.25;
const MAX_SCHEDULE_STEPS_PER_TICK = 64;
const DEFAULT_REVERB_DURATION_SECONDS = 2.8;

function getSchedulerLookaheadSeconds(): number {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    return BACKGROUND_LOOKAHEAD_SECONDS;
  }
  return FOREGROUND_LOOKAHEAD_SECONDS;
}

const reverbIrCache = new WeakMap<AudioContext, Map<string, AudioBuffer>>();
const dustBufferCache = new WeakMap<AudioContext, AudioBuffer>();
const burstBufferCache = new WeakMap<AudioContext, AudioBuffer>();
const workletLoadPromises = new WeakMap<AudioContext, Promise<boolean>>();
const workletLoadedContexts = new WeakSet<AudioContext>();

const GENERATIVE_WORKLET_BUS_CONFIG: Readonly<
  Record<GenerativeSoundscapeId, { readonly reverbWet: number; readonly dryLevel: number }>
> = {
  'gen-eno-ambient': { reverbWet: 0.58, dryLevel: 0.46 },
  'gen-lofi-rhodes': { reverbWet: 0.26, dryLevel: 0.72 },
  'gen-deep-space': { reverbWet: 0.62, dryLevel: 0.52 },
  'gen-singing-bowls': { reverbWet: 0.55, dryLevel: 0.55 },
};

export function canUseGenerativeWorklet(ctx: AudioContext): boolean {
  if (
    typeof AudioWorkletNode === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return false;
  }
  const worklet = (ctx as AudioContext & { audioWorklet?: { addModule?: unknown } }).audioWorklet;
  return Boolean(worklet && typeof worklet.addModule === 'function');
}

export function isGenerativeWorkletReady(ctx: AudioContext): boolean {
  return workletLoadedContexts.has(ctx);
}

/**
 * Lazily registers the self-contained ES2020 generative synth AudioWorklet
 * processor once per AudioContext using a Blob URL (always revoked in finally).
 */
export function preloadGenerativeWorklet(ctx: AudioContext): Promise<boolean> {
  if (workletLoadedContexts.has(ctx)) {
    return Promise.resolve(true);
  }
  const existing = workletLoadPromises.get(ctx);
  if (existing) {
    return existing;
  }
  if (!canUseGenerativeWorklet(ctx)) {
    return Promise.resolve(false);
  }

  const loadPromise = (async (): Promise<boolean> => {
    let blobUrl: string | null = null;
    try {
      const blob = new Blob([GENERATIVE_WORKLET_MODULE_SOURCE], {
        type: 'application/javascript',
      });
      blobUrl = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobUrl);
      workletLoadedContexts.add(ctx);
      return true;
    } catch {
      return false;
    } finally {
      if (blobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // Ignore URL revocation errors.
        }
      }
    }
  })();

  workletLoadPromises.set(ctx, loadPromise);
  return loadPromise;
}

export function getAudioTime(ctx: AudioContext): number {
  return typeof ctx.currentTime === 'number' && Number.isFinite(ctx.currentTime)
    ? ctx.currentTime
    : 0;
}

export function setParamValue(param: AudioParam | undefined, value: number, time?: number): void {
  if (!param) return;
  if (typeof time === 'number' && typeof param.setValueAtTime === 'function') {
    param.setValueAtTime(value, time);
  } else {
    param.value = value;
  }
}

export function rampParamTarget(
  param: AudioParam | undefined,
  target: number,
  startTime: number,
  timeConstant: number,
): void {
  if (!param) return;
  if (typeof param.setTargetAtTime === 'function') {
    param.setTargetAtTime(target, startTime, timeConstant);
  } else {
    param.value = target;
  }
}

function rampParamLinear(param: AudioParam | undefined, value: number, endTime: number): void {
  if (!param) return;
  if (typeof param.linearRampToValueAtTime === 'function') {
    param.linearRampToValueAtTime(value, endTime);
  } else {
    param.value = value;
  }
}

function rampParamExponential(param: AudioParam | undefined, value: number, endTime: number): void {
  if (!param) return;
  const safeValue = Math.max(0.0001, value);
  if (typeof param.exponentialRampToValueAtTime === 'function') {
    param.exponentialRampToValueAtTime(safeValue, endTime);
  } else {
    param.value = safeValue;
  }
}

function createReverbImpulseBuffer(ctx: AudioContext, durationSeconds: number): AudioBuffer | null {
  if (typeof ctx.createBuffer !== 'function') {
    return null;
  }
  const sampleRate = ctx.sampleRate || 44100;
  const safeDuration = Math.max(0.5, Math.min(6, durationSeconds));
  const key = `${sampleRate}:${safeDuration.toFixed(2)}`;

  let perCtx = reverbIrCache.get(ctx);
  if (!perCtx) {
    perCtx = new Map<string, AudioBuffer>();
    reverbIrCache.set(ctx, perCtx);
  }
  const cached = perCtx.get(key);
  if (cached) {
    return cached;
  }

  const length = Math.max(1, Math.floor(sampleRate * safeDuration));
  const buffer = ctx.createBuffer(2, length, sampleRate);
  if (!buffer || typeof buffer.getChannelData !== 'function') {
    return null;
  }

  const attackSamples = Math.max(1, Math.floor(sampleRate * 0.012));

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;

      const t = i / length;
      const attackEnv = i < attackSamples ? i / attackSamples : 1;
      const decayEnv = Math.exp(-4.2 * t);
      data[i] = Math.max(-1, Math.min(1, pink * attackEnv * decayEnv));
    }
  }

  perCtx.set(key, buffer);
  return buffer;
}

/**
 * Creates a procedural algorithmic stereo ConvolverNode reverb (2.8s stereo
 * pink-noise exponential decay IR cached per AudioContext), with graceful
 * GainNode pass-through fallback for minimal test mocks.
 */
export function createSharedReverbNode(
  ctx: AudioContext,
  durationSeconds = DEFAULT_REVERB_DURATION_SECONDS,
): AudioNode {
  if (typeof ctx.createConvolver === 'function') {
    const ir = createReverbImpulseBuffer(ctx, durationSeconds);
    if (ir) {
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;
      return convolver;
    }
  }
  const fallback = ctx.createGain();
  fallback.gain.value = 0.45;
  return fallback;
}

/**
 * Creates a gentle DynamicsCompressorNode soft limiter when supported by the
 * AudioContext, returning null in minimal mocks.
 */
export function createSoftLimiter(ctx: AudioContext): AudioNode | null {
  if (typeof ctx.createDynamicsCompressor !== 'function') {
    return null;
  }
  const limiter = ctx.createDynamicsCompressor();
  setParamValue(limiter.threshold, -6);
  setParamValue(limiter.knee, 12);
  setParamValue(limiter.ratio, 4);
  setParamValue(limiter.attack, 0.005);
  setParamValue(limiter.release, 0.15);
  return limiter;
}

function createSoftSaturationCurve(): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT));
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6);
  }
  return curve;
}

function getOrCreateShortNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (typeof ctx.createBuffer !== 'function') return null;
  const cached = burstBufferCache.get(ctx);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * 0.25));
  const buffer = ctx.createBuffer(2, length, sampleRate);
  if (!buffer || typeof buffer.getChannelData !== 'function') return null;

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = 0.7 * last + 0.3 * white;
      data[i] = last;
    }
  }
  burstBufferCache.set(ctx, buffer);
  return buffer;
}

function getOrCreateVinylDustBuffer(ctx: AudioContext): AudioBuffer | null {
  if (typeof ctx.createBuffer !== 'function') return null;
  const cached = dustBufferCache.get(ctx);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * 4));
  const buffer = ctx.createBuffer(2, length, sampleRate);
  if (!buffer || typeof buffer.getChannelData !== 'function') return null;

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const r = Math.random();
      if (r > 0.9995) {
        data[i] = (Math.random() * 2 - 1) * 0.7;
      } else if (r > 0.998) {
        data[i] = (Math.random() * 2 - 1) * 0.16;
      } else {
        data[i] = (Math.random() * 2 - 1) * 0.015;
      }
    }
  }
  dustBufferCache.set(ctx, buffer);
  return buffer;
}

function connectWithOptionalPan(
  ctx: AudioContext,
  source: AudioNode,
  target: AudioNode,
  pan: number,
  trackNode: (node: AudioNode) => void,
): void {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    setParamValue(panner.pan, Math.max(-1, Math.min(1, pan)));
    source.connect(panner);
    panner.connect(target);
    trackNode(panner);
  } else {
    source.connect(target);
  }
}

interface StoppableSource {
  stop: (when?: number) => void;
}

class GenerativeLayerContext {
  public disposed = false;
  private readonly nodes: AudioNode[] = [];
  private readonly continuousSources: StoppableSource[] = [];
  private readonly timers: Array<ReturnType<typeof setInterval>> = [];
  private readonly visibilityListeners: Array<() => void> = [];
  private readonly cleanups: Array<() => void> = [];

  public trackNode<T extends AudioNode>(node: T): T {
    this.nodes.push(node);
    return node;
  }

  public trackCleanup(fn: () => void): void {
    this.cleanups.push(fn);
  }

  public trackContinuousSource<T extends AudioNode & StoppableSource>(source: T): T {
    this.nodes.push(source);
    this.continuousSources.push(source);
    return source;
  }

  public scheduleInterval(callback: () => void, intervalMs: number): void {
    const timer = globalThis.setInterval(() => {
      if (!this.disposed) {
        callback();
      }
    }, intervalMs);
    this.timers.push(timer);

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      const onVisibilityChange = (): void => {
        if (!this.disposed) {
          callback();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      this.visibilityListeners.push(onVisibilityChange);
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    for (const timer of this.timers) {
      globalThis.clearInterval(timer);
    }
    this.timers.length = 0;

    if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
      for (const listener of this.visibilityListeners) {
        document.removeEventListener('visibilitychange', listener);
      }
    }
    this.visibilityListeners.length = 0;

    for (const cleanup of this.cleanups) {
      try {
        cleanup();
      } catch {
        // Ignore cleanup errors during teardown.
      }
    }
    this.cleanups.length = 0;

    for (const source of this.continuousSources) {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped nodes.
      }
    }
    this.continuousSources.length = 0;

    for (const node of this.nodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore already-disconnected nodes.
      }
    }
    this.nodes.length = 0;
  }
}

function buildOutputBus(
  ctx: AudioContext,
  destination: AudioNode,
  layerCtx: GenerativeLayerContext,
  reverbWet: number,
  dryLevel: number,
): { dryBus: GainNode; reverbBus: GainNode } {
  const masterBus = layerCtx.trackNode(ctx.createGain());
  masterBus.gain.value = 1;

  const limiter = createSoftLimiter(ctx);
  if (limiter) {
    layerCtx.trackNode(limiter);
    masterBus.connect(limiter);
    limiter.connect(destination);
  } else {
    masterBus.connect(destination);
  }

  const dryBus = layerCtx.trackNode(ctx.createGain());
  dryBus.gain.value = dryLevel;
  dryBus.connect(masterBus);

  const reverbBus = layerCtx.trackNode(ctx.createGain());
  reverbBus.gain.value = reverbWet;

  const reverbNode = layerCtx.trackNode(createSharedReverbNode(ctx, DEFAULT_REVERB_DURATION_SECONDS));
  reverbBus.connect(reverbNode);
  reverbNode.connect(masterBus);

  return { dryBus, reverbBus };
}

/**
 * 1A. `gen-eno-ambient` — Asynchronous pentatonic/Lydian long-envelope
 * tape-loop pads + subtle stereo panning + reverb/delay tail.
 */
function startEnoAmbient(
  ctx: AudioContext,
  destination: AudioNode,
  layerCtx: GenerativeLayerContext,
): void {
  const { dryBus, reverbBus } = buildOutputBus(ctx, destination, layerCtx, 0.58, 0.46);

  // Optional warm feedback delay feeding into reverb + dry
  let delayInput: AudioNode | null = null;
  if (typeof ctx.createDelay === 'function') {
    const delay = layerCtx.trackNode(ctx.createDelay(1.0));
    setParamValue(delay.delayTime, 0.43);

    const delayFilter = layerCtx.trackNode(ctx.createBiquadFilter());
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1500;

    const delayFeedback = layerCtx.trackNode(ctx.createGain());
    delayFeedback.gain.value = 0.34;

    const delayReturn = layerCtx.trackNode(ctx.createGain());
    delayReturn.gain.value = 0.24;

    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayReturn);
    delayReturn.connect(dryBus);
    delayReturn.connect(reverbBus);

    delayInput = delay;
  }

  // D-flat Maj7 / F Lydian pentatonic pitch pool (Hz)
  const pitchPool = [
    138.59, 174.61, 207.65, 220.0, 261.63, 277.18, 311.13, 349.23, 415.3, 523.25,
  ] as const;
  const transpositions = [1.0, 1.12246, 0.8909, 0.94387] as const;

  const startTime = getAudioTime(ctx);
  // Prime-ratio tape-loop periods so phases never repeat
  const loopVoices = [
    { period: 17, nextTime: startTime + 0.04, pan: -0.55, noteIdx: 0 },
    { period: 23, nextTime: startTime + 0.16, pan: 0.45, noteIdx: 3 },
    { period: 29, nextTime: startTime + 2.4, pan: -0.25, noteIdx: 5 },
    { period: 37, nextTime: startTime + 5.1, pan: 0.6, noteIdx: 7 },
    { period: 43, nextTime: startTime + 8.3, pan: 0.0, noteIdx: 2 },
  ];

  const schedulePadVoice = (when: number, freq: number, pan: number): void => {
    const attack = 3.2 + Math.random() * 2.2;
    const hold = 1.8 + Math.random() * 2.0;
    const release = 5.0 + Math.random() * 2.6;
    const totalDuration = attack + hold + release;

    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    setParamValue(oscA.frequency, freq, when);

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    setParamValue(oscB.frequency, freq * (1 + (Math.random() * 0.004 + 0.0015)), when);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const startCutoff = 380 + Math.random() * 260;
    const peakCutoff = 850 + Math.random() * 420;
    setParamValue(filter.frequency, startCutoff, when);
    rampParamLinear(filter.frequency, peakCutoff, when + attack);
    rampParamLinear(filter.frequency, startCutoff * 0.85, when + totalDuration);
    filter.Q.value = 0.8;

    const env = ctx.createGain();
    const peakGain = 0.14;
    setParamValue(env.gain, 0.0001, when);
    rampParamLinear(env.gain, peakGain, when + attack);
    setParamValue(env.gain, peakGain, when + attack + hold);
    rampParamExponential(env.gain, 0.0001, when + totalDuration);

    const voiceSum = ctx.createGain();
    voiceSum.gain.value = 1;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(voiceSum);

    const noopTrack = (): void => {
      // Transient nodes self-terminate and are isolated upstream of masterBus.
    };
    connectWithOptionalPan(ctx, voiceSum, dryBus, pan, noopTrack);
    connectWithOptionalPan(ctx, voiceSum, reverbBus, -pan * 0.5, noopTrack);
    if (delayInput) {
      voiceSum.connect(delayInput);
    }

    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + totalDuration + 0.05);
    oscB.stop(when + totalDuration + 0.05);
  };

  const tick = (): void => {
    const now = getAudioTime(ctx);
    const horizon = now + getSchedulerLookaheadSeconds();
    const transpositionIndex = Math.floor((now - startTime) / 210) % transpositions.length;
    const transposition = transpositions[transpositionIndex] ?? 1.0;

    let hadOverdue = false;
    let scheduledAny = false;

    for (const voice of loopVoices) {
      if (voice.nextTime < now - OVERDUE_CATCHUP_THRESHOLD_SECONDS) {
        hadOverdue = true;
        const missed = Math.floor((now - voice.nextTime) / voice.period) + 1;
        voice.nextTime += missed * voice.period;
      }

      let steps = 0;
      while (voice.nextTime <= horizon && steps < MAX_SCHEDULE_STEPS_PER_TICK) {
        const baseFreq = pitchPool[voice.noteIdx % pitchPool.length] ?? 261.63;
        const driftPan = Math.max(-0.7, Math.min(0.7, voice.pan + (Math.random() * 0.3 - 0.15)));
        schedulePadVoice(voice.nextTime, baseFreq * transposition, driftPan);
        voice.noteIdx = (voice.noteIdx + 2 + Math.floor(Math.random() * 3)) % pitchPool.length;
        voice.nextTime += voice.period;
        steps += 1;
        scheduledAny = true;
      }
    }

    if (hadOverdue && !scheduledAny) {
      let earliest = loopVoices[0];
      for (const voice of loopVoices) {
        if (!earliest || voice.nextTime < earliest.nextTime) {
          earliest = voice;
        }
      }
      if (earliest) {
        earliest.nextTime = now + 0.08;
        const baseFreq = pitchPool[earliest.noteIdx % pitchPool.length] ?? 261.63;
        const driftPan = Math.max(-0.7, Math.min(0.7, earliest.pan + (Math.random() * 0.3 - 0.15)));
        schedulePadVoice(earliest.nextTime, baseFreq * transposition, driftPan);
        earliest.noteIdx = (earliest.noteIdx + 2 + Math.floor(Math.random() * 3)) % pitchPool.length;
        earliest.nextTime += earliest.period;
      }
    }
  };

  tick();
  layerCtx.scheduleInterval(tick, SCHEDULER_TICK_MS);
}

/**
 * 1B. `gen-lofi-rhodes` — 2-operator FM Rhodes electric piano jazz chords
 * (Markov ii7-V7-Imaj7-vi7) + subtle soft kick/brush + faint vinyl dust.
 */
function startLofiRhodes(
  ctx: AudioContext,
  destination: AudioNode,
  layerCtx: GenerativeLayerContext,
): void {
  const { dryBus, reverbBus } = buildOutputBus(ctx, destination, layerCtx, 0.32, 0.68);

  // Rhodes signal path: input -> optional WaveShaper -> LP 2.2kHz -> tremolo -> dry + reverb
  const rhodesInput = layerCtx.trackNode(ctx.createGain());
  rhodesInput.gain.value = 0.85;

  const rhodesFilter = layerCtx.trackNode(ctx.createBiquadFilter());
  rhodesFilter.type = 'lowpass';
  rhodesFilter.frequency.value = 2200;
  rhodesFilter.Q.value = 0.7;

  const tremoloGain = layerCtx.trackNode(ctx.createGain());
  tremoloGain.gain.value = 0.86;

  const tremoloLfo = layerCtx.trackContinuousSource(ctx.createOscillator());
  tremoloLfo.type = 'sine';
  tremoloLfo.frequency.value = 3.5;

  const tremoloDepth = layerCtx.trackNode(ctx.createGain());
  tremoloDepth.gain.value = 0.08;

  tremoloLfo.connect(tremoloDepth);
  tremoloDepth.connect(tremoloGain.gain);
  tremoloLfo.start();

  if (typeof ctx.createWaveShaper === 'function') {
    const shaper = layerCtx.trackNode(ctx.createWaveShaper());
    shaper.curve = createSoftSaturationCurve();
    shaper.oversample = '2x';
    rhodesInput.connect(shaper);
    shaper.connect(rhodesFilter);
  } else {
    rhodesInput.connect(rhodesFilter);
  }

  rhodesFilter.connect(tremoloGain);
  tremoloGain.connect(dryBus);
  tremoloGain.connect(reverbBus);

  // Subtle continuous vinyl dust bed
  const dustBuffer = getOrCreateVinylDustBuffer(ctx);
  if (dustBuffer) {
    const dustSource = layerCtx.trackContinuousSource(ctx.createBufferSource());
    dustSource.buffer = dustBuffer;
    dustSource.loop = true;

    const dustHp = layerCtx.trackNode(ctx.createBiquadFilter());
    dustHp.type = 'highpass';
    dustHp.frequency.value = 2400;

    const dustGain = layerCtx.trackNode(ctx.createGain());
    dustGain.gain.value = 0.045;

    dustSource.connect(dustHp);
    dustHp.connect(dustGain);
    dustGain.connect(dryBus);
    dustSource.start();
  }

  // Markov-chain jazz chord voicings: ii7 (Dm9), V7 (G13), Imaj7 (Cmaj9), vi7 (Am9)
  const chordVoicings: readonly (readonly number[])[] = [
    [146.83, 261.63, 329.63, 349.23], // Dm9
    [196.0, 246.94, 329.63, 349.23], // G13
    [130.81, 246.94, 293.66, 329.63], // Cmaj9
    [110.0, 220.0, 246.94, 261.63], // Am9
  ];

  const markovTransitions: readonly (readonly number[])[] = [
    [0.0, 0.75, 0.1, 0.15], // ii7 -> V7
    [0.1, 0.0, 0.7, 0.2], // V7 -> Imaj7
    [0.4, 0.15, 0.0, 0.45], // Imaj7 -> vi7 / ii7
    [0.65, 0.2, 0.15, 0.0], // vi7 -> ii7
  ];

  const nextMarkovState = (current: number): number => {
    const row = markovTransitions[current] ?? markovTransitions[0]!;
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < row.length; i += 1) {
      acc += row[i] ?? 0;
      if (r <= acc) return i;
    }
    return (current + 1) % chordVoicings.length;
  };

  const scheduleRhodesNote = (when: number, freq: number, pan: number, duration: number): void => {
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    setParamValue(carrier.frequency, freq, when);

    // 2-operator FM bell tine (7:1 ratio with fast modulation index decay)
    const mod = ctx.createOscillator();
    mod.type = 'sine';
    setParamValue(mod.frequency, freq * 7, when);

    const modGain = ctx.createGain();
    setParamValue(modGain.gain, freq * 1.4, when);
    rampParamExponential(modGain.gain, Math.max(0.5, freq * 0.04), when + 0.32);

    const env = ctx.createGain();
    setParamValue(env.gain, 0.0001, when);
    rampParamLinear(env.gain, 0.11, when + 0.015);
    rampParamExponential(env.gain, 0.0001, when + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);

    connectWithOptionalPan(ctx, env, rhodesInput, pan, () => {});

    carrier.start(when);
    mod.start(when);
    carrier.stop(when + duration + 0.04);
    mod.stop(when + duration + 0.04);
  };

  const scheduleSoftKick = (when: number): void => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    setParamValue(osc.frequency, 108, when);
    rampParamExponential(osc.frequency, 44, when + 0.11);

    const env = ctx.createGain();
    setParamValue(env.gain, 0.0001, when);
    rampParamLinear(env.gain, 0.22, when + 0.006);
    rampParamExponential(env.gain, 0.0001, when + 0.24);

    osc.connect(env);
    env.connect(dryBus);
    osc.start(when);
    osc.stop(when + 0.26);
  };

  const burstBuffer = getOrCreateShortNoiseBuffer(ctx);
  const scheduleBrushSnare = (when: number, velocity: number): void => {
    if (!burstBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = burstBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 1.1;

    const env = ctx.createGain();
    setParamValue(env.gain, 0.0001, when);
    rampParamLinear(env.gain, 0.08 * velocity, when + 0.008);
    rampParamExponential(env.gain, 0.0001, when + 0.1);

    src.connect(bp);
    bp.connect(env);
    env.connect(dryBus);
    src.start(when);
    src.stop(when + 0.12);
  };

  const bpm = 76;
  const stepSeconds = 60 / bpm / 4; // 16th note
  let stepIndex = 0;
  let chordState = 0;
  let nextStepTime = getAudioTime(ctx) + 0.03;

  const tick = (): void => {
    const now = getAudioTime(ctx);
    const horizon = now + getSchedulerLookaheadSeconds();

    if (nextStepTime < now - OVERDUE_CATCHUP_THRESHOLD_SECONDS) {
      nextStepTime = now + 0.04;
      stepIndex = Math.ceil(stepIndex / 4) * 4;
    }

    let steps = 0;
    while (nextStepTime <= horizon && steps < MAX_SCHEDULE_STEPS_PER_TICK) {
      const stepInBar = stepIndex % 16;

      if (stepInBar === 0) {
        const chord = chordVoicings[chordState] ?? chordVoicings[0]!;
        const invertTop = Math.random() > 0.65;
        for (let i = 0; i < chord.length; i += 1) {
          const baseFreq = chord[i] ?? 261.63;
          const freq = invertTop && i === chord.length - 1 ? baseFreq * 0.5 : baseFreq;
          const strumOffset = i * 0.014 + Math.random() * 0.012;
          const pan = -0.35 + (i / Math.max(1, chord.length - 1)) * 0.7;
          scheduleRhodesNote(nextStepTime + strumOffset, freq, pan, stepSeconds * 14.5);
        }
        chordState = nextMarkovState(chordState);
      }

      if (stepInBar === 0 || stepInBar === 10 || (stepInBar === 6 && Math.random() > 0.55)) {
        scheduleSoftKick(nextStepTime);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        scheduleBrushSnare(nextStepTime + Math.random() * 0.01, 1.0);
      } else if (stepInBar === 15 && Math.random() > 0.5) {
        scheduleBrushSnare(nextStepTime, 0.45);
      }

      stepIndex += 1;
      nextStepTime += stepSeconds;
      steps += 1;
    }
  };

  tick();
  layerCtx.scheduleInterval(tick, SCHEDULER_TICK_MS);
}

/**
 * 1C. `gen-deep-space` — Sub-bass drone + slowly detuned LFO-swept pads +
 * sparse crystalline shimmer notes.
 */
function startDeepSpace(
  ctx: AudioContext,
  destination: AudioNode,
  layerCtx: GenerativeLayerContext,
): void {
  const { dryBus, reverbBus } = buildOutputBus(ctx, destination, layerCtx, 0.62, 0.52);

  // Continuous sub-bass drone (A1 55 Hz + soft fifth E2 82.41 Hz)
  const subOsc = layerCtx.trackContinuousSource(ctx.createOscillator());
  subOsc.type = 'sine';
  subOsc.frequency.value = 55;

  const fifthOsc = layerCtx.trackContinuousSource(ctx.createOscillator());
  fifthOsc.type = 'sine';
  fifthOsc.frequency.value = 82.41;

  const subFilter = layerCtx.trackNode(ctx.createBiquadFilter());
  subFilter.type = 'lowpass';
  subFilter.frequency.value = 240;

  const subGain = layerCtx.trackNode(ctx.createGain());
  subGain.gain.value = 0.24;

  const fifthGain = layerCtx.trackNode(ctx.createGain());
  fifthGain.gain.value = 0.11;

  subOsc.connect(subFilter);
  fifthOsc.connect(fifthGain);
  fifthGain.connect(subFilter);
  subFilter.connect(subGain);
  subGain.connect(dryBus);

  // Slowly detuned LFO-swept stereo pads
  const padConfigs = [
    { type: 'triangle' as OscillatorType, freq: 110.0, lfoRate: 0.031, baseCutoff: 420, pan: -0.45 },
    { type: 'sawtooth' as OscillatorType, freq: 110.42, lfoRate: 0.047, baseCutoff: 580, pan: 0.45 },
  ];

  for (const cfg of padConfigs) {
    const osc = layerCtx.trackContinuousSource(ctx.createOscillator());
    osc.type = cfg.type;
    osc.frequency.value = cfg.freq;

    const filter = layerCtx.trackNode(ctx.createBiquadFilter());
    filter.type = 'lowpass';
    filter.frequency.value = cfg.baseCutoff;
    filter.Q.value = 2.2;

    const lfo = layerCtx.trackContinuousSource(ctx.createOscillator());
    lfo.type = 'sine';
    lfo.frequency.value = cfg.lfoRate;

    const lfoDepth = layerCtx.trackNode(ctx.createGain());
    lfoDepth.gain.value = 240;

    const padGain = layerCtx.trackNode(ctx.createGain());
    padGain.gain.value = 0.095;

    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);

    osc.connect(filter);
    filter.connect(padGain);

    connectWithOptionalPan(ctx, padGain, dryBus, cfg.pan, (n) => layerCtx.trackNode(n));
    connectWithOptionalPan(ctx, padGain, reverbBus, -cfg.pan * 0.6, (n) => layerCtx.trackNode(n));

    osc.start();
    lfo.start();
  }

  subOsc.start();
  fifthOsc.start();

  // Sparse high crystalline shimmer notes via lookahead scheduler
  const shimmerPitches = [440, 523.25, 659.25, 783.99, 880, 987.77, 1318.51] as const;
  let nextShimmerTime = getAudioTime(ctx) + 0.08;

  const scheduleShimmer = (when: number): void => {
    const freq = shimmerPitches[Math.floor(Math.random() * shimmerPitches.length)] ?? 659.25;
    const pan = Math.random() * 1.4 - 0.7;
    const duration = 6.5;

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    setParamValue(fund.frequency, freq, when);

    const oct = ctx.createOscillator();
    oct.type = 'sine';
    setParamValue(oct.frequency, freq * 2, when);

    const octGain = ctx.createGain();
    octGain.gain.value = 0.3;

    const env = ctx.createGain();
    setParamValue(env.gain, 0.0001, when);
    rampParamLinear(env.gain, 0.075, when + 1.4);
    rampParamExponential(env.gain, 0.0001, when + duration);

    fund.connect(env);
    oct.connect(octGain);
    octGain.connect(env);

    connectWithOptionalPan(ctx, env, reverbBus, pan, () => {});
    connectWithOptionalPan(ctx, env, dryBus, pan * 0.5, () => {});

    fund.start(when);
    oct.start(when);
    fund.stop(when + duration + 0.05);
    oct.stop(when + duration + 0.05);
  };

  const tick = (): void => {
    const now = getAudioTime(ctx);
    const horizon = now + getSchedulerLookaheadSeconds();
    if (nextShimmerTime < now - OVERDUE_CATCHUP_THRESHOLD_SECONDS) {
      nextShimmerTime = now + 0.08;
    }
    let steps = 0;
    while (nextShimmerTime <= horizon && steps < MAX_SCHEDULE_STEPS_PER_TICK) {
      scheduleShimmer(nextShimmerTime);
      nextShimmerTime += 8 + Math.random() * 7;
      steps += 1;
    }
  };

  tick();
  layerCtx.scheduleInterval(tick, SCHEDULER_TICK_MS);
}

/**
 * 1D. `gen-singing-bowls` — Modal inharmonic bronze bowl partials + soft
 * mallet strike transient + long exponential decay.
 */
function startSingingBowls(
  ctx: AudioContext,
  destination: AudioNode,
  layerCtx: GenerativeLayerContext,
): void {
  const { dryBus, reverbBus } = buildOutputBus(ctx, destination, layerCtx, 0.55, 0.55);

  const bowlFundamentals = [174.61, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0] as const;
  const partialRatios = [
    { ratio: 1.0, amp: 0.16, decayScale: 1.0 },
    { ratio: 1.004, amp: 0.12, decayScale: 0.96 }, // subtle acoustic beating shimmer
    { ratio: 2.76, amp: 0.075, decayScale: 0.65 },
    { ratio: 5.4, amp: 0.032, decayScale: 0.42 },
    { ratio: 8.93, amp: 0.014, decayScale: 0.25 },
  ] as const;

  const malletBuffer = getOrCreateShortNoiseBuffer(ctx);

  const scheduleBowlStrike = (when: number): void => {
    const fundamental =
      bowlFundamentals[Math.floor(Math.random() * bowlFundamentals.length)] ?? 220;
    const baseDecay = 9 + Math.random() * 5;
    const pan = Math.random() * 1.1 - 0.55;

    const bowlBus = ctx.createGain();
    bowlBus.gain.value = 1;
    connectWithOptionalPan(ctx, bowlBus, dryBus, pan, () => {});
    connectWithOptionalPan(ctx, bowlBus, reverbBus, -pan * 0.4, () => {});

    // Soft mallet strike transient
    if (malletBuffer) {
      const strikeSrc = ctx.createBufferSource();
      strikeSrc.buffer = malletBuffer;

      const strikeLp = ctx.createBiquadFilter();
      strikeLp.type = 'lowpass';
      strikeLp.frequency.value = 920;

      const strikeEnv = ctx.createGain();
      setParamValue(strikeEnv.gain, 0.0001, when);
      rampParamLinear(strikeEnv.gain, 0.14, when + 0.004);
      rampParamExponential(strikeEnv.gain, 0.0001, when + 0.045);

      strikeSrc.connect(strikeLp);
      strikeLp.connect(strikeEnv);
      strikeEnv.connect(bowlBus);
      strikeSrc.start(when);
      strikeSrc.stop(when + 0.06);
    }

    // Modal inharmonic bronze partials
    for (const partial of partialRatios) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      setParamValue(osc.frequency, fundamental * partial.ratio, when);

      const decay = baseDecay * partial.decayScale;
      const env = ctx.createGain();
      setParamValue(env.gain, 0.0001, when);
      rampParamLinear(env.gain, partial.amp, when + 0.035);
      rampParamExponential(env.gain, 0.0001, when + decay);

      osc.connect(env);
      env.connect(bowlBus);
      osc.start(when);
      osc.stop(when + decay + 0.05);
    }
  };

  let nextBowlTime = getAudioTime(ctx) + 0.06;

  const tick = (): void => {
    const now = getAudioTime(ctx);
    const horizon = now + getSchedulerLookaheadSeconds();
    if (nextBowlTime < now - OVERDUE_CATCHUP_THRESHOLD_SECONDS) {
      nextBowlTime = now + 0.06;
    }
    let steps = 0;
    while (nextBowlTime <= horizon && steps < MAX_SCHEDULE_STEPS_PER_TICK) {
      scheduleBowlStrike(nextBowlTime);
      nextBowlTime += 6.5 + Math.random() * 6.5;
      steps += 1;
    }
  };

  tick();
  layerCtx.scheduleInterval(tick, SCHEDULER_TICK_MS);
}

function startFallbackLayer(
  ctx: AudioContext,
  destination: AudioNode,
  id: GenerativeSoundscapeId,
  layerCtx: GenerativeLayerContext,
): void {
  switch (id) {
    case 'gen-eno-ambient':
      startEnoAmbient(ctx, destination, layerCtx);
      break;
    case 'gen-lofi-rhodes':
      startLofiRhodes(ctx, destination, layerCtx);
      break;
    case 'gen-deep-space':
      startDeepSpace(ctx, destination, layerCtx);
      break;
    case 'gen-singing-bowls':
      startSingingBowls(ctx, destination, layerCtx);
      break;
  }
}

function startGenerativeWorkletLayer(
  ctx: AudioContext,
  destination: AudioNode,
  id: GenerativeSoundscapeId,
  layerCtx: GenerativeLayerContext,
): boolean {
  try {
    const cfg = GENERATIVE_WORKLET_BUS_CONFIG[id];
    const { dryBus, reverbBus } = buildOutputBus(
      ctx,
      destination,
      layerCtx,
      cfg.reverbWet,
      cfg.dryLevel,
    );
    const workletNode = new AudioWorkletNode(ctx, GENERATIVE_WORKLET_PROCESSOR_NAME, {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { engineId: id },
    });
    workletNode.connect(dryBus);
    workletNode.connect(reverbBus);
    layerCtx.trackCleanup(() => {
      try {
        workletNode.port?.postMessage?.({ type: 'stop' });
      } catch {
        // Ignore closed/mocked MessagePort errors.
      }
      try {
        workletNode.disconnect();
      } catch {
        // Ignore already-disconnected worklet node errors.
      }
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Starts one of the 4 zero-MB procedural generative music layers on the given
 * AudioContext and destination node, registering an idempotent cleanup hook.
 *
 * Uses the real-time `AudioWorkletProcessor` (zero main-thread timers) when
 * ready, hot-swaps into it after preload completes when supported, and falls
 * back seamlessly to the lookahead Web Audio scheduler otherwise.
 */
export function startGenerativeLayer(
  ctx: AudioContext,
  destination: AudioNode,
  id: GenerativeSoundscapeId,
  onRegisterCleanup?: (fn: () => void) => void,
): GenerativeLayerHandle {
  let activeLayerCtx = new GenerativeLayerContext();
  let stopped = false;

  if (isGenerativeWorkletReady(ctx)) {
    if (!startGenerativeWorkletLayer(ctx, destination, id, activeLayerCtx)) {
      activeLayerCtx.dispose();
      activeLayerCtx = new GenerativeLayerContext();
      startFallbackLayer(ctx, destination, id, activeLayerCtx);
    }
  } else {
    startFallbackLayer(ctx, destination, id, activeLayerCtx);
    if (canUseGenerativeWorklet(ctx)) {
      void preloadGenerativeWorklet(ctx).then((ok) => {
        if (!ok || stopped) return;
        const workletLayerCtx = new GenerativeLayerContext();
        if (startGenerativeWorkletLayer(ctx, destination, id, workletLayerCtx)) {
          const previousCtx = activeLayerCtx;
          activeLayerCtx = workletLayerCtx;
          previousCtx.dispose();
        } else {
          workletLayerCtx.dispose();
        }
      });
    }
  }

  const handle: GenerativeLayerHandle = {
    id,
    stop: () => {
      if (stopped) return;
      stopped = true;
      activeLayerCtx.dispose();
    },
  };

  if (onRegisterCleanup) {
    onRegisterCleanup(() => handle.stop());
  }

  return handle;
}
