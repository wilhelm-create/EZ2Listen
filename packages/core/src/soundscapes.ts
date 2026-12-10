import { SOUNDSCAPE_CONFIGS } from './constants';
import {
  createSoftLimiter,
  getAudioTime,
  isGenerativeSoundscapeId,
  rampParamTarget,
  setParamValue,
  startGenerativeLayer,
} from './generative-audio';
import type { SoundscapeId, SoundscapeMixLayer, Station } from './types';

export const MAX_SOUNDSCAPE_MIX_LAYERS = 4;

export const VALID_SOUNDSCAPE_IDS: ReadonlySet<SoundscapeId> = new Set<SoundscapeId>(
  SOUNDSCAPE_CONFIGS.map((config) => config.id),
);

export function isSoundscapeId(value: string): value is SoundscapeId {
  return VALID_SOUNDSCAPE_IDS.has(value as SoundscapeId);
}

function clampMixGain(gain: number): number {
  if (!Number.isFinite(gain)) return 75;
  return Math.round(Math.min(100, Math.max(0, gain)));
}

function normalizeMixLayers(layers: readonly SoundscapeMixLayer[]): SoundscapeMixLayer[] {
  const seen = new Set<SoundscapeId>();
  const normalized: SoundscapeMixLayer[] = [];

  for (const layer of layers) {
    if (!layer || typeof layer.id !== 'string') continue;
    const candidateId = layer.id.trim().toLowerCase();
    if (!isSoundscapeId(candidateId) || seen.has(candidateId)) continue;
    seen.add(candidateId);
    normalized.push({
      id: candidateId,
      gain: clampMixGain(layer.gain),
    });
    if (normalized.length >= MAX_SOUNDSCAPE_MIX_LAYERS) {
      break;
    }
  }

  return normalized;
}

/**
 * Parses a soundscape mix query string such as
 * `brown-noise:75,soft-rain:45,warm-fireplace:30,vinyl-crackle:20` into at most 4 unique layers.
 */
export function parseSoundscapeMix(raw: string | null | undefined): SoundscapeMixLayer[] {
  if (!raw || typeof raw !== 'string') return [];
  const entries = raw.split(',');
  const parsed: SoundscapeMixLayer[] = [];

  for (const entry of entries) {
    const trimmed = entry
      .trim()
      .replace(/^(?:procedural:\/\/soundscape\/|soundscape:)/i, '');
    if (!trimmed) continue;

    const colonIndex = trimmed.indexOf(':');
    const rawId = (colonIndex === -1 ? trimmed : trimmed.slice(0, colonIndex))
      .trim()
      .toLowerCase();
    if (!isSoundscapeId(rawId)) continue;

    let gain = 75;
    if (colonIndex !== -1) {
      const rawGain = trimmed.slice(colonIndex + 1).trim();
      if (rawGain.length > 0) {
        const numeric = Number(rawGain);
        if (!Number.isFinite(numeric)) continue;
        gain = clampMixGain(numeric);
      }
    }

    parsed.push({ id: rawId, gain });
  }

  return normalizeMixLayers(parsed);
}

/**
 * Serializes up to 4 soundscape mix layers into a canonical `?mix=` query value.
 */
export function serializeSoundscapeMix(layers: readonly SoundscapeMixLayer[]): string {
  return normalizeMixLayers(layers)
    .map((layer) => `${layer.id}:${layer.gain}`)
    .join(',');
}

export type CuratedMixMood = 'travel' | 'cafe' | 'cozy' | 'focus' | 'sleep';

export interface CuratedMixRecipe {
  id: string;
  name: string;
  tagline: string;
  description: string;
  mood: CuratedMixMood;
  layers: readonly SoundscapeMixLayer[];
  recommendedStationId?: string;
  recommendedStationLabel?: string;
}

export const CURATED_MIX_RECIPES: readonly CuratedMixRecipe[] = [
  {
    id: 'night-train-to-vienna',
    name: 'Night Train to Vienna',
    tagline: 'Sleeper bogie cadence through misty rain',
    description:
      'Rhythmic sleeper-rail rumble and soft window rain — pure 0-MB transit calm or paired with Radio Swiss Classic.',
    mood: 'travel',
    layers: [
      { id: 'night-train', gain: 75 },
      { id: 'soft-rain', gain: 45 },
    ],
    recommendedStationId: 'swiss:classic',
    recommendedStationLabel: 'Radio Swiss Classic',
  },
  {
    id: 'rainy-paris-cafe',
    name: 'Rainy Paris Café',
    tagline: 'Warm bistro clinks under Left Bank drizzle',
    description:
      'Cozy Parisian terrace murmur and gentle rainfall — crafted to layer seamlessly under FIP Live eclectic grooves.',
    mood: 'cafe',
    layers: [
      { id: 'cozy-bistro', gain: 65 },
      { id: 'soft-rain', gain: 55 },
    ],
    recommendedStationId: 'fip:live',
    recommendedStationLabel: 'FIP — Live',
  },
  {
    id: 'winter-alpine-cabin',
    name: 'Winter Alpine Cabin',
    tagline: 'Crackling hearth & snowmelt mountain creek',
    description:
      'Warm timber-cabin fireplace and alpine stream breeze — effortless evening warmth with Radio Swiss Jazz.',
    mood: 'cozy',
    layers: [
      { id: 'warm-fireplace', gain: 70 },
      { id: 'mountain-creek', gain: 45 },
    ],
    recommendedStationId: 'swiss:jazz',
    recommendedStationLabel: 'Radio Swiss Jazz',
  },
  {
    id: 'tokyo-midnight-study',
    name: 'Tokyo Midnight Study',
    tagline: '40Hz gamma focus, neon rain & 0-MB Rhodes',
    description:
      'Algorithmic Lo-Fi Rhodes electric piano chords, 40Hz binaural focus carrier, and late-night rainfall — 100% offline.',
    mood: 'focus',
    layers: [
      { id: 'binaural-40hz', gain: 55 },
      { id: 'soft-rain', gain: 40 },
      { id: 'gen-lofi-rhodes', gain: 70 },
    ],
  },
  {
    id: 'red-eye-flight-shield',
    name: 'Red-Eye Flight Shield',
    tagline: 'Pressurized cabin cocoon for 35,000 ft rest',
    description:
      'Smooth aircraft fuselage hum reinforced with deep brown noise to mask cabin chatter and galley clatter.',
    mood: 'travel',
    layers: [
      { id: 'cabin-flight', gain: 85 },
      { id: 'brown-noise', gain: 40 },
    ],
  },
  {
    id: 'hostel-dorm-deep-sleep',
    name: 'Hostel Dorm Deep Sleep',
    tagline: 'Triple-layer bunkroom acoustic blackout',
    description:
      'Heavy brown sub-masking, balanced pink hotel shelf, and 4Hz theta sleep entrainment for shared dorms.',
    mood: 'sleep',
    layers: [
      { id: 'brown-noise', gain: 80 },
      { id: 'pink-noise', gain: 45 },
      { id: 'binaural-4hz-sleep', gain: 35 },
    ],
  },
  {
    id: 'vinyl-morning-coffee',
    name: 'Vinyl Morning Coffee',
    tagline: 'Analog turntable dust & espresso murmur',
    description:
      'Warm vinyl surface crackle and morning café clinks — sublime layered over Radio Paradise Mellow FLAC.',
    mood: 'cafe',
    layers: [
      { id: 'vinyl-crackle', gain: 60 },
      { id: 'cozy-bistro', gain: 45 },
    ],
    recommendedStationId: 'radioparadise:mellow',
    recommendedStationLabel: 'Radio Paradise — Mellow Mix',
  },
] as const;

const SAFE_MIX_STATION_ID_REGEX = /^[A-Za-z0-9:._-]{1,120}$/;
const FORBIDDEN_STATION_SCHEME_REGEX = /^(?:javascript|data|vbscript|file|https?|ftp):/i;

function sanitizeMixStationId(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'soundscape:mix') return null;
  if (!SAFE_MIX_STATION_ID_REGEX.test(trimmed)) return null;
  if (FORBIDDEN_STATION_SCHEME_REGEX.test(trimmed)) return null;
  return trimmed;
}

export interface MixRecipeParamInput {
  mix?: string | null;
  station?: string | null;
  overlay?: string | null;
}

export interface ParsedMixRecipeParams {
  mode: 'mix' | 'station-overlay' | 'station' | 'none';
  mixLayers: SoundscapeMixLayer[];
  stationId: string | null;
  overlayLayers: SoundscapeMixLayer[];
}

function extractRawMixParams(
  input: string | URL | URLSearchParams | MixRecipeParamInput | null | undefined,
): MixRecipeParamInput {
  if (!input) {
    return {};
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {};
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      try {
        const parsedUrl = new URL(trimmed);
        return {
          mix: parsedUrl.searchParams.get('mix'),
          station: parsedUrl.searchParams.get('station'),
          overlay: parsedUrl.searchParams.get('overlay'),
        };
      } catch {
        return {};
      }
    }
    const withoutHash = trimmed.split('#')[0] ?? '';
    const qIdx = withoutHash.indexOf('?');
    const querySlice = qIdx !== -1 ? withoutHash.slice(qIdx + 1) : withoutHash;
    const params = new URLSearchParams(querySlice);
    return {
      mix: params.get('mix'),
      station: params.get('station'),
      overlay: params.get('overlay'),
    };
  }
  if (typeof URL !== 'undefined' && input instanceof URL) {
    return {
      mix: input.searchParams.get('mix'),
      station: input.searchParams.get('station'),
      overlay: input.searchParams.get('overlay'),
    };
  }
  if (typeof URLSearchParams !== 'undefined' && input instanceof URLSearchParams) {
    return {
      mix: input.get('mix'),
      station: input.get('station'),
      overlay: input.get('overlay'),
    };
  }
  const obj = input as MixRecipeParamInput;
  return {
    mix: obj.mix,
    station: obj.station,
    overlay: obj.overlay,
  };
}

/**
 * Parses and strictly validates shareable mix query parameters supporting both
 * pure procedural mixes (`?mix=...`) and live radio + ambience overlays
 * (`?station=...&overlay=...`) against `VALID_SOUNDSCAPE_IDS` and `MAX_SOUNDSCAPE_MIX_LAYERS`.
 */
export function parseMixRecipeParams(
  input: string | URL | URLSearchParams | MixRecipeParamInput | null | undefined,
): ParsedMixRecipeParams {
  const raw = extractRawMixParams(input);
  const stationId = sanitizeMixStationId(raw.station);
  const overlayLayers = parseSoundscapeMix(raw.overlay);
  const mixLayers = parseSoundscapeMix(raw.mix);

  let mode: ParsedMixRecipeParams['mode'] = 'none';
  if (stationId && overlayLayers.length > 0) {
    mode = 'station-overlay';
  } else if (mixLayers.length > 0) {
    mode = 'mix';
  } else if (stationId) {
    mode = 'station';
  }

  return {
    mode,
    mixLayers,
    stationId,
    overlayLayers,
  };
}

export interface ShareableMixUrlOptions {
  baseUrl?: string;
  mixLayers?: readonly SoundscapeMixLayer[];
  stationId?: string | null;
  overlayLayers?: readonly SoundscapeMixLayer[];
  lobbySafe?: boolean;
  stay?: string | null;
}

/**
 * Builds a canonical shareable deep-link URL for either a pure 0-MB soundscape mix (`?mix=...`)
 * or a live radio station with procedural ambience overlay (`?station=...&overlay=...`).
 */
export function buildShareableMixUrl(options: ShareableMixUrlOptions): string {
  const rawBase = (options.baseUrl ?? 'https://ez2listen.com').trim() || 'https://ez2listen.com';
  const cleanBase = rawBase.replace(/[?#].*$/, '').replace(/\/+$/, '');
  const hasPath = /^https?:\/\/[^/]+\/.+/.test(cleanBase);

  const lobbySafe = options.lobbySafe === true;
  const rawStationId = sanitizeMixStationId(options.stationId);
  const effectiveStationId =
    rawStationId && (!lobbySafe || rawStationId.toLowerCase().startsWith('soundscape:'))
      ? rawStationId
      : null;

  const serializedOverlay = options.overlayLayers
    ? serializeSoundscapeMix(options.overlayLayers)
    : '';
  const serializedMix = options.mixLayers ? serializeSoundscapeMix(options.mixLayers) : '';

  const queryParts: string[] = [];
  if (effectiveStationId && serializedOverlay) {
    queryParts.push(`station=${effectiveStationId}`, `overlay=${serializedOverlay}`);
  } else if (serializedMix) {
    queryParts.push(`mix=${serializedMix}`);
  } else if (effectiveStationId) {
    queryParts.push(`station=${effectiveStationId}`);
  } else if (serializedOverlay) {
    queryParts.push(`mix=${serializedOverlay}`);
  }

  if (queryParts.length === 0) {
    if (!lobbySafe) {
      return cleanBase;
    }
    queryParts.push('preset=lobby-safe');
  } else if (lobbySafe) {
    queryParts.push('preset=lobby-safe');
  }

  if (options.stay && options.stay.trim().length > 0) {
    queryParts.push(`stay=${encodeURIComponent(options.stay.trim())}`);
  }

  const query = queryParts.join('&');
  return hasPath ? `${cleanBase}?${query}` : `${cleanBase}/?${query}`;
}

export function getSoundscapeStations(): Station[] {
  return SOUNDSCAPE_CONFIGS.map((config) => ({
    id: `soundscape:${config.id}`,
    providerId: 'soundscape',
    remoteId: config.id,
    slug: config.id,
    name: config.name,
    brandName: 'EZ2Listen Soundscapes',
    description: config.description,
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: [...config.tags],
    accentPrimary: config.accentPrimary,
    accentSecondary: config.accentSecondary,
    streams: [
      {
        url: `procedural://soundscape/${config.id}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Procedural Web Audio (0 MB)',
      },
    ],
  }));
}

interface StoppableAudioNode {
  stop: () => void;
}

export type NoiseBufferMode = 'white' | 'pink' | 'brown' | 'green' | 'violet' | 'crackle';

const noiseBufferPool = new WeakMap<AudioContext, Map<string, AudioBuffer>>();
const railCadenceBufferPool = new WeakMap<AudioContext, AudioBuffer>();
const clinkBufferPool = new WeakMap<AudioContext, AudioBuffer>();

function fillNoiseChannelRaw(
  raw: Float32Array,
  mode: NoiseBufferMode,
  sampleRate: number,
): void {
  const totalLength = raw.length;
  if (mode === 'white') {
    for (let i = 0; i < totalLength; i += 1) {
      raw[i] = Math.random() * 2 - 1;
    }
    return;
  }

  if (mode === 'brown') {
    let lastOut = 0;
    for (let i = 0; i < totalLength; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      raw[i] = Math.max(-1, Math.min(1, lastOut * 3.5));
    }
    return;
  }

  if (mode === 'violet') {
    let prevWhite = 0;
    for (let i = 0; i < totalLength; i += 1) {
      const white = Math.random() * 2 - 1;
      const diff = (white - prevWhite) * 0.5;
      prevWhite = white;
      raw[i] = Math.max(-1, Math.min(1, diff));
    }
    return;
  }

  if (mode === 'pink' || mode === 'green') {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    // For 'green' noise, apply an inline 2nd-order resonant bandpass around 500 Hz (Q = 0.85)
    const omega = (2 * Math.PI * 500) / Math.max(8000, sampleRate);
    const sinW = Math.sin(omega);
    const cosW = Math.cos(omega);
    const alpha = sinW / (2 * 0.85);
    const a0 = 1 + alpha;
    const cb0 = alpha / a0;
    const cb2 = -alpha / a0;
    const ca1 = (-2 * cosW) / a0;
    const ca2 = (1 - alpha) / a0;
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;

    for (let i = 0; i < totalLength; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;

      if (mode === 'pink') {
        raw[i] = Math.max(-1, Math.min(1, pink));
      } else {
        const bp = cb0 * pink + cb2 * x2 - ca1 * y1 - ca2 * y2;
        x2 = x1;
        x1 = pink;
        y2 = y1;
        y1 = bp;
        // Blend resonant 500 Hz nature mid-band with soft pink bed
        raw[i] = Math.max(-1, Math.min(1, bp * 1.45 + pink * 0.25));
      }
    }
    return;
  }

  // 'crackle'
  for (let i = 0; i < totalLength; i += 1) {
    const trigger = Math.random();
    if (trigger > 0.9994) {
      raw[i] = (Math.random() * 2 - 1) * 0.85;
    } else if (trigger > 0.9985) {
      raw[i] = (Math.random() * 2 - 1) * 0.25;
    } else {
      raw[i] = 0;
    }
  }
}

/**
 * Generates (and caches per AudioContext + mode + duration) a stereo noise
 * AudioBuffer with a 50ms equal-power loop-seam crossfade to eliminate clicks.
 */
export function createNoiseBuffer(
  ctx: AudioContext,
  durationSeconds: number,
  mode: NoiseBufferMode,
): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const cacheKey = `${mode}:${durationSeconds}:${sampleRate}`;

  let perCtx = noiseBufferPool.get(ctx);
  if (!perCtx) {
    perCtx = new Map<string, AudioBuffer>();
    noiseBufferPool.set(ctx, perCtx);
  }
  const cached = perCtx.get(cacheKey);
  if (cached) {
    return cached;
  }

  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const fadeSamples = length >= 16 ? Math.min(Math.floor(sampleRate * 0.05), Math.floor(length / 4)) : 0;
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    const raw = new Float32Array(length + fadeSamples);
    fillNoiseChannelRaw(raw, mode, sampleRate);

    if (fadeSamples > 0) {
      for (let i = 0; i < fadeSamples; i += 1) {
        const theta = (i / fadeSamples) * Math.PI * 0.5;
        const fadeIn = Math.sin(theta);
        const fadeOut = Math.cos(theta);
        const blended = (raw[i] ?? 0) * fadeIn + (raw[length + i] ?? 0) * fadeOut;
        data[i] = Math.max(-1, Math.min(1, blended));
      }
      for (let i = fadeSamples; i < length; i += 1) {
        data[i] = raw[i] ?? 0;
      }
    } else {
      for (let i = 0; i < length; i += 1) {
        data[i] = raw[i] ?? 0;
      }
    }
  }

  perCtx.set(cacheKey, buffer);
  return buffer;
}

function getOrCreateRailCadenceBuffer(ctx: AudioContext): AudioBuffer {
  const cached = railCadenceBufferPool.get(ctx);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate || 44100;
  const durationSeconds = 4.7;
  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  // 4 dual-beat rail-joint hits ("da-dum ... da-dum") across 4.7s (~0.85 Hz)
  const hitTimesSeconds = [0.2, 0.39, 1.38, 1.57, 2.55, 2.75, 3.72, 3.91];
  const hitDurationSamples = Math.max(1, Math.floor(sampleRate * 0.055));

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let h = 0; h < hitTimesSeconds.length; h += 1) {
      const startSample = Math.floor((hitTimesSeconds[h] ?? 0) * sampleRate);
      const accent = h % 2 === 0 ? 0.85 : 0.62;
      for (let j = 0; j < hitDurationSamples && startSample + j < length; j += 1) {
        const env = Math.exp((-6.5 * j) / hitDurationSamples);
        const sample = (Math.random() * 2 - 1) * env * accent;
        data[startSample + j] = Math.max(-1, Math.min(1, (data[startSample + j] ?? 0) + sample));
      }
    }
  }

  railCadenceBufferPool.set(ctx, buffer);
  return buffer;
}

function getOrCreateCeramicClinkBuffer(ctx: AudioContext): AudioBuffer {
  const cached = clinkBufferPool.get(ctx);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate || 44100;
  const durationSeconds = 7;
  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  // Sparse ceramic/glass clink transients (inharmonic sine pairs ~3.2kHz + 5.1kHz, 45ms decay)
  const clinks = [
    { time: 1.4, f1: 3180, f2: 5090, amp: 0.32, pan: -0.35 },
    { time: 4.1, f1: 3420, f2: 5340, amp: 0.24, pan: 0.4 },
    { time: 5.8, f1: 2960, f2: 4780, amp: 0.18, pan: -0.1 },
  ];
  const clinkSamples = Math.max(1, Math.floor(sampleRate * 0.05));

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (const clink of clinks) {
      const chWeight = ch === 0 ? 1 - Math.max(0, clink.pan) * 0.5 : 1 - Math.max(0, -clink.pan) * 0.5;
      const start = Math.floor(clink.time * sampleRate);
      for (let j = 0; j < clinkSamples && start + j < length; j += 1) {
        const t = j / sampleRate;
        const env = Math.exp(-75 * t);
        const sig =
          (Math.sin(2 * Math.PI * clink.f1 * t) * 0.65 +
            Math.sin(2 * Math.PI * clink.f2 * t) * 0.35) *
          env *
          clink.amp *
          chWeight;
        data[start + j] = Math.max(-1, Math.min(1, (data[start + j] ?? 0) + sig));
      }
    }
  }

  clinkBufferPool.set(ctx, buffer);
  return buffer;
}

export class SoundscapeGenerator {
  private activeId: SoundscapeId | null = null;
  private activeLayers: SoundscapeMixLayer[] = [];
  private layerGains: Map<SoundscapeId, GainNode> = new Map();
  private layerHeadroom = 1;
  private running = false;
  private activeCtx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private stoppableSources: StoppableAudioNode[] = [];
  private cleanupCallbacks: Array<() => void> = [];

  public getActiveId(): SoundscapeId | null {
    return this.activeId;
  }

  public getActiveLayers(): SoundscapeMixLayer[] {
    return this.activeLayers.map((layer) => ({ ...layer }));
  }

  public isRunning(): boolean {
    return this.running;
  }

  public stop(): void {
    for (const cleanup of this.cleanupCallbacks) {
      try {
        cleanup();
      } catch {
        // Ignore cleanup errors on teardown.
      }
    }
    for (const source of this.stoppableSources) {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped nodes.
      }
    }
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore already-disconnected nodes.
      }
    }
    this.cleanupCallbacks = [];
    this.stoppableSources = [];
    this.activeNodes = [];
    this.layerGains.clear();
    this.activeLayers = [];
    this.layerHeadroom = 1;
    this.activeCtx = null;
    this.activeId = null;
    this.running = false;
  }

  public start(id: SoundscapeId, ctx: AudioContext, destination: AudioNode): void {
    this.startMix([{ id, gain: 100 }], ctx, destination);
  }

  public startMix(
    layers: readonly SoundscapeMixLayer[],
    ctx: AudioContext,
    destination: AudioNode,
  ): void {
    this.stop();

    const normalized = normalizeMixLayers(layers);
    if (normalized.length === 0) {
      return;
    }

    this.activeCtx = ctx;
    const now = getAudioTime(ctx);

    const masterGain = ctx.createGain();
    if (
      typeof masterGain.gain.setValueAtTime === 'function' &&
      typeof masterGain.gain.setTargetAtTime === 'function'
    ) {
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.setTargetAtTime(0.7, now, 0.05);
    } else {
      masterGain.gain.value = 0.7;
    }

    const limiter = createSoftLimiter(ctx);
    if (limiter) {
      masterGain.connect(limiter);
      limiter.connect(destination);
      this.activeNodes.push(masterGain, limiter);
    } else {
      masterGain.connect(destination);
      this.activeNodes.push(masterGain);
    }

    // Scale per-layer headroom gently so 2-4 concurrent layers remain warm without clipping.
    this.layerHeadroom = 1 / Math.sqrt(normalized.length);

    for (const layer of normalized) {
      const layerGain = ctx.createGain();
      const targetGain = (layer.gain / 100) * this.layerHeadroom;
      setParamValue(layerGain.gain, targetGain, now);
      layerGain.connect(masterGain);
      this.activeNodes.push(layerGain);
      this.layerGains.set(layer.id, layerGain);
      this.buildLayer(layer.id, ctx, layerGain);
    }

    this.activeLayers = normalized;
    this.activeId = normalized[0]?.id ?? null;
    this.running = true;
  }

  public setLayerGain(id: SoundscapeId, gain: number): void {
    const clamped = clampMixGain(gain);
    const layerGain = this.layerGains.get(id);
    if (layerGain) {
      const target = (clamped / 100) * this.layerHeadroom;
      if (this.activeCtx && typeof layerGain.gain.setTargetAtTime === 'function') {
        rampParamTarget(layerGain.gain, target, getAudioTime(this.activeCtx), 0.04);
      } else {
        layerGain.gain.value = target;
      }
    }
    const existing = this.activeLayers.find((layer) => layer.id === id);
    if (existing) {
      existing.gain = clamped;
    }
  }

  private buildLayer(id: SoundscapeId, ctx: AudioContext, output: AudioNode): void {
    if (isGenerativeSoundscapeId(id)) {
      startGenerativeLayer(ctx, output, id, (fn) => {
        this.cleanupCallbacks.push(fn);
      });
      return;
    }

    switch (id) {
      case 'brown-noise':
        this.buildBrownNoise(ctx, output);
        break;
      case 'soft-rain':
        this.buildSoftRain(ctx, output);
        break;
      case 'ocean-waves':
        this.buildOceanWaves(ctx, output);
        break;
      case 'warm-fireplace':
        this.buildWarmFireplace(ctx, output);
        break;
      case 'binaural-40hz':
        this.buildBinaural40Hz(ctx, output);
        break;
      case 'pink-noise':
        this.buildPinkNoise(ctx, output);
        break;
      case 'cabin-flight':
        this.buildCabinFlight(ctx, output);
        break;
      case 'mountain-creek':
        this.buildMountainCreek(ctx, output);
        break;
      case 'rain-on-tent':
        this.buildRainOnTent(ctx, output);
        break;
      case 'night-train':
        this.buildNightTrain(ctx, output);
        break;
      case 'distant-thunder':
        this.buildDistantThunder(ctx, output);
        break;
      case 'cozy-bistro':
        this.buildCozyBistro(ctx, output);
        break;
      case 'summer-crickets':
        this.buildSummerCrickets(ctx, output);
        break;
      case 'vinyl-crackle':
        this.buildVinylCrackle(ctx, output);
        break;
      case 'white-noise':
        this.buildWhiteNoise(ctx, output);
        break;
      case 'green-noise':
        this.buildGreenNoise(ctx, output);
        break;
      case 'binaural-4hz-sleep':
        this.buildBinaural4HzSleep(ctx, output);
        break;
    }
  }

  private buildBrownNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 4, 'brown');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;

    const gain = ctx.createGain();
    gain.gain.value = 0.85;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start();

    this.activeNodes.push(source, filter, gain);
    this.stoppableSources.push(source);
  }

  private buildSoftRain(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 320;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 4200;

    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.55;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;

    lfo.connect(lfoGain);
    lfoGain.connect(swellGain.gain);

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(swellGain);
    swellGain.connect(output);

    source.start();
    lfo.start();

    this.activeNodes.push(source, highpass, lowpass, swellGain, lfo, lfoGain);
    this.stoppableSources.push(source, lfo);
  }

  private buildOceanWaves(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 6, 'pink');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.5;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;

    const lfoFreqDepth = ctx.createGain();
    lfoFreqDepth.gain.value = 320;

    const lfoAmpDepth = ctx.createGain();
    lfoAmpDepth.gain.value = 0.25;

    lfo.connect(lfoFreqDepth);
    lfoFreqDepth.connect(filter.frequency);

    lfo.connect(lfoAmpDepth);
    lfoAmpDepth.connect(waveGain.gain);

    source.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(output);

    source.start();
    lfo.start();

    this.activeNodes.push(source, filter, waveGain, lfo, lfoFreqDepth, lfoAmpDepth);
    this.stoppableSources.push(source, lfo);
  }

  private buildWarmFireplace(ctx: AudioContext, output: AudioNode): void {
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = createNoiseBuffer(ctx, 4, 'brown');
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 140;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.75;

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(output);

    const crackleSource = ctx.createBufferSource();
    crackleSource.buffer = createNoiseBuffer(ctx, 6, 'crackle');
    crackleSource.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.value = 2400;
    crackleFilter.Q.value = 0.9;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.4;

    crackleSource.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(output);

    rumbleSource.start();
    crackleSource.start();

    this.activeNodes.push(
      rumbleSource,
      rumbleFilter,
      rumbleGain,
      crackleSource,
      crackleFilter,
      crackleGain,
    );
    this.stoppableSources.push(rumbleSource, crackleSource);
  }

  private buildBinaural40Hz(ctx: AudioContext, output: AudioNode): void {
    const leftOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.value = 200;

    const rightOsc = ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.value = 240;

    const toneGain = ctx.createGain();
    toneGain.gain.value = 0.22;

    if (typeof ctx.createChannelMerger === 'function') {
      const merger = ctx.createChannelMerger(2);
      leftOsc.connect(merger, 0, 0);
      rightOsc.connect(merger, 0, 1);
      merger.connect(toneGain);
      this.activeNodes.push(merger);
    } else {
      leftOsc.connect(toneGain);
      rightOsc.connect(toneGain);
    }

    toneGain.connect(output);

    const airSource = ctx.createBufferSource();
    airSource.buffer = createNoiseBuffer(ctx, 4, 'pink');
    airSource.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 600;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.25;

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(output);

    leftOsc.start();
    rightOsc.start();
    airSource.start();

    this.activeNodes.push(leftOsc, rightOsc, toneGain, airSource, airFilter, airGain);
    this.stoppableSources.push(leftOsc, rightOsc, airSource);
  }

  private buildPinkNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const warmLowpass = ctx.createBiquadFilter();
    warmLowpass.type = 'lowpass';
    warmLowpass.frequency.value = 1850;
    warmLowpass.Q.value = 0.7;

    const subShelf = ctx.createBiquadFilter();
    subShelf.type = 'lowpass';
    subShelf.frequency.value = 320;

    const mainGain = ctx.createGain();
    mainGain.gain.value = 0.68;

    const warmthGain = ctx.createGain();
    warmthGain.gain.value = 0.24;

    source.connect(warmLowpass);
    warmLowpass.connect(mainGain);
    mainGain.connect(output);

    source.connect(subShelf);
    subShelf.connect(warmthGain);
    warmthGain.connect(output);

    source.start();

    this.activeNodes.push(source, warmLowpass, subShelf, mainGain, warmthGain);
    this.stoppableSources.push(source);
  }

  private buildCabinFlight(ctx: AudioContext, output: AudioNode): void {
    const humSource = ctx.createBufferSource();
    humSource.buffer = createNoiseBuffer(ctx, 6, 'brown');
    humSource.loop = true;

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 190;
    humFilter.Q.value = 0.8;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.78;

    humSource.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(output);

    const airSource = ctx.createBufferSource();
    airSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    airSource.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 420;
    airFilter.Q.value = 0.65;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.22;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.05;

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.04;

    lfo.connect(lfoDepth);
    lfoDepth.connect(airGain.gain);

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(output);

    humSource.start();
    airSource.start();
    lfo.start();

    this.activeNodes.push(
      humSource,
      humFilter,
      humGain,
      airSource,
      airFilter,
      airGain,
      lfo,
      lfoDepth,
    );
    this.stoppableSources.push(humSource, airSource, lfo);
  }

  private buildMountainCreek(ctx: AudioContext, output: AudioNode): void {
    const waterSource = ctx.createBufferSource();
    waterSource.buffer = createNoiseBuffer(ctx, 6, 'pink');
    waterSource.loop = true;

    const waterBandpass = ctx.createBiquadFilter();
    waterBandpass.type = 'bandpass';
    waterBandpass.frequency.value = 1100;
    waterBandpass.Q.value = 1.2;

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.48;

    const waterLfo = ctx.createOscillator();
    waterLfo.type = 'sine';
    waterLfo.frequency.value = 0.22;

    const waterFreqDepth = ctx.createGain();
    waterFreqDepth.gain.value = 280;

    const waterAmpDepth = ctx.createGain();
    waterAmpDepth.gain.value = 0.1;

    waterLfo.connect(waterFreqDepth);
    waterFreqDepth.connect(waterBandpass.frequency);
    waterLfo.connect(waterAmpDepth);
    waterAmpDepth.connect(waterGain.gain);

    waterSource.connect(waterBandpass);
    waterBandpass.connect(waterGain);
    waterGain.connect(output);

    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = createNoiseBuffer(ctx, 6, 'pink');
    breezeSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.value = 620;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.28;

    const breezeLfo = ctx.createOscillator();
    breezeLfo.type = 'sine';
    breezeLfo.frequency.value = 0.07;

    const breezeFreqDepth = ctx.createGain();
    breezeFreqDepth.gain.value = 180;

    breezeLfo.connect(breezeFreqDepth);
    breezeFreqDepth.connect(breezeFilter.frequency);

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(output);

    waterSource.start();
    waterLfo.start();
    breezeSource.start();
    breezeLfo.start();

    this.activeNodes.push(
      waterSource,
      waterBandpass,
      waterGain,
      waterLfo,
      waterFreqDepth,
      waterAmpDepth,
      breezeSource,
      breezeFilter,
      breezeGain,
      breezeLfo,
      breezeFreqDepth,
    );
    this.stoppableSources.push(waterSource, waterLfo, breezeSource, breezeLfo);
  }

  private buildRainOnTent(ctx: AudioContext, output: AudioNode): void {
    // Warm resonant canvas rain bed
    const bedSource = ctx.createBufferSource();
    bedSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    bedSource.loop = true;

    const cavityBp = ctx.createBiquadFilter();
    cavityBp.type = 'bandpass';
    cavityBp.frequency.value = 880;
    cavityBp.Q.value = 0.85;

    const roofLp = ctx.createBiquadFilter();
    roofLp.type = 'lowpass';
    roofLp.frequency.value = 3200;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.56;

    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = 0.09;

    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.09;

    swellLfo.connect(swellDepth);
    swellDepth.connect(bedGain.gain);

    bedSource.connect(cavityBp);
    cavityBp.connect(roofLp);
    roofLp.connect(bedGain);
    bedGain.connect(output);

    // Tactile taut canvas / timber roof droplet taps
    const dropsSource = ctx.createBufferSource();
    dropsSource.buffer = createNoiseBuffer(ctx, 6, 'crackle');
    dropsSource.loop = true;

    const dropsBp = ctx.createBiquadFilter();
    dropsBp.type = 'bandpass';
    dropsBp.frequency.value = 1650;
    dropsBp.Q.value = 2.4;

    const dropsGain = ctx.createGain();
    dropsGain.gain.value = 0.34;

    dropsSource.connect(dropsBp);
    dropsBp.connect(dropsGain);
    dropsGain.connect(output);

    bedSource.start();
    swellLfo.start();
    dropsSource.start();

    this.activeNodes.push(
      bedSource,
      cavityBp,
      roofLp,
      bedGain,
      swellLfo,
      swellDepth,
      dropsSource,
      dropsBp,
      dropsGain,
    );
    this.stoppableSources.push(bedSource, swellLfo, dropsSource);
  }

  private buildNightTrain(ctx: AudioContext, output: AudioNode): void {
    // Low brown noise bogie rumble with carriage sway LFO
    const bogieSource = ctx.createBufferSource();
    bogieSource.buffer = createNoiseBuffer(ctx, 6, 'brown');
    bogieSource.loop = true;

    const bogieLp = ctx.createBiquadFilter();
    bogieLp.type = 'lowpass';
    bogieLp.frequency.value = 160;
    bogieLp.Q.value = 0.8;

    const bogieGain = ctx.createGain();
    bogieGain.gain.value = 0.72;

    const swayLfo = ctx.createOscillator();
    swayLfo.type = 'sine';
    swayLfo.frequency.value = 0.18;

    const swayDepth = ctx.createGain();
    swayDepth.gain.value = 0.08;

    swayLfo.connect(swayDepth);
    swayDepth.connect(bogieGain.gain);

    bogieSource.connect(bogieLp);
    bogieLp.connect(bogieGain);
    bogieGain.connect(output);

    // Rhythmic dual-beat rail-joint cadence ("da-dum ... da-dum")
    const railSource = ctx.createBufferSource();
    railSource.buffer = getOrCreateRailCadenceBuffer(ctx);
    railSource.loop = true;

    const railBodyBp = ctx.createBiquadFilter();
    railBodyBp.type = 'bandpass';
    railBodyBp.frequency.value = 450;
    railBodyBp.Q.value = 1.4;

    const railClickBp = ctx.createBiquadFilter();
    railClickBp.type = 'bandpass';
    railClickBp.frequency.value = 1100;
    railClickBp.Q.value = 2.0;

    const railBodyGain = ctx.createGain();
    railBodyGain.gain.value = 0.32;

    const railClickGain = ctx.createGain();
    railClickGain.gain.value = 0.16;

    railSource.connect(railBodyBp);
    railBodyBp.connect(railBodyGain);
    railBodyGain.connect(output);

    railSource.connect(railClickBp);
    railClickBp.connect(railClickGain);
    railClickGain.connect(output);

    bogieSource.start();
    swayLfo.start();
    railSource.start();

    this.activeNodes.push(
      bogieSource,
      bogieLp,
      bogieGain,
      swayLfo,
      swayDepth,
      railSource,
      railBodyBp,
      railClickBp,
      railBodyGain,
      railClickGain,
    );
    this.stoppableSources.push(bogieSource, swayLfo, railSource);
  }

  private buildDistantThunder(ctx: AudioContext, output: AudioNode): void {
    // Steady evening rain bed
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    rainSource.loop = true;

    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 280;

    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 3400;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.44;

    rainSource.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(output);
    rainSource.start();

    // Thunder bus with optional multi-tap rolling valley echoes
    const thunderBus = ctx.createGain();
    thunderBus.gain.value = 0.9;
    thunderBus.connect(output);

    this.activeNodes.push(rainSource, rainHp, rainLp, rainGain, thunderBus);
    this.stoppableSources.push(rainSource);

    if (typeof ctx.createDelay === 'function') {
      const tap1 = ctx.createDelay(1.0);
      setParamValue(tap1.delayTime, 0.34);
      const tap1Gain = ctx.createGain();
      tap1Gain.gain.value = 0.42;

      const tap2 = ctx.createDelay(1.5);
      setParamValue(tap2.delayTime, 0.78);
      const tap2Gain = ctx.createGain();
      tap2Gain.gain.value = 0.24;

      thunderBus.connect(tap1);
      tap1.connect(tap1Gain);
      tap1Gain.connect(output);

      thunderBus.connect(tap2);
      tap2.connect(tap2Gain);
      tap2Gain.connect(output);

      this.activeNodes.push(tap1, tap1Gain, tap2, tap2Gain);
    }

    const brownBuffer = createNoiseBuffer(ctx, 5, 'brown');
    let nextThunderAt = getAudioTime(ctx) + 4 + Math.random() * 6;
    let active = true;

    const triggerRumble = (when: number): void => {
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = brownBuffer;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      setParamValue(lp.frequency, 185, when);
      if (typeof lp.frequency.exponentialRampToValueAtTime === 'function') {
        lp.frequency.exponentialRampToValueAtTime(52, when + 3.6);
      } else {
        lp.frequency.value = 95;
      }

      const env = ctx.createGain();
      setParamValue(env.gain, 0.0001, when);
      if (typeof env.gain.linearRampToValueAtTime === 'function') {
        env.gain.linearRampToValueAtTime(0.55, when + 0.28);
      } else {
        env.gain.value = 0.55;
      }
      if (typeof env.gain.exponentialRampToValueAtTime === 'function') {
        env.gain.exponentialRampToValueAtTime(0.0001, when + 4.4);
      }

      rumbleSrc.connect(lp);
      lp.connect(env);
      env.connect(thunderBus);
      rumbleSrc.start(when);
      rumbleSrc.stop(when + 4.6);
    };

    const timer = globalThis.setInterval(() => {
      if (!active) return;
      const now = getAudioTime(ctx);
      if (now >= nextThunderAt) {
        triggerRumble(now + 0.05);
        nextThunderAt = now + 18 + Math.random() * 24;
      }
    }, 1000);

    this.cleanupCallbacks.push(() => {
      active = false;
      globalThis.clearInterval(timer);
    });
  }

  private buildCozyBistro(ctx: AudioContext, output: AudioNode): void {
    // 3 parallel formant-filtered pink noise bands with independent slow LFOs
    const murmurSource = ctx.createBufferSource();
    murmurSource.buffer = createNoiseBuffer(ctx, 6, 'pink');
    murmurSource.loop = true;

    const formants = [
      { freq: 280, q: 2.5, gain: 0.34, lfoRate: 0.13, depth: 0.09 },
      { freq: 700, q: 3.0, gain: 0.26, lfoRate: 0.19, depth: 0.08 },
      { freq: 1400, q: 3.5, gain: 0.16, lfoRate: 0.27, depth: 0.06 },
    ];

    for (const band of formants) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = band.freq;
      bp.Q.value = band.q;

      const bandGain = ctx.createGain();
      bandGain.gain.value = band.gain;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = band.lfoRate;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = band.depth;

      lfo.connect(lfoDepth);
      lfoDepth.connect(bandGain.gain);

      murmurSource.connect(bp);
      bp.connect(bandGain);
      bandGain.connect(output);

      lfo.start();
      this.activeNodes.push(bp, bandGain, lfo, lfoDepth);
      this.stoppableSources.push(lfo);
    }

    // Sparse ceramic/glass clinks
    const clinkSource = ctx.createBufferSource();
    clinkSource.buffer = getOrCreateCeramicClinkBuffer(ctx);
    clinkSource.loop = true;

    const clinkGain = ctx.createGain();
    clinkGain.gain.value = 0.22;

    clinkSource.connect(clinkGain);
    clinkGain.connect(output);

    murmurSource.start();
    clinkSource.start();

    this.activeNodes.push(murmurSource, clinkSource, clinkGain);
    this.stoppableSources.push(murmurSource, clinkSource);
  }

  private buildSummerCrickets(ctx: AudioContext, output: AudioNode): void {
    // Faint warm night-breeze floor
    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    breezeSource.loop = true;

    const breezeLp = ctx.createBiquadFilter();
    breezeLp.type = 'lowpass';
    breezeLp.frequency.value = 480;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.18;

    breezeSource.connect(breezeLp);
    breezeLp.connect(breezeGain);
    breezeGain.connect(output);
    breezeSource.start();

    this.activeNodes.push(breezeSource, breezeLp, breezeGain);
    this.stoppableSources.push(breezeSource);

    // 2 slightly detuned stereo cricket voices (carrier AM by pulse + chirp gate)
    const voices = [
      { carrierHz: 4320, pulseHz: 21.0, chirpHz: 0.85, pan: -0.45 },
      { carrierHz: 4580, pulseHz: 18.5, chirpHz: 1.12, pan: 0.45 },
    ];

    for (const v of voices) {
      const carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.value = v.carrierHz;

      const pulseGain = ctx.createGain();
      pulseGain.gain.value = 0.5;

      const pulseLfo = ctx.createOscillator();
      pulseLfo.type = 'sine';
      pulseLfo.frequency.value = v.pulseHz;

      const pulseDepth = ctx.createGain();
      pulseDepth.gain.value = 0.5;

      pulseLfo.connect(pulseDepth);
      pulseDepth.connect(pulseGain.gain);

      const chirpGain = ctx.createGain();
      chirpGain.gain.value = 0.032;

      const chirpLfo = ctx.createOscillator();
      chirpLfo.type = 'sine';
      chirpLfo.frequency.value = v.chirpHz;

      const chirpDepth = ctx.createGain();
      chirpDepth.gain.value = 0.03;

      chirpLfo.connect(chirpDepth);
      chirpDepth.connect(chirpGain.gain);

      carrier.connect(pulseGain);
      pulseGain.connect(chirpGain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        setParamValue(panner.pan, v.pan);
        chirpGain.connect(panner);
        panner.connect(output);
        this.activeNodes.push(panner);
      } else {
        chirpGain.connect(output);
      }

      carrier.start();
      pulseLfo.start();
      chirpLfo.start();

      this.activeNodes.push(
        carrier,
        pulseGain,
        pulseLfo,
        pulseDepth,
        chirpGain,
        chirpLfo,
        chirpDepth,
      );
      this.stoppableSources.push(carrier, pulseLfo, chirpLfo);
    }
  }

  private buildVinylCrackle(ctx: AudioContext, output: AudioNode): void {
    // Subtle analog tape/surface hiss
    const hissSource = ctx.createBufferSource();
    hissSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    hissSource.loop = true;

    const hissHp = ctx.createBiquadFilter();
    hissHp.type = 'highpass';
    hissHp.frequency.value = 3500;

    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.07;

    hissSource.connect(hissHp);
    hissHp.connect(hissGain);
    hissGain.connect(output);

    // Dual-density surface dust & micro-pops
    const crackleSource = ctx.createBufferSource();
    crackleSource.buffer = createNoiseBuffer(ctx, 6, 'crackle');
    crackleSource.loop = true;

    const crackleHp = ctx.createBiquadFilter();
    crackleHp.type = 'highpass';
    crackleHp.frequency.value = 1800;

    const cracklePeak = ctx.createBiquadFilter();
    cracklePeak.type = 'peaking';
    cracklePeak.frequency.value = 5000;
    cracklePeak.Q.value = 1.4;
    setParamValue(cracklePeak.gain, 4);

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.32;

    crackleSource.connect(crackleHp);
    crackleHp.connect(cracklePeak);
    cracklePeak.connect(crackleGain);
    crackleGain.connect(output);

    hissSource.start();
    crackleSource.start();

    this.activeNodes.push(
      hissSource,
      hissHp,
      hissGain,
      crackleSource,
      crackleHp,
      cracklePeak,
      crackleGain,
    );
    this.stoppableSources.push(hissSource, crackleSource);
  }

  private buildWhiteNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'white');
    source.loop = true;

    // Gentle roll-off above 10 kHz for comfortable full-spectrum masking
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 10000;
    lowpass.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.42;

    source.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(output);
    source.start();

    this.activeNodes.push(source, lowpass, gain);
    this.stoppableSources.push(source);
  }

  private buildGreenNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'green');
    source.loop = true;

    const shapingLp = ctx.createBiquadFilter();
    shapingLp.type = 'lowpass';
    shapingLp.frequency.value = 2800;
    shapingLp.Q.value = 0.6;

    const gain = ctx.createGain();
    gain.gain.value = 0.68;

    source.connect(shapingLp);
    shapingLp.connect(gain);
    gain.connect(output);
    source.start();

    this.activeNodes.push(source, shapingLp, gain);
    this.stoppableSources.push(source);
  }

  private buildBinaural4HzSleep(ctx: AudioContext, output: AudioNode): void {
    const leftOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.value = 140;

    const rightOsc = ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.value = 144;

    const toneGain = ctx.createGain();
    toneGain.gain.value = 0.18;

    if (typeof ctx.createChannelMerger === 'function') {
      const merger = ctx.createChannelMerger(2);
      leftOsc.connect(merger, 0, 0);
      rightOsc.connect(merger, 0, 1);
      merger.connect(toneGain);
      this.activeNodes.push(merger);
    } else {
      leftOsc.connect(toneGain);
      rightOsc.connect(toneGain);
    }

    toneGain.connect(output);

    // Warm brown air floor for restorative sleep
    const airSource = ctx.createBufferSource();
    airSource.buffer = createNoiseBuffer(ctx, 4, 'brown');
    airSource.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 260;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.38;

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(output);

    leftOsc.start();
    rightOsc.start();
    airSource.start();

    this.activeNodes.push(leftOsc, rightOsc, toneGain, airSource, airFilter, airGain);
    this.stoppableSources.push(leftOsc, rightOsc, airSource);
  }
}
