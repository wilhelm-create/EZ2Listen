import Hls from 'hls.js';
import {
  ANALOG_TUNER_DEFAULT_DURATION_MS,
  BUILTIN_EQ_PRESETS,
  CROSSFEED_LPF_HZ,
  EQ_BAND_FREQUENCIES,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  SoundscapeGenerator,
  VALID_SOUNDSCAPE_IDS,
  buildWarmthTransferCurve,
  clampCrossfadeMs,
  clampStationGainDb,
  computeAnalogTunerSweepSpec,
  computeCrossfeedPresetParams,
  computeSunriseFadeGain,
  computeWarmthDspParams,
  gainDbToLinearMultiplier,
  getSoundscapeStations,
  interpolateCrossfadeStep,
  isCrossfeedPreset,
  isGenerativeSoundscapeId,
  isWarmthMode,
  parseSoundscapeMix,
  preloadGenerativeWorklet,
  serializeSoundscapeMix,
  type CrossfeedPreset,
  type EqBandGain,
  type SoundscapeId,
  type SoundscapeMixLayer,
  type Station,
  type StreamEndpoint,
  type StreamTelemetry,
  type WarmthMode,
} from '@ez2listen/core';

export {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  VALID_SOUNDSCAPE_IDS,
  parseSoundscapeMix,
  serializeSoundscapeMix,
  type SoundscapeMixLayer,
};

export interface WebAudioEngineState {
  status: StreamTelemetry['status'];
  isPlaying: boolean;
  isBuffering: boolean;
  autoplayBlocked?: boolean;
  dspActive: boolean;
  adShieldActive: boolean;
  adShieldReason?: string;
  activeStationId: string | null;
  activeStreamUrl: string | null;
  volume: number;
  muted: boolean;
  stationGainDb: number;
  crossfadeMs: number;
  crossfeedPreset: CrossfeedPreset;
  warmthMode: WarmthMode;
  isPreviewPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
  errorMessage?: string;
}

export type WebAudioEngineListener = (state: WebAudioEngineState) => void;

interface WindowWithWebkitAudio extends Window {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

export interface MediaSessionMetadataInput {
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
}

export interface MediaSessionNavigationHandlers {
  onPreviousTrack?: () => void;
  onNextTrack?: () => void;
}

const AD_BRIDGE_FADE_MS = 1200;
const DEFAULT_CROSSFADE_MS = 1000;
const MIN_STATION_GAIN_DB = -12;
const MAX_STATION_GAIN_DB = 6;
const DEFAULT_SLEEP_FADE_MS = 10_000;
const FADE_TICK_MS = 40;
const ANALYSER_FFT_SIZE = 1024;
const DEFAULT_BIN_COUNT = ANALYSER_FFT_SIZE / 2;
const STALL_WATCHDOG_MS = 8_000;
const RECONNECT_BACKOFF_MS = [500, 1500, 3000, 5000, 8000] as const;
export const PROCEDURAL_KEEPALIVE_DURATION_SEC = 10;
export const PROCEDURAL_KEEPALIVE_SAMPLE_RATE = 48000;

/**
 * Generates an inaudible (-90.3 dBFS, +-1 LSB 1 Hz sine), zero-DC-offset 16-bit
 * mono PCM WAV loop of at least 5 seconds so mobile OS media frameworks
 * (Android Chrome MediaSession / Audio Focus, iOS Safari AVAudioSession) keep
 * Web Audio procedural playback alive when the screen locks or tab backgrounds.
 */
export function buildProceduralKeepaliveWavBuffer(
  durationSec = PROCEDURAL_KEEPALIVE_DURATION_SEC,
  sampleRate = PROCEDURAL_KEEPALIVE_SAMPLE_RATE,
): ArrayBuffer {
  const safeDurationSec =
    Number.isFinite(durationSec) && durationSec > 0
      ? durationSec
      : PROCEDURAL_KEEPALIVE_DURATION_SEC;
  const safeSampleRate =
    Number.isFinite(sampleRate) && sampleRate >= 8000
      ? Math.round(sampleRate)
      : PROCEDURAL_KEEPALIVE_SAMPLE_RATE;

  const numSamples = Math.max(1, Math.round(safeSampleRate * safeDurationSec));
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  view.setUint8(0, 0x52); // R
  view.setUint8(1, 0x49); // I
  view.setUint8(2, 0x46); // F
  view.setUint8(3, 0x46); // F
  view.setUint32(4, 36 + dataSize, true);
  view.setUint8(8, 0x57); // W
  view.setUint8(9, 0x41); // A
  view.setUint8(10, 0x56); // V
  view.setUint8(11, 0x45); // E

  // fmt sub-chunk
  view.setUint8(12, 0x66); // f
  view.setUint8(13, 0x6d); // m
  view.setUint8(14, 0x74); // t
  view.setUint8(15, 0x20); // ' '
  view.setUint32(16, 16, true); // PCM header size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // 1 channel (mono)
  view.setUint32(24, safeSampleRate, true);
  view.setUint32(28, safeSampleRate * 2, true); // byteRate
  view.setUint16(32, 2, true); // blockAlign
  view.setUint16(34, 16, true); // bitsPerSample

  // data sub-chunk
  view.setUint8(36, 0x64); // d
  view.setUint8(37, 0x61); // a
  view.setUint8(38, 0x74); // t
  view.setUint8(39, 0x61); // a
  view.setUint32(40, dataSize, true);

  const halfPeriod = safeSampleRate / 2;
  for (let i = 0; i < numSamples; i += 1) {
    const pos = i % safeSampleRate;
    const sample =
      pos === 0 || pos === halfPeriod
        ? 0
        : pos < halfPeriod
          ? Math.round(Math.sin((2 * Math.PI * pos) / safeSampleRate))
          : -Math.round(Math.sin((2 * Math.PI * (safeSampleRate - pos)) / safeSampleRate));
    view.setInt16(44 + i * 2, sample, true);
  }

  return buffer;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function dbToLinear(db: number): number {
  return Math.pow(10, db / 20);
}

export function extractSoundscapeId(input: string | undefined): SoundscapeId | null {
  if (!input) return null;
  const trimmed = input.trim();
  let candidate = trimmed;
  if (trimmed.startsWith('procedural://soundscape/')) {
    candidate = trimmed.slice('procedural://soundscape/'.length);
  } else if (trimmed.startsWith('soundscape:')) {
    candidate = trimmed.slice('soundscape:'.length);
  }
  return VALID_SOUNDSCAPE_IDS.has(candidate as SoundscapeId)
    ? (candidate as SoundscapeId)
    : null;
}

export interface SoundscapeMixPreset {
  id: string;
  name: string;
  description: string;
  layers: readonly SoundscapeMixLayer[];
}

export const BUILTIN_SOUNDSCAPE_MIX_PRESETS: readonly SoundscapeMixPreset[] = [
  {
    id: 'hostel-dorm-shield',
    name: 'Hostel Dorm Shield',
    description: 'Deep brown noise + balanced pink noise mask for shared dorms',
    layers: [
      { id: 'brown-noise', gain: 80 },
      { id: 'pink-noise', gain: 45 },
    ],
  },
  {
    id: 'red-eye-flight-cabin',
    name: 'Red-Eye Flight Cabin',
    description: 'Pressurized cabin drone + warm low-end brown rumble',
    layers: [
      { id: 'cabin-flight', gain: 85 },
      { id: 'brown-noise', gain: 40 },
    ],
  },
  {
    id: 'rainy-cabin-fireplace',
    name: 'Rainy Cabin Fireplace',
    description: 'Soft forest rain layered with crackling hearth & alpine creek',
    layers: [
      { id: 'soft-rain', gain: 75 },
      { id: 'warm-fireplace', gain: 55 },
      { id: 'mountain-creek', gain: 25 },
    ],
  },
  {
    id: '40hz-deep-coding',
    name: '40Hz Deep Coding',
    description: 'Gamma 40Hz focus waves softened by silky pink noise',
    layers: [
      { id: 'binaural-40hz', gain: 65 },
      { id: 'pink-noise', gain: 35 },
    ],
  },
] as const;

export function buildSoundscapeMixStation(
  layers: readonly SoundscapeMixLayer[],
  mixName?: string | null,
): Station {
  const serialized = serializeSoundscapeMix(layers);
  const label = mixName?.trim() || 'Custom Soundscape Mix';
  return {
    id: 'soundscape:mix',
    providerId: 'soundscape',
    remoteId: serialized || 'mix',
    slug: 'mix',
    name: label,
    brandName: 'EZ2Listen Soundscape Mixer',
    description: serialized
      ? `Layered offline Web Audio mix (${serialized})`
      : '100% offline procedural Web Audio mix (0 MB)',
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: ['mix', 'procedural', 'lobby-safe', ...layers.map((l) => l.id)],
    accentPrimary: '#6366F1',
    accentSecondary: '#3B82F6',
    streams: [
      {
        url: `procedural://mix/${serialized}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Multi-Layer Procedural Web Audio (0 MB)',
      },
    ],
  };
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithWebkitAudio;
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class WebAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private corsAudioEl: HTMLAudioElement | null = null;
  private corsMediaSourceNode: MediaElementAudioSourceNode | null = null;
  private corsStreamGain: GainNode | null = null;
  private activeHtml5UsesCors = false;
  private activePlayEndpoint: StreamEndpoint | null = null;
  private nonCorsStreamOrigins: Set<string> = new Set();
  private playRequestSeq = 0;
  private userPaused = false;
  private reconnectAttempt = 0;
  private currentStreamIndex = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private stallWatchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private hlsNetworkRetries = 0;
  private hlsMediaRetries = 0;
  private currentPlayEstablished = false;
  private lifecycleListenersAttached = false;
  private visibilityChangeHandler: (() => void) | null = null;
  private onlineHandler: (() => void) | null = null;
  private audioCtxStateChangeHandler: (() => void) | null = null;

  private offlineAudioEl: HTMLAudioElement | null = null;
  private offlineObjectUrl: string | null = null;
  private offlineMediaSourceNode: MediaElementAudioSourceNode | null = null;
  private offlineEndedCallback: (() => void) | null = null;
  private previewAudioEl: HTMLAudioElement | null = null;
  private hls: Hls | null = null;

  private audioCtx: AudioContext | null = null;
  private preampGain: GainNode | null = null;
  private dspOutputGain: GainNode | null = null;
  private analyserTapGain: GainNode | null = null;
  private analyserTapConnected = false;
  private dspWiredState: {
    eqActive: boolean;
    crossfeedActive: boolean;
    warmthActive: boolean;
  } | null = null;
  private eqHeadFilter: BiquadFilterNode | null = null;
  private eqTailFilter: BiquadFilterNode | null = null;
  private eqFilters: Map<EqBandGain['frequencyHz'], BiquadFilterNode> = new Map();
  private crossfeedSplitterNode: ChannelSplitterNode | null = null;
  private crossfeedMergerNode: ChannelMergerNode | null = null;
  private crossfeedDirectLeftGain: GainNode | null = null;
  private crossfeedDirectRightGain: GainNode | null = null;
  private crossfeedLeftGain: GainNode | null = null;
  private crossfeedRightGain: GainNode | null = null;
  private crossfeedLeftDelay: DelayNode | null = null;
  private crossfeedRightDelay: DelayNode | null = null;
  private crossfeedLeftLpf: BiquadFilterNode | null = null;
  private crossfeedRightLpf: BiquadFilterNode | null = null;
  private tubeWarmthNode: WaveShaperNode | null = null;
  private warmthLowShelfNode: BiquadFilterNode | null = null;
  private warmthHighShelfNode: BiquadFilterNode | null = null;
  private warmthTailNode: AudioNode | null = null;
  private analyser: AnalyserNode | null = null;
  private fftBuffer: Uint8Array<ArrayBuffer> | null = null;
  private masterGain: GainNode | null = null;

  private primarySoundscapeGain: GainNode | null = null;
  private primarySoundscape: SoundscapeGenerator | null = null;
  private mixGenerators: Array<{
    id: SoundscapeId;
    generator: SoundscapeGenerator;
    gainNode: GainNode;
  }> = [];
  private activeMixLayers: SoundscapeMixLayer[] = [];

  private bridgeSoundscapeGain: GainNode | null = null;
  private bridgeSoundscape: SoundscapeGenerator | null = null;

  private overlayGain: GainNode | null = null;
  private overlayGenerators: Array<{
    id: SoundscapeId;
    generator: SoundscapeGenerator;
    gainNode: GainNode;
  }> = [];
  private activeOverlayLayers: SoundscapeMixLayer[] = [];
  private overlayVolume = 0.35;

  private bridgeFadeTimer: ReturnType<typeof setInterval> | null = null;
  private bridgeCleanupTimer: ReturnType<typeof setTimeout> | null = null;
  private sleepFadeTimer: ReturnType<typeof setInterval> | null = null;
  private sunriseFadeTimer: ReturnType<typeof setInterval> | null = null;
  private isApplyingSunriseStep = false;
  private alarmFallbackSoundscapeId: SoundscapeId | null = null;
  private alarmFallbackHandler: ((fallbackStation: Station) => void) | null = null;
  private isTriggeringAlarmFallback = false;
  private crossfadeInTimer: ReturnType<typeof setInterval> | null = null;
  private crossfadeOutCleanupTimer: ReturnType<typeof setTimeout> | null = null;
  private fadingOutSoundscapes: Array<{
    generator: SoundscapeGenerator;
    gainNode: GainNode;
  }> = [];

  private activeStation: Station | null = null;
  private activeEndpoint: StreamEndpoint | null = null;
  private currentMode: 'idle' | 'procedural' | 'html5' | 'hls' | 'offline' = 'idle';

  private eqBands: EqBandGain[] = (BUILTIN_EQ_PRESETS[0]?.bands ?? []).map((b) => ({ ...b }));
  private preampDb = 0;
  private crossfeedPreset: CrossfeedPreset = 'off';
  private warmthMode: WarmthMode = 'off';

  private volume = 0.85;
  private muted = false;
  private stationGainDb = 0;
  private crossfadeMs = DEFAULT_CROSSFADE_MS;
  private crossfadeMultiplier = 1;
  private duckMultiplier = 1;
  private bridgeAudioMultiplier = 1;
  private sleepFadeMultiplier = 1;
  private sleepFadeCompletedPaused = false;
  private mainWasPlayingBeforePreview = false;
  private previewRequestSeq = 0;
  private mediaSessionNavHandlers: MediaSessionNavigationHandlers = {};
  private mediaSessionHandlersWired = false;
  private proceduralKeepaliveEl: HTMLAudioElement | null = null;
  private proceduralKeepaliveUrl: string | null = null;
  private keepaliveIntentionallyPaused = true;
  private lastMediaSessionMetadata: MediaSessionMetadataInput | null = null;

  private listeners: Set<WebAudioEngineListener> = new Set();

  private state: WebAudioEngineState = {
    status: 'idle',
    isPlaying: false,
    isBuffering: false,
    autoplayBlocked: false,
    dspActive: false,
    adShieldActive: false,
    activeStationId: null,
    activeStreamUrl: null,
    volume: 0.85,
    muted: false,
    stationGainDb: 0,
    crossfadeMs: DEFAULT_CROSSFADE_MS,
    crossfeedPreset: 'off',
    warmthMode: 'off',
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  };

  constructor() {
    this.ensureLifecycleListeners();
  }

  private clearRecoveryTimers(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.stallWatchdogTimer !== null) {
      clearTimeout(this.stallWatchdogTimer);
      this.stallWatchdogTimer = null;
    }
  }

  private isAudioContextSuspendedOrInterrupted(ctx: AudioContext): boolean {
    const ctxState = ctx.state as string;
    return ctxState === 'suspended' || ctxState === 'interrupted';
  }

  private ensurePlaybackAudioSession(): void {
    if (typeof navigator === 'undefined') return;
    try {
      const nav = navigator as Navigator & { audioSession?: { type?: string } };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore read-only or unsupported navigator.audioSession environments.
    }
  }

  private resumeAudioContextIfActive(): void {
    const hasStandaloneOverlay =
      this.currentMode === 'idle' &&
      (this.overlayGenerators.length > 0 || this.activeOverlayLayers.length > 0);
    if (!this.audioCtx || (!hasStandaloneOverlay && (this.userPaused || !this.state.isPlaying))) {
      return;
    }
    if (
      this.isAudioContextSuspendedOrInterrupted(this.audioCtx) &&
      typeof this.audioCtx.resume === 'function'
    ) {
      void this.audioCtx.resume().catch(() => {});
    }
  }

  private ensureLifecycleListeners(): void {
    if (this.lifecycleListenersAttached || typeof window === 'undefined') {
      return;
    }
    this.lifecycleListenersAttached = true;

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      this.visibilityChangeHandler = () => {
        const proceduralPlaying =
          (this.currentMode === 'procedural' && !this.userPaused && this.state.isPlaying) ||
          (this.currentMode === 'idle' &&
            (this.overlayGenerators.length > 0 || this.activeOverlayLayers.length > 0));
        if (document.visibilityState === 'visible') {
          this.syncAnalyserTapConnection();
          this.resumeAudioContextIfActive();
          if (proceduralPlaying && this.proceduralKeepaliveEl?.paused) {
            this.startProceduralKeepalive();
          }
        } else if (document.visibilityState === 'hidden') {
          this.syncAnalyserTapConnection();
          if (proceduralPlaying) {
            this.resumeAudioContextIfActive();
          }
        }
      };
      document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    }

    if (typeof window.addEventListener === 'function') {
      this.onlineHandler = () => {
        if (
          !this.userPaused &&
          this.activeStation &&
          this.currentMode !== 'offline' &&
          this.currentMode !== 'procedural' &&
          (this.state.status === 'error' || this.state.isBuffering)
        ) {
          this.clearRecoveryTimers();
          this.reconnectAttempt = 0;
          this.scheduleStreamRecovery('online', 0);
        }
      };
      window.addEventListener('online', this.onlineHandler);
    }
  }

  private armStallWatchdog(el: HTMLAudioElement): void {
    if (
      this.userPaused ||
      !this.activeStation ||
      this.currentMode === 'offline' ||
      this.currentMode === 'procedural' ||
      this.currentMode === 'idle' ||
      this.stallWatchdogTimer !== null
    ) {
      return;
    }
    const startTime = el.currentTime;
    this.stallWatchdogTimer = setTimeout(() => {
      this.stallWatchdogTimer = null;
      if (
        this.userPaused ||
        !this.activeStation ||
        this.currentMode === 'offline' ||
        this.currentMode === 'procedural' ||
        this.currentMode === 'idle'
      ) {
        return;
      }
      const activeEl = this.activeHtml5UsesCors ? this.corsAudioEl : this.audioEl;
      if (activeEl !== el) return;
      const isAdvancing =
        !el.paused && !this.state.isBuffering && el.readyState >= 3 && el.currentTime > startTime;
      if (!isAdvancing) {
        this.scheduleStreamRecovery('stall');
      }
    }, STALL_WATCHDOG_MS);
  }

  private scheduleStreamRecovery(reason: string, delayOverrideMs?: number): void {
    if (
      this.userPaused ||
      !this.activeStation ||
      this.currentMode === 'offline' ||
      this.currentMode === 'procedural' ||
      this.reconnectTimer !== null
    ) {
      return;
    }

    const streams = this.activeStation.streams;
    if (streams.length === 0) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        dspActive: false,
        errorMessage: 'Selected station has no playable stream endpoints.',
      });
      return;
    }

    const maxAttempts = Math.max(5, streams.length * 3);
    if (this.reconnectAttempt >= maxAttempts) {
      this.clearRecoveryTimers();
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        dspActive: false,
        errorMessage: `Stream connection lost (${reason}). Try another stream or station.`,
      });
      return;
    }

    if (this.reconnectAttempt >= 2 && streams.length > 1) {
      this.currentStreamIndex = (this.currentStreamIndex + 1) % streams.length;
    }

    const backoffDelay =
      RECONNECT_BACKOFF_MS[Math.min(this.reconnectAttempt, RECONNECT_BACKOFF_MS.length - 1)] ??
      8000;
    const delayMs = delayOverrideMs !== undefined ? Math.max(0, delayOverrideMs) : backoffDelay;

    this.reconnectAttempt += 1;
    this.updateState({
      status: 'buffering',
      isBuffering: true,
      errorMessage: undefined,
    });

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.executeStreamRecovery();
    }, delayMs);
  }

  private async executeStreamRecovery(): Promise<void> {
    if (
      this.userPaused ||
      !this.activeStation ||
      this.currentMode === 'offline' ||
      this.currentMode === 'procedural'
    ) {
      return;
    }

    const station = this.activeStation;
    const endpoint = station.streams[this.currentStreamIndex] ?? station.streams[0];
    if (!endpoint) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        dspActive: false,
        errorMessage: 'Selected station has no playable stream endpoints.',
      });
      return;
    }

    const reqSeq = ++this.playRequestSeq;
    this.activeEndpoint = endpoint;
    this.activePlayEndpoint = endpoint;
    this.currentPlayEstablished = false;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.stopHtml5Stream();

    this.updateState({
      status: 'buffering',
      isBuffering: true,
      activeStreamUrl: endpoint.url,
      errorMessage: undefined,
    });

    await this.startLiveStreamPlayback(endpoint, reqSeq);
  }

  public getState(): WebAudioEngineState {
    return { ...this.state };
  }

  public subscribe(listener: WebAudioEngineListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private getMediaSession(): MediaSession | null {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return null;
    }
    return navigator.mediaSession ?? null;
  }

  private safeSetMediaSessionAction(
    action: MediaSessionAction,
    handler: MediaSessionActionHandler | null,
  ): void {
    const ms = this.getMediaSession();
    if (!ms || typeof ms.setActionHandler !== 'function') return;
    try {
      ms.setActionHandler(action, handler);
    } catch {
      // Unsupported MediaSessionAction in this browser.
    }
  }

  private ensureMediaSessionHandlers(): void {
    if (this.mediaSessionHandlersWired) return;
    const ms = this.getMediaSession();
    if (!ms) return;
    this.mediaSessionHandlersWired = true;

    this.safeSetMediaSessionAction('play', () => {
      void this.resume();
    });
    this.safeSetMediaSessionAction('pause', () => {
      this.pause();
    });
    this.safeSetMediaSessionAction('stop', () => {
      this.stop();
    });
    this.safeSetMediaSessionAction('previoustrack', () => {
      this.mediaSessionNavHandlers.onPreviousTrack?.();
    });
    this.safeSetMediaSessionAction('nexttrack', () => {
      this.mediaSessionNavHandlers.onNextTrack?.();
    });
  }

  public setMediaSessionNavigationHandlers(handlers: MediaSessionNavigationHandlers): void {
    this.mediaSessionNavHandlers = handlers;
    this.mediaSessionHandlersWired = false;
    this.ensureMediaSessionHandlers();
  }

  public updateMediaSessionMetadata(meta: MediaSessionMetadataInput): void {
    this.lastMediaSessionMetadata = { ...meta };
    const ms = this.getMediaSession();
    if (!ms) return;
    this.ensureMediaSessionHandlers();

    const artwork: MediaImage[] = [];
    if (meta.artworkUrl && meta.artworkUrl.trim().length > 0) {
      artwork.push({
        src: meta.artworkUrl.trim(),
        sizes: '600x600',
        type: 'image/jpeg',
      });
    }
    artwork.push(
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    );

    if (typeof MediaMetadata !== 'undefined') {
      try {
        ms.metadata = new MediaMetadata({
          title: meta.title,
          artist: meta.artist,
          album: meta.album ?? 'EZ2Listen',
          artwork,
        });
      } catch {
        // Ignore environments where MediaMetadata construction is restricted.
      }
    }
  }

  private syncMediaSessionPlaybackState(playbackState: MediaSessionPlaybackState): void {
    const ms = this.getMediaSession();
    if (!ms) return;
    try {
      ms.playbackState = playbackState;
    } catch {
      // Ignore read-only or unsupported playbackState environments.
    }
  }

  private syncLiveMediaSessionPositionState(): void {
    const ms = this.getMediaSession();
    if (!ms || typeof ms.setPositionState !== 'function') return;
    try {
      ms.setPositionState({
        duration: Infinity,
        playbackRate: 1,
        position: 0,
      });
    } catch {
      try {
        ms.setPositionState();
      } catch {
        // Ignore environments that reject MediaPositionState updates.
      }
    }
  }

  private reapplyMediaSessionForProcedural(): void {
    const ms = this.getMediaSession();
    if (!ms) return;
    this.ensureMediaSessionHandlers();
    if (this.lastMediaSessionMetadata) {
      this.updateMediaSessionMetadata(this.lastMediaSessionMetadata);
    }
    this.syncMediaSessionPlaybackState('playing');
    this.syncLiveMediaSessionPositionState();
  }

  private ensureProceduralKeepaliveUrl(): string | null {
    if (this.proceduralKeepaliveUrl) return this.proceduralKeepaliveUrl;
    if (
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return null;
    }
    try {
      const ctxRate = this.audioCtx?.sampleRate;
      const targetRate =
        typeof ctxRate === 'number' && Number.isFinite(ctxRate) && ctxRate >= 8000
          ? Math.round(ctxRate)
          : PROCEDURAL_KEEPALIVE_SAMPLE_RATE;
      const wavBlob = new Blob(
        [buildProceduralKeepaliveWavBuffer(PROCEDURAL_KEEPALIVE_DURATION_SEC, targetRate)],
        { type: 'audio/wav' },
      );
      this.proceduralKeepaliveUrl = URL.createObjectURL(wavBlob);
      return this.proceduralKeepaliveUrl;
    } catch {
      return null;
    }
  }

  private ensureProceduralKeepaliveElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.proceduralKeepaliveEl) return this.proceduralKeepaliveEl;

    const url = this.ensureProceduralKeepaliveUrl();
    if (!url) return null;

    const el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.volume = 1;
    el.muted = false;
    if (typeof el.setAttribute === 'function') {
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
    }
    el.src = url;

    if (typeof el.addEventListener === 'function') {
      el.addEventListener('playing', () => {
        if (this.keepaliveIntentionallyPaused) {
          try {
            el.pause();
          } catch {
            // Ignore pause errors in mocked environments.
          }
          return;
        }
        if (
          (this.currentMode === 'procedural' && !this.userPaused) ||
          (this.currentMode === 'idle' &&
            (this.overlayGenerators.length > 0 || this.activeOverlayLayers.length > 0))
        ) {
          this.resumeAudioContextIfActive();
          this.reapplyMediaSessionForProcedural();
        }
      });

      el.addEventListener('timeupdate', () => {
        if (this.audioCtx?.state === 'running') {
          return;
        }
        if (
          (this.currentMode === 'procedural' && !this.userPaused && this.state.isPlaying) ||
          (this.currentMode === 'idle' &&
            (this.overlayGenerators.length > 0 || this.activeOverlayLayers.length > 0))
        ) {
          this.resumeAudioContextIfActive();
        }
      });

      el.addEventListener('pause', () => {
        if (
          !this.keepaliveIntentionallyPaused &&
          !this.userPaused &&
          this.currentMode === 'procedural' &&
          this.state.isPlaying
        ) {
          this.pause();
        }
      });

      el.addEventListener('play', () => {
        if (
          this.keepaliveIntentionallyPaused &&
          this.userPaused &&
          this.currentMode === 'procedural' &&
          this.activeStation
        ) {
          void this.resume();
        }
      });
    }

    this.proceduralKeepaliveEl = el;
    return el;
  }

  private startProceduralKeepalive(): void {
    this.ensurePlaybackAudioSession();
    const el = this.ensureProceduralKeepaliveElement();
    if (!el) return;

    this.keepaliveIntentionallyPaused = false;
    el.loop = true;
    el.muted = false;
    el.volume = 1;

    try {
      const playResult = el.play();
      void Promise.resolve(playResult)
        .then(() => {
          if (this.keepaliveIntentionallyPaused) {
            try {
              el.pause();
            } catch {
              // Ignore pause errors in mocked environments.
            }
            return;
          }
          if (
            (this.currentMode === 'procedural' && !this.userPaused) ||
            (this.currentMode === 'idle' &&
              (this.overlayGenerators.length > 0 || this.activeOverlayLayers.length > 0))
          ) {
            this.reapplyMediaSessionForProcedural();
          }
        })
        .catch(() => {});
    } catch {
      // Ignore synchronous autoplay rejections in restricted environments.
    }
  }

  private pauseProceduralKeepalive(): void {
    this.keepaliveIntentionallyPaused = true;
    if (!this.proceduralKeepaliveEl) return;
    try {
      this.proceduralKeepaliveEl.pause();
    } catch {
      // Ignore pause errors in mocked environments.
    }
  }

  private destroyProceduralKeepalive(): void {
    this.pauseProceduralKeepalive();
    if (this.proceduralKeepaliveEl) {
      try {
        if (typeof this.proceduralKeepaliveEl.removeAttribute === 'function') {
          this.proceduralKeepaliveEl.removeAttribute('src');
        } else {
          this.proceduralKeepaliveEl.src = '';
        }
        if (typeof this.proceduralKeepaliveEl.load === 'function') {
          this.proceduralKeepaliveEl.load();
        }
      } catch {
        // Ignore teardown errors in mocked environments.
      }
      this.proceduralKeepaliveEl = null;
    }
    if (this.proceduralKeepaliveUrl) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(this.proceduralKeepaliveUrl);
        } catch {
          // Ignore URL revocation errors.
        }
      }
      this.proceduralKeepaliveUrl = null;
    }
  }

  private updateState(patch: Partial<WebAudioEngineState>): void {
    this.state = {
      ...this.state,
      ...patch,
    };
    if (this.state.isPlaying) {
      this.syncMediaSessionPlaybackState('playing');
    } else if (this.state.status === 'paused') {
      this.syncMediaSessionPlaybackState('paused');
    } else if (this.state.status === 'idle') {
      this.syncMediaSessionPlaybackState('none');
    }
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch {
        // Isolate subscriber errors so engine stays stable.
      }
    }
    if (
      patch.status === 'error' &&
      this.alarmFallbackSoundscapeId !== null &&
      !this.isTriggeringAlarmFallback
    ) {
      void this.activateAlarmFallbackNow();
    }
  }

  private getEffectiveBaseVolume(): number {
    if (this.muted) return 0;
    return clamp(this.volume * this.duckMultiplier * this.sleepFadeMultiplier, 0, 1);
  }

  private applyOutputVolumes(rampTimeSec = 0.04): void {
    const base = this.getEffectiveBaseVolume();
    const stationLinear = gainDbToLinearMultiplier(this.stationGainDb);
    const cfMult = this.crossfadeMultiplier;
    const safeRamp = clamp(rampTimeSec, 0.01, 0.5);

    if (this.audioEl) {
      this.audioEl.volume = clamp(base * this.bridgeAudioMultiplier * stationLinear * cfMult, 0, 1);
      this.audioEl.muted = this.muted;
    }
    if (this.corsAudioEl) {
      if (this.corsMediaSourceNode) {
        this.corsAudioEl.volume = 1;
        this.corsAudioEl.muted = false;
      } else {
        this.corsAudioEl.volume = clamp(base * this.bridgeAudioMultiplier * stationLinear * cfMult, 0, 1);
        this.corsAudioEl.muted = this.muted;
      }
    }
    if (this.corsStreamGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.corsStreamGain.gain.cancelScheduledValues(now);
      this.corsStreamGain.gain.setTargetAtTime(
        this.bridgeAudioMultiplier * stationLinear * cfMult,
        now,
        safeRamp,
      );
    }
    if (this.primarySoundscapeGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.primarySoundscapeGain.gain.cancelScheduledValues(now);
      this.primarySoundscapeGain.gain.setTargetAtTime(
        stationLinear * cfMult,
        now,
        safeRamp,
      );
    }
    if (this.offlineAudioEl) {
      if (this.offlineMediaSourceNode) {
        this.offlineAudioEl.volume = 1;
        this.offlineAudioEl.muted = false;
      } else {
        this.offlineAudioEl.volume = base;
        this.offlineAudioEl.muted = this.muted;
      }
    }
    if (this.masterGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(base, now, safeRamp);
    }
  }

  /**
   * CRITICAL CORS RULE:
   * NEVER set `crossOrigin = "anonymous"` and NEVER call `createMediaElementSource`
   * on external Icecast/HTTP audio streams — doing so silences streams lacking
   * Access-Control-Allow-Origin headers in browsers.
   */
  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.audioEl) return this.audioEl;

    const el = new Audio();
    el.preload = 'none';
    el.volume = this.getEffectiveBaseVolume();
    el.muted = this.muted;

    el.addEventListener('playing', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && !this.activeHtml5UsesCors) {
        this.clearRecoveryTimers();
        this.reconnectAttempt = 0;
        this.hlsNetworkRetries = 0;
        this.hlsMediaRetries = 0;
        this.currentPlayEstablished = true;
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          dspActive: false,
          errorMessage: undefined,
        });
      }
    });

    el.addEventListener('waiting', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && !this.activeHtml5UsesCors) {
        this.updateState({
          status: 'buffering',
          isBuffering: true,
        });
        this.armStallWatchdog(el);
      }
    });

    el.addEventListener('stalled', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && !this.activeHtml5UsesCors) {
        this.armStallWatchdog(el);
      }
    });

    el.addEventListener('ended', () => {
      if (
        (this.currentMode === 'html5' || this.currentMode === 'hls') &&
        !this.activeHtml5UsesCors &&
        !this.userPaused &&
        this.activeStation
      ) {
        this.scheduleStreamRecovery('ended');
      }
    });

    el.addEventListener('pause', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && !this.activeHtml5UsesCors) {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
        });
      }
    });

    el.addEventListener('error', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && !this.activeHtml5UsesCors) {
        if (!this.userPaused && this.activeStation) {
          this.scheduleStreamRecovery('error');
        } else {
          this.updateState({
            status: 'error',
            isPlaying: false,
            isBuffering: false,
            errorMessage: 'Stream playback error. Try another stream or station.',
          });
        }
      }
    });

    this.audioEl = el;
    return el;
  }

  private getStreamOriginKey(url: string): string {
    try {
      return new URL(url).origin;
    } catch {
      return url;
    }
  }

  private isAutoplayBlockedError(err: unknown): boolean {
    return err instanceof Error && err.name === 'NotAllowedError';
  }

  /**
   * Dedicated CORS-enabled HTMLAudioElement (`crossOrigin = "anonymous"`) used to
   * capture live Web Audio FFT bins when the stream server sends ACAO headers.
   * On CORS or decode failure, seamlessly falls back to the non-CORS `audioEl`.
   */
  private ensureCorsAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.corsAudioEl) return this.corsAudioEl;

    const el = new Audio();
    el.crossOrigin = 'anonymous';
    el.preload = 'none';
    el.volume = 1;
    el.muted = false;

    el.addEventListener('playing', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && this.activeHtml5UsesCors) {
        this.clearRecoveryTimers();
        this.reconnectAttempt = 0;
        this.hlsNetworkRetries = 0;
        this.hlsMediaRetries = 0;
        this.currentPlayEstablished = true;
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          dspActive: this.corsMediaSourceNode !== null,
          errorMessage: undefined,
        });
      }
    });

    el.addEventListener('waiting', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && this.activeHtml5UsesCors) {
        this.updateState({
          status: 'buffering',
          isBuffering: true,
        });
        this.armStallWatchdog(el);
      }
    });

    el.addEventListener('stalled', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && this.activeHtml5UsesCors) {
        this.armStallWatchdog(el);
      }
    });

    el.addEventListener('ended', () => {
      if (
        (this.currentMode === 'html5' || this.currentMode === 'hls') &&
        this.activeHtml5UsesCors &&
        !this.userPaused &&
        this.activeStation
      ) {
        this.scheduleStreamRecovery('ended');
      }
    });

    el.addEventListener('pause', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && this.activeHtml5UsesCors) {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
        });
      }
    });

    el.addEventListener('error', () => {
      if ((this.currentMode === 'html5' || this.currentMode === 'hls') && this.activeHtml5UsesCors) {
        if (!this.currentPlayEstablished) {
          void this.fallbackToNonCorsPlayback(this.playRequestSeq);
        } else if (!this.userPaused && this.activeStation) {
          this.scheduleStreamRecovery('error');
        }
      }
    });

    this.corsAudioEl = el;
    return el;
  }

  private canConnectCorsDsp(): boolean {
    try {
      const ctx = this.ensureDspGraph();
      if (!ctx || !this.corsStreamGain) return false;
      return this.corsMediaSourceNode !== null || typeof ctx.createMediaElementSource === 'function';
    } catch {
      return false;
    }
  }

  private connectCorsAudioToDsp(el: HTMLAudioElement): boolean {
    try {
      const ctx = this.ensureDspGraph();
      if (!ctx || !this.corsStreamGain) return false;
      if (!this.corsMediaSourceNode) {
        if (typeof ctx.createMediaElementSource !== 'function') {
          return false;
        }
        this.corsMediaSourceNode = ctx.createMediaElementSource(el);
        this.corsMediaSourceNode.connect(this.corsStreamGain);
      }
      return true;
    } catch {
      return false;
    }
  }

  private setupHlsPlayback(
    endpoint: StreamEndpoint,
    targetEl: HTMLAudioElement,
    usingCors: boolean,
    reqSeq: number,
  ): void {
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      maxBufferLength: 30,
      maxMaxBufferLength: 60,
      backBufferLength: 30,
      manifestLoadingMaxRetry: 4,
      levelLoadingMaxRetry: 4,
      fragLoadingMaxRetry: 4,
    });
    this.hls = hls;
    hls.loadSource(endpoint.url);
    hls.attachMedia(targetEl);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      if (reqSeq !== this.playRequestSeq) return;
      void targetEl
        .play()
        .then(() => {
          if (reqSeq !== this.playRequestSeq) return;
          this.currentPlayEstablished = true;
        })
        .catch((err: unknown) => {
          if (reqSeq !== this.playRequestSeq) return;
          if (usingCors && !this.isAutoplayBlockedError(err)) {
            void this.fallbackToNonCorsPlayback(reqSeq);
            return;
          }
          if (!this.isAutoplayBlockedError(err) && !this.userPaused && this.activeStation) {
            this.scheduleStreamRecovery('hls-play-error');
            return;
          }
          if (this.isAutoplayBlockedError(err)) {
            this.updateState({
              status: 'paused',
              isPlaying: false,
              isBuffering: false,
              autoplayBlocked: true,
              dspActive: usingCors && this.corsMediaSourceNode !== null,
              errorMessage: undefined,
            });
            return;
          }
          this.updateState({
            status: 'error',
            isPlaying: false,
            isBuffering: false,
            autoplayBlocked: false,
            dspActive: usingCors && this.corsMediaSourceNode !== null,
            errorMessage: err instanceof Error ? err.message : 'Unable to start HLS playback.',
          });
        });
    });
    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (reqSeq !== this.playRequestSeq || !data.fatal) return;

      if (usingCors && !this.currentPlayEstablished) {
        void this.fallbackToNonCorsPlayback(reqSeq);
        return;
      }

      if (Hls.ErrorTypes && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        if (this.hlsNetworkRetries < 3) {
          this.hlsNetworkRetries += 1;
          hls.startLoad();
          return;
        }
        this.scheduleStreamRecovery('hls-network');
        return;
      }

      if (Hls.ErrorTypes && data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        if (this.hlsMediaRetries < 2) {
          this.hlsMediaRetries += 1;
          hls.recoverMediaError();
          return;
        }
        this.scheduleStreamRecovery('hls-media');
        return;
      }

      this.scheduleStreamRecovery('hls-fatal');
    });
  }

  private async fallbackToNonCorsPlayback(reqSeq: number): Promise<void> {
    if (reqSeq !== this.playRequestSeq || !this.activeHtml5UsesCors) return;
    const endpoint = this.activePlayEndpoint;
    if (!endpoint) return;

    this.nonCorsStreamOrigins.add(this.getStreamOriginKey(endpoint.url));
    this.destroyHls();
    if (this.corsAudioEl) {
      this.corsAudioEl.pause();
      this.corsAudioEl.removeAttribute('src');
      this.corsAudioEl.load();
    }
    this.activeHtml5UsesCors = false;

    const el = this.ensureAudioElement();
    if (!el) return;

    const isHlsStream =
      endpoint.protocol === 'hls' || endpoint.url.toLowerCase().includes('.m3u8');

    if (isHlsStream && Hls.isSupported()) {
      this.currentMode = 'hls';
      this.setupHlsPlayback(endpoint, el, false, reqSeq);
      this.applyOutputVolumes();
      this.updateState({ dspActive: false });
      return;
    }

    this.currentMode = 'html5';
    el.src = endpoint.url;
    this.applyOutputVolumes();
    try {
      await el.play();
      if (reqSeq !== this.playRequestSeq) return;
      this.clearRecoveryTimers();
      this.currentPlayEstablished = true;
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: false,
        errorMessage: undefined,
      });
    } catch (err: unknown) {
      if (reqSeq !== this.playRequestSeq) return;
      if (!this.isAutoplayBlockedError(err) && !this.userPaused && this.activeStation) {
        this.scheduleStreamRecovery('error');
        return;
      }
      if (this.isAutoplayBlockedError(err)) {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
          autoplayBlocked: true,
          dspActive: false,
          errorMessage: undefined,
        });
        return;
      }
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: false,
        errorMessage: err instanceof Error ? err.message : 'Playback blocked or stream unreachable.',
      });
    }
  }

  /**
   * Dedicated HTMLAudioElement for local IndexedDB `blob:` URLs only.
   * Never shares the live-stream `audioEl` so CORS rules on external streams remain untouched.
   */
  private ensureOfflineAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.offlineAudioEl) return this.offlineAudioEl;

    const el = new Audio();
    el.preload = 'auto';
    el.volume = this.offlineMediaSourceNode ? 1 : this.getEffectiveBaseVolume();
    el.muted = this.offlineMediaSourceNode ? false : this.muted;

    el.addEventListener('loadedmetadata', () => {
      if (this.currentMode === 'offline') {
        this.updateState({
          durationSec: Number.isFinite(el.duration) ? el.duration : 0,
          currentTimeSec: Number.isFinite(el.currentTime) ? el.currentTime : 0,
        });
      }
    });

    el.addEventListener('timeupdate', () => {
      if (this.currentMode === 'offline') {
        this.updateState({
          currentTimeSec: Number.isFinite(el.currentTime) ? el.currentTime : 0,
          durationSec: Number.isFinite(el.duration) ? el.duration : this.state.durationSec,
        });
      }
    });

    el.addEventListener('playing', () => {
      if (this.currentMode === 'offline') {
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          errorMessage: undefined,
        });
      }
    });

    el.addEventListener('pause', () => {
      if (this.currentMode === 'offline' && !el.ended) {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
        });
      }
    });

    el.addEventListener('ended', () => {
      if (this.currentMode === 'offline') {
        const endedCallback = this.offlineEndedCallback;
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
          currentTimeSec: Number.isFinite(el.duration) ? el.duration : this.state.currentTimeSec,
        });
        endedCallback?.();
      }
    });

    el.addEventListener('error', () => {
      if (this.currentMode === 'offline') {
        this.updateState({
          status: 'error',
          isPlaying: false,
          isBuffering: false,
          errorMessage: 'Offline audio playback error.',
        });
      }
    });

    this.offlineAudioEl = el;
    return el;
  }

  /**
   * Lazily initializes the Web Audio API DSP graph used exclusively for
   * procedural Soundscapes & procedural Ad-Bridge audio (10-band EQ + AnalyserNode).
   */
  private ensureDspGraph(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    const AudioCtxCtor = getAudioContextConstructor();
    if (!AudioCtxCtor) return null;

    let ctx: AudioContext;
    try {
      ctx = new AudioCtxCtor({ latencyHint: 'playback' });
    } catch {
      ctx = new AudioCtxCtor();
    }
    const preamp = ctx.createGain();
    preamp.gain.value = dbToLinear(this.preampDb);

    const primaryGain = ctx.createGain();
    primaryGain.gain.value = 1;
    primaryGain.connect(preamp);

    const bridgeGain = ctx.createGain();
    bridgeGain.gain.value = 0;
    bridgeGain.connect(preamp);

    const corsStreamGain = ctx.createGain();
    corsStreamGain.gain.value = 1;
    corsStreamGain.connect(preamp);

    let prevEqNode: BiquadFilterNode | null = null;
    this.eqHeadFilter = null;
    this.eqTailFilter = null;
    this.eqFilters.clear();

    for (let i = 0; i < EQ_BAND_FREQUENCIES.length; i += 1) {
      const freq = EQ_BAND_FREQUENCIES[i];
      if (freq === undefined) continue;
      const filter = ctx.createBiquadFilter();
      if (i === 0) {
        filter.type = 'lowshelf';
      } else if (i === EQ_BAND_FREQUENCIES.length - 1) {
        filter.type = 'highshelf';
      } else {
        filter.type = 'peaking';
        filter.Q.value = 1.4;
      }
      filter.frequency.value = freq;
      const band = this.eqBands.find((b) => b.frequencyHz === freq);
      filter.gain.value = band ? band.gainDb : 0;

      if (!this.eqHeadFilter) {
        this.eqHeadFilter = filter;
      }
      if (prevEqNode) {
        prevEqNode.connect(filter);
      }
      prevEqNode = filter;
      this.eqTailFilter = filter;
      this.eqFilters.set(freq, filter);
    }

    if (
      typeof ctx.createChannelSplitter === 'function' &&
      typeof ctx.createChannelMerger === 'function' &&
      typeof ctx.createDelay === 'function'
    ) {
      const splitter = ctx.createChannelSplitter(2);
      const merger = ctx.createChannelMerger(2);
      const directLeft = ctx.createGain();
      const directRight = ctx.createGain();
      const crossLeft = ctx.createGain();
      const crossRight = ctx.createGain();
      const delayLeft = ctx.createDelay(0.05);
      const delayRight = ctx.createDelay(0.05);
      const lpfLeft = ctx.createBiquadFilter();
      lpfLeft.type = 'lowpass';
      lpfLeft.frequency.value = CROSSFEED_LPF_HZ;
      const lpfRight = ctx.createBiquadFilter();
      lpfRight.type = 'lowpass';
      lpfRight.frequency.value = CROSSFEED_LPF_HZ;

      splitter.connect(directLeft, 0);
      directLeft.connect(merger, 0, 0);
      splitter.connect(directRight, 1);
      directRight.connect(merger, 0, 1);

      splitter.connect(delayLeft, 0);
      delayLeft.connect(lpfLeft);
      lpfLeft.connect(crossLeft);
      crossLeft.connect(merger, 0, 1);

      splitter.connect(delayRight, 1);
      delayRight.connect(lpfRight);
      lpfRight.connect(crossRight);
      crossRight.connect(merger, 0, 0);

      this.crossfeedSplitterNode = splitter;
      this.crossfeedMergerNode = merger;
      this.crossfeedDirectLeftGain = directLeft;
      this.crossfeedDirectRightGain = directRight;
      this.crossfeedLeftGain = crossLeft;
      this.crossfeedRightGain = crossRight;
      this.crossfeedLeftDelay = delayLeft;
      this.crossfeedRightDelay = delayRight;
      this.crossfeedLeftLpf = lpfLeft;
      this.crossfeedRightLpf = lpfRight;
      this.applyCrossfeedProfile(true);
    }

    let warmthEntry: AudioNode | null = null;
    let warmthExit: AudioNode | null = null;

    if (typeof ctx.createWaveShaper === 'function') {
      const shaper = ctx.createWaveShaper();
      this.tubeWarmthNode = shaper;
      warmthEntry = shaper;
      warmthExit = shaper;
    }

    if (typeof ctx.createBiquadFilter === 'function') {
      const warmthLowShelf = ctx.createBiquadFilter();
      warmthLowShelf.type = 'lowshelf';
      warmthLowShelf.frequency.value = 110;
      warmthLowShelf.gain.value = 0;

      const warmthHighShelf = ctx.createBiquadFilter();
      warmthHighShelf.type = 'highshelf';
      warmthHighShelf.frequency.value = 9500;
      warmthHighShelf.gain.value = 0;

      if (warmthExit) {
        warmthExit.connect(warmthLowShelf);
      } else {
        warmthEntry = warmthLowShelf;
      }
      warmthLowShelf.connect(warmthHighShelf);
      this.warmthLowShelfNode = warmthLowShelf;
      this.warmthHighShelfNode = warmthHighShelf;
      warmthExit = warmthHighShelf;
    }

    this.warmthTailNode = warmthExit;
    this.applyWarmthProfile(true);

    const dspOutputGain = ctx.createGain();
    dspOutputGain.gain.value = 1;

    const analyserTapGain = ctx.createGain();
    analyserTapGain.gain.value = 1;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = ANALYSER_FFT_SIZE;
    analyser.smoothingTimeConstant = 0.55;
    analyser.minDecibels = -85;
    analyser.maxDecibels = -12;

    const master = ctx.createGain();
    master.gain.value = this.getEffectiveBaseVolume();

    const overlayGain = ctx.createGain();
    overlayGain.gain.value = this.activeOverlayLayers.length > 0 ? clamp(this.overlayVolume, 0, 1) : 0;
    overlayGain.connect(master);

    dspOutputGain.connect(master);
    dspOutputGain.connect(analyserTapGain);
    master.connect(ctx.destination);

    this.audioCtx = ctx;
    this.preampGain = preamp;
    this.dspOutputGain = dspOutputGain;
    this.analyserTapGain = analyserTapGain;
    this.analyserTapConnected = false;
    this.dspWiredState = null;
    this.primarySoundscapeGain = primaryGain;
    this.bridgeSoundscapeGain = bridgeGain;
    this.corsStreamGain = corsStreamGain;
    this.overlayGain = overlayGain;
    this.analyser = analyser;
    this.masterGain = master;

    this.rewireDspChain(true);
    this.syncAnalyserTapConnection();

    this.ensureLifecycleListeners();
    if (typeof ctx.addEventListener === 'function') {
      this.audioCtxStateChangeHandler = () => {
        this.resumeAudioContextIfActive();
      };
      ctx.addEventListener('statechange', this.audioCtxStateChangeHandler);
    }

    void preloadGenerativeWorklet(ctx);
    return ctx;
  }

  private isDocumentHidden(): boolean {
    return typeof document !== 'undefined' && document.visibilityState === 'hidden';
  }

  private safeDisconnectNode(node: AudioNode | null | undefined): void {
    if (!node || typeof node.disconnect !== 'function') return;
    try {
      node.disconnect();
    } catch {
      // Ignore already-disconnected nodes or mock environments.
    }
  }

  private computeDspActiveFlags(): {
    eqActive: boolean;
    crossfeedActive: boolean;
    warmthActive: boolean;
  } {
    return {
      eqActive: this.eqBands.some((b) => Math.abs(b.gainDb) > 0.01),
      crossfeedActive: this.crossfeedPreset !== 'off',
      warmthActive: this.warmthMode !== 'off',
    };
  }

  private rewireDspChain(force = false): void {
    if (!this.audioCtx || !this.preampGain || !this.dspOutputGain) return;
    const next = this.computeDspActiveFlags();
    if (
      !force &&
      this.dspWiredState &&
      this.dspWiredState.eqActive === next.eqActive &&
      this.dspWiredState.crossfeedActive === next.crossfeedActive &&
      this.dspWiredState.warmthActive === next.warmthActive
    ) {
      return;
    }

    if (this.dspWiredState !== null) {
      this.safeDisconnectNode(this.preampGain);
      if (this.dspWiredState.eqActive) {
        this.safeDisconnectNode(this.eqTailFilter);
      }
      if (this.dspWiredState.crossfeedActive) {
        this.safeDisconnectNode(this.crossfeedMergerNode);
      }
      if (this.dspWiredState.warmthActive) {
        this.safeDisconnectNode(this.warmthTailNode);
      }
    }

    let prevNode: AudioNode = this.preampGain;

    if (next.eqActive && this.eqHeadFilter && this.eqTailFilter) {
      prevNode.connect(this.eqHeadFilter);
      prevNode = this.eqTailFilter;
    }

    if (next.crossfeedActive && this.crossfeedSplitterNode && this.crossfeedMergerNode) {
      prevNode.connect(this.crossfeedSplitterNode);
      prevNode = this.crossfeedMergerNode;
    }

    const warmthEntry: AudioNode | null = this.tubeWarmthNode ?? this.warmthLowShelfNode;
    if (next.warmthActive && warmthEntry && this.warmthTailNode) {
      prevNode.connect(warmthEntry);
      prevNode = this.warmthTailNode;
    }

    prevNode.connect(this.dspOutputGain);
    this.dspWiredState = next;
  }

  private syncAnalyserTapConnection(): void {
    if (!this.analyserTapGain || !this.analyser) return;
    const shouldConnect = !this.isDocumentHidden();
    if (shouldConnect && !this.analyserTapConnected) {
      this.analyserTapGain.connect(this.analyser);
      this.analyserTapConnected = true;
    } else if (!shouldConnect && this.analyserTapConnected) {
      this.safeDisconnectNode(this.analyserTapGain);
      this.analyserTapConnected = false;
    }
  }

  private destroyHls(): void {
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
  }

  private stopPrimarySoundscape(): void {
    if (this.primarySoundscape) {
      this.primarySoundscape.stop();
      this.primarySoundscape = null;
    }
    this.stopMixSoundscapes();
  }

  private stopMixSoundscapes(): void {
    for (const entry of this.mixGenerators) {
      try {
        entry.generator.stop();
      } catch {
        // Ignore already-stopped generator
      }
      try {
        entry.gainNode.disconnect();
      } catch {
        // Ignore already-disconnected gain node
      }
    }
    this.mixGenerators = [];
    this.activeMixLayers = [];
  }

  public getActiveMixLayers(): SoundscapeMixLayer[] {
    return this.activeMixLayers.map((l) => ({ ...l }));
  }

  public getOverlayLayers(): SoundscapeMixLayer[] {
    return this.activeOverlayLayers.map((l) => ({ ...l }));
  }

  public getOverlayVolume(): number {
    return this.overlayVolume;
  }

  private clearOverlayGenerators(): void {
    for (const entry of this.overlayGenerators) {
      try {
        entry.generator.stop();
      } catch {
        // Ignore already-stopped overlay generator
      }
      try {
        entry.gainNode.disconnect();
      } catch {
        // Ignore already-disconnected overlay gain node
      }
    }
    this.overlayGenerators = [];
  }

  /**
   * Starts or updates an independent procedural soundscape/generative bed
   * underneath live HTMLAudioElement radio streams (zero CORS impact).
   * Respects master mute, master volume, and sleep fade-out via `masterGain`.
   * Never stopped automatically by `playStation()`.
   */
  public async startOverlay(layers: readonly SoundscapeMixLayer[]): Promise<void> {
    const normalized = parseSoundscapeMix(serializeSoundscapeMix(layers));
    if (normalized.length === 0) {
      this.stopOverlay();
      return;
    }

    this.clearOverlayGenerators();
    this.activeOverlayLayers = normalized;
    this.ensurePlaybackAudioSession();
    const ctx = this.ensureDspGraph();
    if (this.currentMode === 'idle') {
      this.startProceduralKeepalive();
    }

    if (ctx && this.overlayGain) {
      const resumePromise = this.isAudioContextSuspendedOrInterrupted(ctx)
        ? ctx.resume().catch(() => {})
        : Promise.resolve();
      const workletPromise = normalized.some((layer) => isGenerativeSoundscapeId(layer.id))
        ? preloadGenerativeWorklet(ctx).catch(() => false)
        : Promise.resolve(false);
      await Promise.all([resumePromise, workletPromise]);
      const now = ctx.currentTime;
      this.overlayGain.gain.cancelScheduledValues(now);
      this.overlayGain.gain.setTargetAtTime(clamp(this.overlayVolume, 0, 1), now, 0.03);

      const started: Array<{
        id: SoundscapeId;
        generator: SoundscapeGenerator;
        gainNode: GainNode;
      }> = [];
      for (const layer of normalized) {
        const layerGain = ctx.createGain();
        layerGain.gain.setValueAtTime(clamp(layer.gain / 100, 0, 1), now);
        layerGain.connect(this.overlayGain);
        const generator = new SoundscapeGenerator();
        generator.start(layer.id, ctx, layerGain);
        started.push({ id: layer.id, generator, gainNode: layerGain });
      }
      this.overlayGenerators = started;
    }

    this.applyOutputVolumes();
  }

  public stopOverlay(): void {
    this.clearOverlayGenerators();
    this.activeOverlayLayers = [];
    if (this.currentMode === 'idle') {
      this.pauseProceduralKeepalive();
    }
    if (this.overlayGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.overlayGain.gain.cancelScheduledValues(now);
      this.overlayGain.gain.setTargetAtTime(0, now, 0.02);
    }
  }

  public setOverlayVolume(volume: number): void {
    const clamped = clamp(Number.isFinite(volume) ? volume : 0, 0, 1);
    this.overlayVolume = clamped;
    if (this.overlayGain && this.audioCtx) {
      const target = this.activeOverlayLayers.length > 0 ? clamped : 0;
      this.overlayGain.gain.setTargetAtTime(target, this.audioCtx.currentTime, 0.03);
    }
  }

  private clearBridgeTimers(): void {
    if (this.bridgeFadeTimer !== null) {
      clearInterval(this.bridgeFadeTimer);
      this.bridgeFadeTimer = null;
    }
    if (this.bridgeCleanupTimer !== null) {
      clearTimeout(this.bridgeCleanupTimer);
      this.bridgeCleanupTimer = null;
    }
  }

  private stopBridgeSoundscapeImmediate(): void {
    this.clearBridgeTimers();
    if (this.bridgeSoundscape) {
      this.bridgeSoundscape.stop();
      this.bridgeSoundscape = null;
    }
    if (this.bridgeSoundscapeGain && this.audioCtx) {
      this.bridgeSoundscapeGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
      this.bridgeSoundscapeGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    }
    this.bridgeAudioMultiplier = 1;
  }

  private stopHtml5Stream(): void {
    this.destroyHls();
    this.activeHtml5UsesCors = false;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
    }
    if (this.corsAudioEl) {
      this.corsAudioEl.pause();
      this.corsAudioEl.removeAttribute('src');
      this.corsAudioEl.load();
    }
  }

  private stopOfflinePlayback(): void {
    this.offlineEndedCallback = null;
    if (this.offlineAudioEl) {
      this.offlineAudioEl.pause();
      this.offlineAudioEl.removeAttribute('src');
      this.offlineAudioEl.load();
    }
    if (this.offlineObjectUrl) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(this.offlineObjectUrl);
      }
      this.offlineObjectUrl = null;
    }
  }

  private cancelStationCrossfade(): void {
    if (this.crossfadeInTimer !== null) {
      clearInterval(this.crossfadeInTimer);
      this.crossfadeInTimer = null;
    }
    if (this.crossfadeOutCleanupTimer !== null) {
      clearTimeout(this.crossfadeOutCleanupTimer);
      this.crossfadeOutCleanupTimer = null;
    }
    for (const entry of this.fadingOutSoundscapes) {
      try {
        entry.generator.stop();
        entry.gainNode.disconnect();
      } catch {
        // Ignore already-stopped nodes.
      }
    }
    this.fadingOutSoundscapes = [];
    this.crossfadeMultiplier = 1;
  }

  private beginStationCrossfade(hadActivePlayback: boolean): void {
    this.cancelStationCrossfade();
    if (this.crossfadeMs <= 0 || !hadActivePlayback) {
      this.crossfadeMultiplier = 1;
      return;
    }

    const fadeMs = this.crossfadeMs;
    const ctx = this.audioCtx;

    // Hand off any active procedural soundscapes to a dedicated fade-out gain node
    // so they fade smoothly to 0 and are stopped/disconnected without overlapping.
    if (ctx && this.preampGain && (this.primarySoundscape || this.mixGenerators.length > 0)) {
      const fadeOutGain = ctx.createGain();
      const now = ctx.currentTime;
      const startGain = gainDbToLinearMultiplier(this.stationGainDb);
      fadeOutGain.gain.setValueAtTime(startGain, now);
      fadeOutGain.gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
      fadeOutGain.connect(this.preampGain);

      if (this.primarySoundscape) {
        const outgoing = this.primarySoundscape;
        this.primarySoundscape = null;
        const activeId = outgoing.getActiveId();
        if (activeId) {
          outgoing.stop();
          const fadeGen = new SoundscapeGenerator();
          fadeGen.start(activeId, ctx, fadeOutGain);
          this.fadingOutSoundscapes.push({ generator: fadeGen, gainNode: fadeOutGain });
        } else {
          outgoing.stop();
          fadeOutGain.disconnect();
        }
      }

      if (this.mixGenerators.length > 0) {
        for (const entry of this.mixGenerators) {
          try {
            entry.gainNode.disconnect();
            entry.gainNode.connect(fadeOutGain);
          } catch {
            // Ignore disconnect errors in mocked environments.
          }
          this.fadingOutSoundscapes.push({
            generator: entry.generator,
            gainNode: fadeOutGain,
          });
        }
        this.mixGenerators = [];
      }

      if (this.fadingOutSoundscapes.length > 0) {
        this.crossfadeOutCleanupTimer = setTimeout(() => {
          this.crossfadeOutCleanupTimer = null;
          for (const entry of this.fadingOutSoundscapes) {
            try {
              entry.generator.stop();
              entry.gainNode.disconnect();
            } catch {
              // Ignore cleanup errors.
            }
          }
          this.fadingOutSoundscapes = [];
        }, fadeMs + 50);
      }
    }

    this.crossfadeMultiplier = 0;
    const startedAt = Date.now();
    this.crossfadeInTimer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const envelope = interpolateCrossfadeStep(elapsed, fadeMs, 'equal-power');
      this.crossfadeMultiplier = envelope.fadeInGain;
      this.applyOutputVolumes();
      if (envelope.progress >= 1 && this.crossfadeInTimer !== null) {
        clearInterval(this.crossfadeInTimer);
        this.crossfadeInTimer = null;
      }
    }, FADE_TICK_MS);
  }

  public async playStation(station: Station, endpointIndex = 0): Promise<void> {
    this.ensureLifecycleListeners();
    this.userPaused = false;
    this.clearRecoveryTimers();
    this.reconnectAttempt = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.currentPlayEstablished = false;
    const reqSeq = ++this.playRequestSeq;
    const hadActivePlayback = this.state.isPlaying || this.currentMode !== 'idle';
    this.cancelSleepFadeOut();
    this.stopPreview(false);
    this.stopBridgeSoundscapeImmediate();
    this.stopOfflinePlayback();
    this.beginStationCrossfade(hadActivePlayback);

    const resolvedIndex = station.streams[endpointIndex] ? endpointIndex : 0;
    const endpoint = station.streams[resolvedIndex] ?? station.streams[0];
    if (!endpoint) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        errorMessage: 'Selected station has no playable stream endpoints.',
      });
      return;
    }

    this.currentStreamIndex = resolvedIndex;
    this.activeStation = station;
    this.activeEndpoint = endpoint;
    this.activePlayEndpoint = endpoint;
    this.sleepFadeMultiplier = 1;
    this.sleepFadeCompletedPaused = false;
    this.stopMixSoundscapes();

    this.updateMediaSessionMetadata({
      title: station.name,
      artist: station.brandName ?? 'EZ2Listen Zero-Ad Radio',
      album: station.providerId === 'soundscape' ? 'Offline Travel & Sleep Soundscapes' : 'EZ2Listen',
      artworkUrl: station.artworkUrl,
    });

    const soundscapeId =
      endpoint.protocol === 'procedural' || endpoint.url.startsWith('procedural://soundscape/')
        ? extractSoundscapeId(endpoint.url) ?? extractSoundscapeId(station.id) ?? 'brown-noise'
        : null;

    if (soundscapeId) {
      this.stopHtml5Stream();
      this.stopPrimarySoundscape();
      this.currentMode = 'procedural';
      const ctx = this.ensureDspGraph();
      this.startProceduralKeepalive();

      if (ctx && this.primarySoundscapeGain) {
        const resumePromise = this.isAudioContextSuspendedOrInterrupted(ctx)
          ? ctx.resume().catch(() => {})
          : Promise.resolve();
        const workletPromise = isGenerativeSoundscapeId(soundscapeId)
          ? preloadGenerativeWorklet(ctx).catch(() => false)
          : Promise.resolve(false);
        await Promise.all([resumePromise, workletPromise]);
        if (reqSeq !== this.playRequestSeq) return;
        this.primarySoundscapeGain.gain.cancelScheduledValues(ctx.currentTime);
        this.primarySoundscapeGain.gain.setValueAtTime(
          gainDbToLinearMultiplier(this.stationGainDb) * this.crossfadeMultiplier,
          ctx.currentTime,
        );
        const generator = new SoundscapeGenerator();
        generator.start(soundscapeId, ctx, this.primarySoundscapeGain);
        this.primarySoundscape = generator;
      }

      if (reqSeq !== this.playRequestSeq) return;
      if (ctx && (ctx.state as string) === 'suspended') {
        this.applyOutputVolumes();
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
          autoplayBlocked: true,
          dspActive: true,
          adShieldActive: false,
          adShieldReason: undefined,
          activeStationId: station.id,
          activeStreamUrl: endpoint.url,
          currentTimeSec: 0,
          durationSec: 0,
          errorMessage: undefined,
        });
        return;
      }
      this.applyOutputVolumes();
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: true,
        adShieldActive: false,
        adShieldReason: undefined,
        activeStationId: station.id,
        activeStreamUrl: endpoint.url,
        currentTimeSec: 0,
        durationSec: 0,
        errorMessage: undefined,
      });
      this.syncLiveMediaSessionPositionState();
      return;
    }

    // External direct HTTPS or HLS stream:
    // Try dedicated CORS-enabled element (`crossOrigin = "anonymous"`) + Web Audio DSP first
    // so live FFT & EQ work on CORS-enabled stations, and transparently fall back to
    // plain `this.audioEl` (no `crossOrigin`) if the origin rejects CORS.
    this.pauseProceduralKeepalive();
    this.ensurePlaybackAudioSession();
    this.stopPrimarySoundscape();
    this.stopHtml5Stream();

    this.updateState({
      status: 'connecting',
      isPlaying: false,
      isBuffering: true,
      autoplayBlocked: false,
      dspActive: false,
      adShieldActive: false,
      adShieldReason: undefined,
      activeStationId: station.id,
      activeStreamUrl: endpoint.url,
      currentTimeSec: 0,
      durationSec: 0,
      errorMessage: undefined,
    });

    await this.startLiveStreamPlayback(endpoint, reqSeq);
  }

  private async startLiveStreamPlayback(endpoint: StreamEndpoint, reqSeq: number): Promise<void> {
    const isHlsStream =
      endpoint.protocol === 'hls' || endpoint.url.toLowerCase().includes('.m3u8');
    const originKey = this.getStreamOriginKey(endpoint.url);
    const allowCors = !this.nonCorsStreamOrigins.has(originKey);

    if (isHlsStream && Hls.isSupported()) {
      this.currentMode = 'hls';
      let targetEl: HTMLAudioElement | null = null;
      let usingCors = false;

      if (allowCors && this.canConnectCorsDsp()) {
        const corsEl = this.ensureCorsAudioElement();
        if (corsEl && this.connectCorsAudioToDsp(corsEl)) {
          if (this.audioCtx && (this.audioCtx.state as string) !== 'running') {
            void this.audioCtx.resume().catch(() => {});
          }
          targetEl = corsEl;
          usingCors = true;
        }
      }

      if (!targetEl) {
        targetEl = this.ensureAudioElement();
      }

      if (!targetEl) {
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          dspActive: false,
        });
        return;
      }

      this.activeHtml5UsesCors = usingCors;
      this.setupHlsPlayback(endpoint, targetEl, usingCors, reqSeq);
      this.applyOutputVolumes();
      this.updateState({ dspActive: usingCors && this.corsMediaSourceNode !== null });
      return;
    }

    if (allowCors && this.canConnectCorsDsp()) {
      const corsEl = this.ensureCorsAudioElement();
      if (corsEl && this.connectCorsAudioToDsp(corsEl)) {
        if (this.audioCtx && (this.audioCtx.state as string) !== 'running') {
          void this.audioCtx.resume().catch(() => {});
        }
        this.activeHtml5UsesCors = true;
        this.currentMode = 'html5';
        corsEl.src = endpoint.url;
        this.applyOutputVolumes();

        try {
          await corsEl.play();
          if (reqSeq !== this.playRequestSeq) return;
          this.clearRecoveryTimers();
          this.currentPlayEstablished = true;
          this.updateState({
            status: 'playing',
            isPlaying: true,
            isBuffering: false,
            autoplayBlocked: false,
            dspActive: true,
            errorMessage: undefined,
          });
          return;
        } catch (err: unknown) {
          if (reqSeq !== this.playRequestSeq) return;
          if (this.isAutoplayBlockedError(err)) {
            this.updateState({
              status: 'paused',
              isPlaying: false,
              isBuffering: false,
              autoplayBlocked: true,
              dspActive: true,
              errorMessage: undefined,
            });
            return;
          }
          this.nonCorsStreamOrigins.add(originKey);
          corsEl.pause();
          corsEl.removeAttribute('src');
          corsEl.load();
          this.activeHtml5UsesCors = false;
        }
      }
    }

    const el = this.ensureAudioElement();
    if (!el) {
      // Non-browser environment (e.g. SSR/unit test without Audio)
      this.currentMode = endpoint.protocol === 'hls' ? 'hls' : 'html5';
      this.activeHtml5UsesCors = false;
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        dspActive: false,
      });
      return;
    }

    this.activeHtml5UsesCors = false;
    this.currentMode = 'html5';
    el.src = endpoint.url;
    this.applyOutputVolumes();
    try {
      await el.play();
      if (reqSeq !== this.playRequestSeq) return;
      this.clearRecoveryTimers();
      this.currentPlayEstablished = true;
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: false,
        errorMessage: undefined,
      });
    } catch (err: unknown) {
      if (reqSeq !== this.playRequestSeq) return;
      if (!this.isAutoplayBlockedError(err) && !this.userPaused && this.activeStation) {
        this.scheduleStreamRecovery('error');
        return;
      }
      if (this.isAutoplayBlockedError(err)) {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
          autoplayBlocked: true,
          dspActive: false,
          errorMessage: undefined,
        });
        return;
      }
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: false,
        errorMessage: err instanceof Error ? err.message : 'Playback blocked or stream unreachable.',
      });
    }
  }

  public async playSoundscapeMix(
    layers: readonly SoundscapeMixLayer[],
    mixName?: string | null,
  ): Promise<void> {
    this.userPaused = false;
    this.clearRecoveryTimers();
    this.reconnectAttempt = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.playRequestSeq += 1;
    const serialized = serializeSoundscapeMix(layers);
    const normalized = parseSoundscapeMix(serialized);
    if (normalized.length === 0) {
      this.stop();
      return;
    }

    const hadActivePlayback = this.state.isPlaying || this.currentMode !== 'idle';
    this.cancelSleepFadeOut();
    this.stopPreview(false);
    this.stopBridgeSoundscapeImmediate();
    this.stopOfflinePlayback();
    this.beginStationCrossfade(hadActivePlayback);
    this.stopHtml5Stream();
    this.stopPrimarySoundscape();

    const station = buildSoundscapeMixStation(normalized, mixName);
    this.activeStation = station;
    this.activeEndpoint = station.streams[0] ?? null;
    this.sleepFadeMultiplier = 1;
    this.sleepFadeCompletedPaused = false;
    this.currentMode = 'procedural';
    this.activeMixLayers = normalized;

    this.updateMediaSessionMetadata({
      title: station.name,
      artist: 'EZ2Listen Soundscape Mixer',
      album: 'Offline Travel & Sleep Soundscapes',
    });

    const ctx = this.ensureDspGraph();
    this.startProceduralKeepalive();

    if (ctx && this.primarySoundscapeGain) {
      const resumePromise = this.isAudioContextSuspendedOrInterrupted(ctx)
        ? ctx.resume().catch(() => {})
        : Promise.resolve();
      const workletPromise = normalized.some((layer) => isGenerativeSoundscapeId(layer.id))
        ? preloadGenerativeWorklet(ctx).catch(() => false)
        : Promise.resolve(false);
      await Promise.all([resumePromise, workletPromise]);
      this.primarySoundscapeGain.gain.cancelScheduledValues(ctx.currentTime);
      this.primarySoundscapeGain.gain.setValueAtTime(
        gainDbToLinearMultiplier(this.stationGainDb) * this.crossfadeMultiplier,
        ctx.currentTime,
      );

      const startedEntries: Array<{
        id: SoundscapeId;
        generator: SoundscapeGenerator;
        gainNode: GainNode;
      }> = [];
      for (const layer of normalized) {
        const layerGain = ctx.createGain();
        layerGain.gain.setValueAtTime(clamp(layer.gain / 100, 0, 1), ctx.currentTime);
        layerGain.connect(this.primarySoundscapeGain);
        const generator = new SoundscapeGenerator();
        generator.start(layer.id, ctx, layerGain);
        startedEntries.push({ id: layer.id, generator, gainNode: layerGain });
      }
      this.mixGenerators = startedEntries;
    }

    this.applyOutputVolumes();
    this.updateState({
      status: 'playing',
      isPlaying: true,
      isBuffering: false,
      autoplayBlocked: false,
      dspActive: true,
      adShieldActive: false,
      adShieldReason: undefined,
      activeStationId: station.id,
      activeStreamUrl: station.streams[0]?.url ?? null,
      currentTimeSec: 0,
      durationSec: 0,
      errorMessage: undefined,
    });
    this.syncLiveMediaSessionPositionState();
  }

  public updateSoundscapeMixLayerVolumes(layers: readonly SoundscapeMixLayer[]): void {
    const normalized = parseSoundscapeMix(serializeSoundscapeMix(layers));
    this.activeMixLayers = normalized;
    if (!this.audioCtx || this.mixGenerators.length === 0) return;

    const volById = new Map<SoundscapeId, number>(
      normalized.map((layer) => [layer.id, clamp(layer.gain / 100, 0, 1)]),
    );
    const now = this.audioCtx.currentTime;
    for (const entry of this.mixGenerators) {
      const nextVol = volById.get(entry.id) ?? 0;
      entry.gainNode.gain.setTargetAtTime(nextVol, now, 0.03);
    }
  }

  public async runOfflineAudioSelfCheck(): Promise<{
    audioContextOk: boolean;
    proceduralOk: boolean;
  }> {
    const ctx = this.ensureDspGraph();
    if (!ctx) {
      return { audioContextOk: false, proceduralOk: false };
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore suspend in headless / policy environments
      }
    }
    try {
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;
      silentGain.connect(ctx.destination);
      const probe = new SoundscapeGenerator();
      probe.start('brown-noise', ctx, silentGain);
      const running = probe.isRunning();
      probe.stop();
      silentGain.disconnect();
      return { audioContextOk: true, proceduralOk: running };
    } catch {
      return { audioContextOk: true, proceduralOk: false };
    }
  }

  public async playOfflineBlob(
    blob: Blob,
    meta: MediaSessionMetadataInput,
    callbacks?: { onEnded?: () => void },
  ): Promise<void> {
    this.userPaused = false;
    this.clearRecoveryTimers();
    this.reconnectAttempt = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.playRequestSeq += 1;
    this.cancelSleepFadeOut();
    this.stopPreview(false);
    this.stopBridgeSoundscapeImmediate();
    this.pauseProceduralKeepalive();
    this.ensurePlaybackAudioSession();
    this.stopPrimarySoundscape();
    this.stopHtml5Stream();
    this.stopOfflinePlayback();

    this.activeStation = null;
    this.activeEndpoint = null;
    this.sleepFadeMultiplier = 1;
    this.sleepFadeCompletedPaused = false;
    this.currentMode = 'offline';
    this.offlineEndedCallback = callbacks?.onEnded ?? null;

    this.updateMediaSessionMetadata(meta);

    const el = this.ensureOfflineAudioElement();
    if (!el) {
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        dspActive: false,
        adShieldActive: false,
        adShieldReason: undefined,
        activeStationId: null,
        activeStreamUrl: null,
        currentTimeSec: 0,
        durationSec: 0,
        errorMessage: undefined,
      });
      return;
    }

    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        errorMessage: 'URL.createObjectURL is unavailable in this environment.',
      });
      return;
    }

    const objectUrl = URL.createObjectURL(blob);
    this.offlineObjectUrl = objectUrl;
    el.src = objectUrl;

    let dspConnected = false;
    try {
      const ctx = this.ensureDspGraph();
      if (ctx && this.preampGain) {
        if (this.isAudioContextSuspendedOrInterrupted(ctx)) {
          await ctx.resume().catch(() => {});
        }
        if (!this.offlineMediaSourceNode && typeof ctx.createMediaElementSource === 'function') {
          this.offlineMediaSourceNode = ctx.createMediaElementSource(el);
          this.offlineMediaSourceNode.connect(this.preampGain);
        }
        dspConnected = this.offlineMediaSourceNode !== null;
      }
    } catch {
      dspConnected = false;
    }

    this.applyOutputVolumes();
    this.updateState({
      status: 'connecting',
      isPlaying: false,
      isBuffering: true,
      autoplayBlocked: false,
      dspActive: dspConnected,
      adShieldActive: false,
      adShieldReason: undefined,
      activeStationId: null,
      activeStreamUrl: null,
      currentTimeSec: 0,
      durationSec: 0,
      errorMessage: undefined,
    });

    try {
      await el.play();
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: dspConnected,
        errorMessage: undefined,
      });
    } catch (err: unknown) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        errorMessage: err instanceof Error ? err.message : 'Unable to play offline track.',
      });
    }
  }

  public seekOffline(seconds: number): void {
    if (this.currentMode !== 'offline' || !this.offlineAudioEl) return;
    const rawDuration = this.offlineAudioEl.duration;
    const max =
      Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : Math.max(0, seconds);
    const clamped = clamp(Number.isFinite(seconds) ? seconds : 0, 0, max);
    this.offlineAudioEl.currentTime = clamped;
    this.updateState({ currentTimeSec: clamped });
  }

  private pauseMainPlayback(): void {
    this.playRequestSeq += 1;
    this.userPaused = true;
    this.clearRecoveryTimers();
    this.cancelSleepFadeOut();
    this.cancelSunriseFadeIn();
    this.disarmAlarmFallback();
    this.pauseProceduralKeepalive();
    if (this.currentMode === 'procedural') {
      if (this.audioCtx && this.audioCtx.state === 'running') {
        void this.audioCtx.suspend();
      }
      this.updateState({
        status: 'paused',
        isPlaying: false,
        isBuffering: false,
      });
      return;
    }

    if (this.currentMode === 'offline') {
      if (this.offlineAudioEl) {
        this.offlineAudioEl.pause();
      }
      this.updateState({
        status: 'paused',
        isPlaying: false,
        isBuffering: false,
      });
      return;
    }

    if (this.activeHtml5UsesCors && this.corsAudioEl) {
      this.corsAudioEl.pause();
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (
      (this.state.adShieldActive || this.overlayGenerators.length > 0) &&
      this.audioCtx &&
      this.audioCtx.state === 'running'
    ) {
      void this.audioCtx.suspend();
    }
    this.updateState({
      status: 'paused',
      isPlaying: false,
      isBuffering: false,
      autoplayBlocked: false,
    });
  }

  public pause(): void {
    this.stopPreview(false);
    this.pauseMainPlayback();
  }

  public async resume(): Promise<void> {
    this.stopPreview(false);
    this.userPaused = false;
    this.cancelSleepFadeOut();
    if (this.sleepFadeCompletedPaused) {
      this.sleepFadeMultiplier = 1;
      this.sleepFadeCompletedPaused = false;
    }
    this.applyOutputVolumes();

    if (
      this.currentMode === 'idle' &&
      this.overlayGenerators.length > 0 &&
      this.audioCtx &&
      this.isAudioContextSuspendedOrInterrupted(this.audioCtx)
    ) {
      await this.audioCtx.resume().catch(() => {});
    }

    if (this.currentMode === 'offline') {
      this.ensurePlaybackAudioSession();
      if (
        this.audioCtx &&
        this.isAudioContextSuspendedOrInterrupted(this.audioCtx) &&
        this.offlineMediaSourceNode
      ) {
        await this.audioCtx.resume().catch(() => {});
      }
      if (this.offlineAudioEl) {
        try {
          await this.offlineAudioEl.play();
          this.updateState({
            status: 'playing',
            isPlaying: true,
            isBuffering: false,
            errorMessage: undefined,
          });
        } catch (err: unknown) {
          this.updateState({
            status: 'error',
            isPlaying: false,
            isBuffering: false,
            errorMessage: err instanceof Error ? err.message : 'Unable to resume offline playback.',
          });
        }
      } else {
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
        });
      }
      return;
    }

    if (!this.activeStation) return;

    if (this.currentMode === 'procedural') {
      this.startProceduralKeepalive();
      if (this.audioCtx && this.isAudioContextSuspendedOrInterrupted(this.audioCtx)) {
        await this.audioCtx.resume();
      } else if (!this.primarySoundscape && this.mixGenerators.length === 0) {
        if (this.activeMixLayers.length > 0) {
          await this.playSoundscapeMix(this.activeMixLayers, this.activeStation?.name);
        } else {
          await this.playStation(this.activeStation);
        }
        return;
      }
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
      });
      this.syncLiveMediaSessionPositionState();
      return;
    }

    this.ensurePlaybackAudioSession();
    if (
      (this.state.adShieldActive || this.overlayGenerators.length > 0 || this.activeHtml5UsesCors) &&
      this.audioCtx &&
      this.isAudioContextSuspendedOrInterrupted(this.audioCtx)
    ) {
      await this.audioCtx.resume().catch(() => {});
    }

    const activeEl = this.activeHtml5UsesCors ? this.corsAudioEl : this.audioEl;
    if (activeEl) {
      if (activeEl.readyState < 2) {
        this.clearRecoveryTimers();
        this.scheduleStreamRecovery('resume', 0);
        return;
      }
      try {
        await activeEl.play();
        this.clearRecoveryTimers();
        this.reconnectAttempt = 0;
        this.currentPlayEstablished = true;
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          dspActive: this.activeHtml5UsesCors && this.corsMediaSourceNode !== null,
          errorMessage: undefined,
        });
      } catch {
        this.clearRecoveryTimers();
        this.scheduleStreamRecovery('resume', 0);
      }
    } else {
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
      });
    }
  }

  public stop(): void {
    this.userPaused = true;
    this.clearRecoveryTimers();
    this.reconnectAttempt = 0;
    this.currentStreamIndex = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.currentPlayEstablished = false;
    this.playRequestSeq += 1;
    this.cancelSleepFadeOut();
    this.cancelSunriseFadeIn();
    this.disarmAlarmFallback();
    this.cancelStationCrossfade();
    this.stopPreview(false);
    this.stopBridgeSoundscapeImmediate();
    this.pauseProceduralKeepalive();
    this.stopPrimarySoundscape();
    this.stopHtml5Stream();
    this.stopOfflinePlayback();
    this.currentMode = 'idle';
    this.activeStation = null;
    this.activeEndpoint = null;
    this.activePlayEndpoint = null;
    this.updateState({
      status: 'idle',
      isPlaying: false,
      isBuffering: false,
      autoplayBlocked: false,
      dspActive: false,
      adShieldActive: false,
      adShieldReason: undefined,
      activeStationId: null,
      activeStreamUrl: null,
      currentTimeSec: 0,
      durationSec: 0,
      errorMessage: undefined,
    });
  }

  private startBridgeCrossfade(ctx: AudioContext, soundscapeId: SoundscapeId): void {
    if (!this.bridgeSoundscapeGain || (ctx.state as string) !== 'running') return;

    if (!this.bridgeSoundscape || this.bridgeSoundscape.getActiveId() !== soundscapeId) {
      this.bridgeSoundscape?.stop();
      const gen = new SoundscapeGenerator();
      gen.start(soundscapeId, ctx, this.bridgeSoundscapeGain);
      this.bridgeSoundscape = gen;
    }

    const now = ctx.currentTime;
    this.bridgeSoundscapeGain.gain.cancelScheduledValues(now);
    this.bridgeSoundscapeGain.gain.setValueAtTime(
      this.bridgeSoundscapeGain.gain.value,
      now,
    );
    this.bridgeSoundscapeGain.gain.linearRampToValueAtTime(
      1,
      now + AD_BRIDGE_FADE_MS / 1000,
    );

    const startMult = this.bridgeAudioMultiplier;
    const startTime = Date.now();
    this.bridgeFadeTimer = setInterval(() => {
      if (!this.audioCtx || (this.audioCtx.state as string) !== 'running') {
        if (this.bridgeFadeTimer !== null) {
          clearInterval(this.bridgeFadeTimer);
          this.bridgeFadeTimer = null;
        }
        this.bridgeAudioMultiplier = 1;
        this.applyOutputVolumes();
        return;
      }
      const elapsed = Date.now() - startTime;
      const progress = clamp(elapsed / AD_BRIDGE_FADE_MS, 0, 1);
      this.bridgeAudioMultiplier = startMult * (1 - progress);
      this.applyOutputVolumes();
      if (progress >= 1 && this.bridgeFadeTimer !== null) {
        clearInterval(this.bridgeFadeTimer);
        this.bridgeFadeTimer = null;
      }
    }, FADE_TICK_MS);
  }

  /**
   * Dual-Tuner Ad-Free Bridge: smoothly fades over 1.2s from the live stream
   * to a procedural Soundscape (`brown-noise` by default) while keeping the
   * stream muted underneath for seamless restoration.
   */
  public triggerAdBridge(
    reason = 'Commercial break detected',
    fallbackSoundscape: SoundscapeId | string = 'brown-noise',
  ): void {
    const soundscapeId = extractSoundscapeId(fallbackSoundscape) ?? 'brown-noise';
    this.clearBridgeTimers();

    const ctx = this.ensureDspGraph();
    const isCtxRunning = Boolean(ctx && (ctx.state as string) === 'running');
    if (ctx && !isCtxRunning && typeof ctx.resume === 'function') {
      void ctx
        .resume()
        .then(() => {
          if (
            this.state.adShieldActive &&
            this.audioCtx === ctx &&
            (ctx.state as string) === 'running' &&
            this.bridgeFadeTimer === null
          ) {
            this.startBridgeCrossfade(ctx, soundscapeId);
          }
        })
        .catch(() => {});
    }

    if (ctx && isCtxRunning) {
      this.startBridgeCrossfade(ctx, soundscapeId);
    }

    this.updateState({
      adShieldActive: true,
      adShieldReason: reason,
      dspActive: isCtxRunning || this.state.dspActive,
    });
  }

  /**
   * Restores from the Dual-Tuner Ad-Free Bridge with a smooth 1.2s crossfade
   * back to the active live stream.
   */
  public restoreFromBridge(): void {
    if (!this.state.adShieldActive) return;
    this.clearBridgeTimers();

    const ctx = this.audioCtx;
    if (ctx && this.bridgeSoundscapeGain) {
      const now = ctx.currentTime;
      this.bridgeSoundscapeGain.gain.cancelScheduledValues(now);
      this.bridgeSoundscapeGain.gain.setValueAtTime(
        this.bridgeSoundscapeGain.gain.value,
        now,
      );
      this.bridgeSoundscapeGain.gain.linearRampToValueAtTime(
        0,
        now + AD_BRIDGE_FADE_MS / 1000,
      );
    }

    const startMult = this.bridgeAudioMultiplier;
    const startTime = Date.now();
    this.bridgeFadeTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = clamp(elapsed / AD_BRIDGE_FADE_MS, 0, 1);
      this.bridgeAudioMultiplier = startMult + (1 - startMult) * progress;
      this.applyOutputVolumes();
      if (progress >= 1 && this.bridgeFadeTimer !== null) {
        clearInterval(this.bridgeFadeTimer);
        this.bridgeFadeTimer = null;
      }
    }, FADE_TICK_MS);

    this.bridgeCleanupTimer = setTimeout(() => {
      this.bridgeCleanupTimer = null;
      if (this.bridgeSoundscape) {
        this.bridgeSoundscape.stop();
        this.bridgeSoundscape = null;
      }
      this.bridgeAudioMultiplier = 1;
      this.applyOutputVolumes();
    }, AD_BRIDGE_FADE_MS + 50);

    const nextDspActive =
      this.currentMode === 'procedural' ||
      (this.currentMode === 'offline' && this.offlineMediaSourceNode !== null) ||
      ((this.currentMode === 'html5' || this.currentMode === 'hls') &&
        this.activeHtml5UsesCors &&
        this.corsMediaSourceNode !== null);

    this.updateState({
      adShieldActive: false,
      adShieldReason: undefined,
      dspActive: nextDspActive,
    });
  }

  public async playPreview(previewUrl: string): Promise<void> {
    if (!previewUrl) {
      this.stopPreview(true);
      return;
    }

    const wasAlreadyPlaying =
      this.state.isPlaying || this.state.isBuffering || this.mainWasPlayingBeforePreview;
    const hadActiveOverlayOnly =
      this.currentMode === 'idle' && this.overlayGenerators.length > 0;
    this.stopPreview(false, false);

    // Set isPreviewPlaying before pausing main so listeners never see a false blip
    // that clears previewingKey in web-store.
    this.state = { ...this.state, isPreviewPlaying: true };
    if (this.state.isPlaying || this.state.isBuffering || hadActiveOverlayOnly) {
      this.pauseMainPlayback();
    }
    this.mainWasPlayingBeforePreview = wasAlreadyPlaying || hadActiveOverlayOnly;
    this.duckMultiplier = 1;
    const seq = ++this.previewRequestSeq;

    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.updateState({ isPreviewPlaying: true });
      return;
    }

    const preview = new Audio();
    preview.preload = 'auto';
    preview.muted = this.muted;
    preview.volume = this.muted ? 0 : this.volume;
    preview.src = previewUrl;

    preview.addEventListener('ended', () => {
      if (this.previewAudioEl !== preview || seq !== this.previewRequestSeq) return;
      this.stopPreview(true);
    });

    preview.addEventListener('error', () => {
      if (this.previewAudioEl !== preview || seq !== this.previewRequestSeq) return;
      this.stopPreview(true);
    });

    this.previewAudioEl = preview;
    this.updateState({ isPreviewPlaying: true });

    try {
      await preview.play();
    } catch {
      if (this.previewAudioEl === preview && seq === this.previewRequestSeq) {
        this.stopPreview(true);
      }
    }
  }

  public stopPreview(resumeMain = true, emitState = true): void {
    const hadPreview = this.previewAudioEl !== null || this.state.isPreviewPlaying;
    this.previewRequestSeq += 1;
    const prevEl = this.previewAudioEl;
    this.previewAudioEl = null;
    if (prevEl) {
      prevEl.pause();
      prevEl.removeAttribute('src');
      prevEl.load();
    }
    this.duckMultiplier = 1;
    const shouldResume = resumeMain && hadPreview && this.mainWasPlayingBeforePreview;
    this.mainWasPlayingBeforePreview = false;
    if (emitState && this.state.isPreviewPlaying) {
      this.updateState({ isPreviewPlaying: false });
    }
    if (shouldResume) {
      void this.resume();
    }
  }

  public isPreviewPlaying(): boolean {
    return this.state.isPreviewPlaying;
  }

  public setVolume(volume: number): void {
    if (!this.isApplyingSunriseStep) {
      this.cancelSunriseFadeIn();
    }
    const next = clamp(volume, 0, 1);
    this.volume = next;
    if (this.previewAudioEl) {
      this.previewAudioEl.volume = this.muted ? 0 : next;
    }
    this.applyOutputVolumes();
    this.updateState({ volume: next });
  }

  public setMuted(muted: boolean): void {
    if (muted) {
      this.cancelSunriseFadeIn();
    }
    this.muted = muted;
    if (this.previewAudioEl) {
      this.previewAudioEl.muted = muted;
      this.previewAudioEl.volume = muted ? 0 : this.volume;
    }
    this.applyOutputVolumes();
    this.updateState({ muted });
  }

  public setStationGainDb(db: number): void {
    const clamped = clampStationGainDb(db);
    this.stationGainDb = clamped;
    this.applyOutputVolumes();
    this.updateState({ stationGainDb: clamped });
  }

  public getStationGainDb(): number {
    return this.stationGainDb;
  }

  public setCrossfadeMs(ms: number): void {
    const clamped = clampCrossfadeMs(ms);
    this.crossfadeMs = clamped;
    if (clamped === 0) {
      this.cancelStationCrossfade();
      this.applyOutputVolumes();
    }
    this.updateState({ crossfadeMs: clamped });
  }

  public getCrossfadeMs(): number {
    return this.crossfadeMs;
  }

  public setEqBands(bands: EqBandGain[], preampDb = 0): void {
    this.eqBands = bands.map((b) => ({
      frequencyHz: b.frequencyHz,
      gainDb: clamp(b.gainDb, -12, 12),
    }));
    this.preampDb = clamp(preampDb, -12, 12);

    if (this.preampGain && this.audioCtx) {
      this.preampGain.gain.setTargetAtTime(
        dbToLinear(this.preampDb),
        this.audioCtx.currentTime,
        0.02,
      );
    }

    for (const band of this.eqBands) {
      const filter = this.eqFilters.get(band.frequencyHz);
      if (filter && this.audioCtx) {
        filter.gain.setTargetAtTime(band.gainDb, this.audioCtx.currentTime, 0.02);
      }
    }
    this.rewireDspChain();
  }

  public setEqBandGain(frequencyHz: EqBandGain['frequencyHz'], gainDb: number): void {
    const clamped = clamp(gainDb, -12, 12);
    const existing = this.eqBands.find((b) => b.frequencyHz === frequencyHz);
    if (existing) {
      existing.gainDb = clamped;
    } else {
      this.eqBands.push({ frequencyHz, gainDb: clamped });
    }
    const filter = this.eqFilters.get(frequencyHz);
    if (filter && this.audioCtx) {
      filter.gain.setTargetAtTime(clamped, this.audioCtx.currentTime, 0.02);
    }
    this.rewireDspChain();
  }

  private applyCrossfeedProfile(immediate = false): void {
    const params = computeCrossfeedPresetParams(this.crossfeedPreset);
    const now = this.audioCtx?.currentTime ?? 0;

    const applyParam = (param: AudioParam | undefined, value: number): void => {
      if (!param) return;
      if (immediate || !this.audioCtx || typeof param.setTargetAtTime !== 'function') {
        param.value = value;
      } else {
        param.setTargetAtTime(value, now, 0.02);
      }
    };

    applyParam(this.crossfeedDirectLeftGain?.gain, params.directGain);
    applyParam(this.crossfeedDirectRightGain?.gain, params.directGain);
    applyParam(this.crossfeedLeftGain?.gain, params.feedGain);
    applyParam(this.crossfeedRightGain?.gain, params.feedGain);
    applyParam(this.crossfeedLeftDelay?.delayTime, params.delaySec);
    applyParam(this.crossfeedRightDelay?.delayTime, params.delaySec);
    applyParam(this.crossfeedLeftLpf?.frequency, params.lpfHz);
    applyParam(this.crossfeedRightLpf?.frequency, params.lpfHz);
  }

  private applyWarmthProfile(immediate = false): void {
    const params = computeWarmthDspParams(this.warmthMode);
    const now = this.audioCtx?.currentTime ?? 0;

    if (this.tubeWarmthNode) {
      this.tubeWarmthNode.curve = buildWarmthTransferCurve(params.mode);
      this.tubeWarmthNode.oversample = params.oversample;
    }

    const applyParam = (param: AudioParam | undefined, value: number): void => {
      if (!param) return;
      if (immediate || !this.audioCtx || typeof param.setTargetAtTime !== 'function') {
        param.value = value;
      } else {
        param.setTargetAtTime(value, now, 0.02);
      }
    };

    applyParam(this.warmthLowShelfNode?.frequency, params.lowShelf.frequencyHz);
    applyParam(this.warmthLowShelfNode?.gain, params.lowShelf.gainDb);
    applyParam(this.warmthHighShelfNode?.frequency, params.highShelf.frequencyHz);
    applyParam(this.warmthHighShelfNode?.gain, params.highShelf.gainDb);
  }

  public setCrossfeedPreset(preset: CrossfeedPreset): void {
    const safePreset: CrossfeedPreset = isCrossfeedPreset(preset) ? preset : 'off';
    this.crossfeedPreset = safePreset;
    this.applyCrossfeedProfile();
    this.rewireDspChain();
    if (this.state.crossfeedPreset !== safePreset) {
      this.updateState({ crossfeedPreset: safePreset });
    }
  }

  public getCrossfeedPreset(): CrossfeedPreset {
    return this.crossfeedPreset;
  }

  public setWarmthMode(mode: WarmthMode): void {
    const safeMode: WarmthMode = isWarmthMode(mode) ? mode : 'off';
    this.warmthMode = safeMode;
    this.applyWarmthProfile();
    this.rewireDspChain();
    if (this.state.warmthMode !== safeMode) {
      this.updateState({ warmthMode: safeMode });
    }
  }

  public getWarmthMode(): WarmthMode {
    return this.warmthMode;
  }

  public setHeadphoneCrossfeed(enabled: boolean): void {
    this.setCrossfeedPreset(enabled ? 'natural' : 'off');
  }

  public isHeadphoneCrossfeedEnabled(): boolean {
    return this.crossfeedPreset !== 'off';
  }

  public setTubeWarmth(enabled: boolean): void {
    this.setWarmthMode(enabled ? 'tube-warmth' : 'off');
  }

  public isTubeWarmthEnabled(): boolean {
    return this.warmthMode !== 'off';
  }

  public getFrequencyData(): Uint8Array {
    if (this.analyser && this.state.dspActive && this.state.isPlaying) {
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(data);
      return data;
    }
    return new Uint8Array(DEFAULT_BIN_COUNT);
  }

  /**
   * Returns live FFT frequency bins when the Web Audio DSP AnalyserNode is
   * actively processing audio (procedural soundscapes, mixes, offline packs,
   * or ad-bridge), or `null` when playing non-CORS external streams or idle.
   */
  public getLiveFrequencyData(): Uint8Array | null {
    if (this.analyser && this.state.dspActive && this.state.isPlaying) {
      const binCount = this.analyser.frequencyBinCount;
      if (!this.fftBuffer || this.fftBuffer.length !== binCount) {
        this.fftBuffer = new Uint8Array(binCount);
      }
      this.analyser.getByteFrequencyData(this.fftBuffer);
      return this.fftBuffer;
    }
    return null;
  }

  public startSleepFadeOut(durationMs = DEFAULT_SLEEP_FADE_MS): void {
    this.cancelSunriseFadeIn();
    this.cancelSleepFadeOut();
    const safeDuration = Math.max(200, durationMs);
    const startedAt = Date.now();
    this.sleepFadeMultiplier = 1;
    this.sleepFadeCompletedPaused = false;

    this.sleepFadeTimer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const progress = clamp(elapsed / safeDuration, 0, 1);
      this.sleepFadeMultiplier = 1 - progress;
      this.applyOutputVolumes();
      if (progress >= 1) {
        if (this.sleepFadeTimer !== null) {
          clearInterval(this.sleepFadeTimer);
          this.sleepFadeTimer = null;
        }
        // Pause while output multiplier is 0 so there is zero audible volume pop,
        // then restore multiplier to 1 for the next user play/resume.
        if (this.currentMode === 'procedural') {
          this.pauseProceduralKeepalive();
          if (this.audioCtx && this.audioCtx.state === 'running') {
            void this.audioCtx.suspend();
          }
        } else if (this.currentMode === 'offline') {
          if (this.offlineAudioEl) {
            this.offlineAudioEl.pause();
          }
          if (this.audioCtx && this.audioCtx.state === 'running') {
            void this.audioCtx.suspend();
          }
        } else {
          if (this.currentMode === 'idle') {
            this.pauseProceduralKeepalive();
          }
          if (this.activeHtml5UsesCors && this.corsAudioEl) {
            this.corsAudioEl.pause();
          } else if (this.audioEl) {
            this.audioEl.pause();
          }
          if (this.overlayGenerators.length > 0 && this.audioCtx && this.audioCtx.state === 'running') {
            void this.audioCtx.suspend();
          }
        }
        this.sleepFadeCompletedPaused = true;
        this.sleepFadeMultiplier = 1;
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
        });
      }
    }, FADE_TICK_MS);
  }

  public cancelSleepFadeOut(): void {
    if (this.sleepFadeTimer !== null) {
      clearInterval(this.sleepFadeTimer);
      this.sleepFadeTimer = null;
    }
    if (this.sleepFadeMultiplier !== 1) {
      this.sleepFadeMultiplier = 1;
      this.applyOutputVolumes();
    }
  }

  /**
   * Starts playback softly at 0 volume and smoothly ramps master gain up to
   * `targetVolumeNormalized` (0..1) over `durationMs` using `computeSunriseFadeGain`.
   * Cancels cleanly if the user pauses, stops, mutes, or changes volume manually.
   */
  public startSunriseFadeIn(targetVolumeNormalized: number, durationMs: number): void {
    this.cancelSleepFadeOut();
    this.cancelSunriseFadeIn();

    const target = clamp(
      Number.isFinite(targetVolumeNormalized) ? targetVolumeNormalized : 0.7,
      0,
      1,
    );
    const safeDurationMs = Math.max(0, Number.isFinite(durationMs) ? durationMs : 0);
    this.muted = false;

    if (safeDurationMs <= 0) {
      this.volume = target;
      this.applyOutputVolumes();
      this.updateState({ volume: target, muted: false });
      return;
    }

    this.volume = 0;
    if (this.masterGain && this.audioCtx) {
      if (typeof this.masterGain.gain.cancelScheduledValues === 'function') {
        this.masterGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
      }
      if (typeof this.masterGain.gain.setValueAtTime === 'function') {
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        this.masterGain.gain.value = 0;
      }
    }
    this.applyOutputVolumes();
    this.updateState({ volume: 0, muted: false });

    const startedAt = Date.now();
    this.sunriseFadeTimer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextVol = computeSunriseFadeGain(elapsed, safeDurationMs, target);
      this.isApplyingSunriseStep = true;
      this.volume = nextVol;
      this.applyOutputVolumes();
      this.updateState({ volume: nextVol });
      this.isApplyingSunriseStep = false;

      if (elapsed >= safeDurationMs && this.sunriseFadeTimer !== null) {
        clearInterval(this.sunriseFadeTimer);
        this.sunriseFadeTimer = null;
      }
    }, FADE_TICK_MS);
  }

  public cancelSunriseFadeIn(): void {
    if (this.sunriseFadeTimer !== null) {
      clearInterval(this.sunriseFadeTimer);
      this.sunriseFadeTimer = null;
    }
  }

  public isSunriseFadeActive(): boolean {
    return this.sunriseFadeTimer !== null;
  }

  public armAlarmFallback(
    fallbackSoundscapeId: SoundscapeId = 'mountain-creek',
    onFallback?: (fallbackStation: Station) => void,
  ): void {
    this.alarmFallbackSoundscapeId = VALID_SOUNDSCAPE_IDS.has(fallbackSoundscapeId)
      ? fallbackSoundscapeId
      : 'mountain-creek';
    this.alarmFallbackHandler = onFallback ?? null;
  }

  public disarmAlarmFallback(): void {
    this.alarmFallbackSoundscapeId = null;
    this.alarmFallbackHandler = null;
  }

  private resolveProceduralFallbackStation(soundscapeId: SoundscapeId): Station {
    const soundscapes = getSoundscapeStations();
    return (
      soundscapes.find((s) => s.id === `soundscape:${soundscapeId}` || s.remoteId === soundscapeId) ??
      soundscapes.find((s) => s.id === 'soundscape:mountain-creek') ??
      soundscapes[0]!
    );
  }

  private async activateAlarmFallbackNow(): Promise<{ usedFallback: boolean; station: Station }> {
    const fallbackId = this.alarmFallbackSoundscapeId ?? 'mountain-creek';
    const callback = this.alarmFallbackHandler;
    this.disarmAlarmFallback();

    const fallbackStation = this.resolveProceduralFallbackStation(fallbackId);
    this.isTriggeringAlarmFallback = true;
    try {
      await this.playStation(fallbackStation);
    } finally {
      this.isTriggeringAlarmFallback = false;
    }
    callback?.(fallbackStation);
    return { usedFallback: true, station: fallbackStation };
  }

  /**
   * Triggers wake-up alarm playback with sunrise fade-in and automatic 0-MB procedural
   * Web Audio fallback whenever `navigator.onLine === false` or the live radio stream fails.
   */
  public async playWakeAlarmStation(
    station: Station,
    options?: {
      fallbackSoundscapeId?: SoundscapeId;
      targetVolumeNormalized?: number;
      fadeDurationMs?: number;
      onFallback?: (fallbackStation: Station) => void;
    },
  ): Promise<{ usedFallback: boolean; station: Station }> {
    const fallbackId: SoundscapeId =
      options?.fallbackSoundscapeId && VALID_SOUNDSCAPE_IDS.has(options.fallbackSoundscapeId)
        ? options.fallbackSoundscapeId
        : 'mountain-creek';
    const targetVolume = clamp(options?.targetVolumeNormalized ?? 0.7, 0, 1);
    const fadeDurationMs = Math.max(0, options?.fadeDurationMs ?? 180_000);

    const isProcedural =
      station.providerId === 'soundscape' ||
      station.streams.some((endpoint) => endpoint.protocol === 'procedural');
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

    this.cancelStationCrossfade();
    this.startSunriseFadeIn(targetVolume, fadeDurationMs);

    if (!isProcedural && (isOffline || station.streams.length === 0)) {
      this.disarmAlarmFallback();
      const fallbackStation = this.resolveProceduralFallbackStation(fallbackId);
      await this.playStation(fallbackStation);
      options?.onFallback?.(fallbackStation);
      return { usedFallback: true, station: fallbackStation };
    }

    if (isProcedural) {
      this.disarmAlarmFallback();
      await this.playStation(station);
      return { usedFallback: false, station };
    }

    this.armAlarmFallback(fallbackId, options?.onFallback);
    try {
      await this.playStation(station);
    } catch {
      return this.activateAlarmFallbackNow();
    }

    if (this.state.status === 'error') {
      return this.activateAlarmFallbackNow();
    }

    return { usedFallback: false, station };
  }

  public getActiveEndpoint(): StreamEndpoint | null {
    return this.activeEndpoint;
  }

  /**
   * Synthesizes a gentle, warm ~2.5s Tibetan singing bowl harmonic bell
   * (modal sine partials + soft exponential envelope) via Web Audio API
   * for non-jarring Pomodoro phase transitions — 100% offline (0 MB).
   */
  public playSingingBowlChime(): boolean {
    if (this.muted) return false;
    const ctx = this.ensureDspGraph();
    if (!ctx) return false;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => {});
    }
    const destination = this.masterGain ?? ctx.destination;
    return synthesizeSingingBowlChime(ctx, destination, 1);
  }

  /**
   * Synthesizes a short, authentic retro FM/SW analog tuning static + soft carrier
   * sweep via Web Audio API (bandpass-filtered white noise + quick sine sweep,
   * low non-jarring volume ~0.12, clean stop/disconnect after durationMs).
   * 100% offline & zero external audio files.
   */
  public playAnalogTunerBurst(durationMs = ANALOG_TUNER_DEFAULT_DURATION_MS): boolean {
    if (this.muted) return false;
    const ctx = this.ensureDspGraph();
    if (!ctx) return false;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => {});
    }
    const destination = this.masterGain ?? ctx.destination;
    return synthesizeAnalogTunerBurst(ctx, destination, durationMs);
  }

  public destroy(): void {
    this.stop();
    this.stopOverlay();
    this.destroyProceduralKeepalive();
    this.lastMediaSessionMetadata = null;
    this.clearRecoveryTimers();

    if (
      typeof document !== 'undefined' &&
      this.visibilityChangeHandler &&
      typeof document.removeEventListener === 'function'
    ) {
      document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
    }
    this.visibilityChangeHandler = null;

    if (
      typeof window !== 'undefined' &&
      this.onlineHandler &&
      typeof window.removeEventListener === 'function'
    ) {
      window.removeEventListener('online', this.onlineHandler);
    }
    this.onlineHandler = null;
    this.lifecycleListenersAttached = false;

    if (this.audioCtx) {
      if (
        this.audioCtxStateChangeHandler &&
        typeof this.audioCtx.removeEventListener === 'function'
      ) {
        this.audioCtx.removeEventListener('statechange', this.audioCtxStateChangeHandler);
      }
      this.audioCtxStateChangeHandler = null;
      void this.audioCtx.close();
      this.audioCtx = null;
    }
    const dspNodes: Array<AudioNode | null> = [
      this.crossfeedSplitterNode,
      this.crossfeedMergerNode,
      this.crossfeedDirectLeftGain,
      this.crossfeedDirectRightGain,
      this.crossfeedLeftGain,
      this.crossfeedRightGain,
      this.crossfeedLeftDelay,
      this.crossfeedRightDelay,
      this.crossfeedLeftLpf,
      this.crossfeedRightLpf,
      this.tubeWarmthNode,
      this.warmthLowShelfNode,
      this.warmthHighShelfNode,
      this.dspOutputGain,
      this.analyserTapGain,
    ];
    for (const node of dspNodes) {
      try {
        node?.disconnect?.();
      } catch {
        // Ignore already-disconnected DSP nodes in mocked or closed AudioContexts.
      }
    }
    this.crossfeedSplitterNode = null;
    this.crossfeedMergerNode = null;
    this.crossfeedDirectLeftGain = null;
    this.crossfeedDirectRightGain = null;
    this.crossfeedLeftGain = null;
    this.crossfeedRightGain = null;
    this.crossfeedLeftDelay = null;
    this.crossfeedRightDelay = null;
    this.crossfeedLeftLpf = null;
    this.crossfeedRightLpf = null;
    this.tubeWarmthNode = null;
    this.warmthLowShelfNode = null;
    this.warmthHighShelfNode = null;
    this.warmthTailNode = null;
    this.eqHeadFilter = null;
    this.eqTailFilter = null;
    this.dspOutputGain = null;
    this.analyserTapGain = null;
    this.analyserTapConnected = false;
    this.dspWiredState = null;
    this.preampGain = null;
    this.primarySoundscapeGain = null;
    this.bridgeSoundscapeGain = null;
    this.corsStreamGain = null;
    this.corsMediaSourceNode = null;
    this.corsAudioEl = null;
    this.activeHtml5UsesCors = false;
    this.activePlayEndpoint = null;
    this.overlayGain = null;
    this.offlineMediaSourceNode = null;
    this.offlineAudioEl = null;
    this.analyser = null;
    this.fftBuffer = null;
    this.masterGain = null;
    this.eqFilters.clear();
    this.listeners.clear();
  }

  public dispose(): void {
    this.destroy();
  }
}

let singletonEngine: WebAudioEngine | null = null;

export function getWebAudioEngine(): WebAudioEngine {
  if (!singletonEngine) {
    singletonEngine = new WebAudioEngine();
  }
  return singletonEngine;
}

export function getWebAudioFrequencyData(): Uint8Array | null {
  const engine = getWebAudioEngine();
  if (typeof engine.getLiveFrequencyData === 'function') {
    return engine.getLiveFrequencyData();
  }
  if (typeof engine.getFrequencyData === 'function') {
    const data = engine.getFrequencyData();
    return data && data.length > 0 ? data : null;
  }
  return null;
}

const SINGING_BOWL_FUNDAMENTAL_HZ = 261.63;
const SINGING_BOWL_PARTIALS: readonly {
  ratio: number;
  amp: number;
  decaySec: number;
}[] = [
  { ratio: 1.0, amp: 0.16, decaySec: 2.5 },
  { ratio: 1.004, amp: 0.11, decaySec: 2.4 },
  { ratio: 2.756, amp: 0.055, decaySec: 1.55 },
  { ratio: 5.404, amp: 0.02, decaySec: 0.85 },
];

function synthesizeSingingBowlChime(
  ctx: AudioContext,
  destination: AudioNode,
  gainMultiplier = 1,
): boolean {
  if (typeof ctx.createOscillator !== 'function' || typeof ctx.createGain !== 'function') {
    return false;
  }
  const now =
    typeof ctx.currentTime === 'number' && Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  const bowlBus = ctx.createGain();
  bowlBus.gain.value = clamp(gainMultiplier, 0, 1);
  bowlBus.connect(destination);

  let longestOsc: OscillatorNode | null = null;
  let maxDecay = 0;

  for (const partial of SINGING_BOWL_PARTIALS) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const freq = SINGING_BOWL_FUNDAMENTAL_HZ * partial.ratio;
    if (typeof osc.frequency?.setValueAtTime === 'function') {
      osc.frequency.setValueAtTime(freq, now);
    } else if (osc.frequency) {
      osc.frequency.value = freq;
    }

    const env = ctx.createGain();
    const peak = Math.max(0.0002, partial.amp);
    if (typeof env.gain?.setValueAtTime === 'function') {
      env.gain.setValueAtTime(0.0001, now);
    } else if (env.gain) {
      env.gain.value = 0.0001;
    }
    if (typeof env.gain?.linearRampToValueAtTime === 'function') {
      env.gain.linearRampToValueAtTime(peak, now + 0.035);
    } else if (env.gain) {
      env.gain.value = peak;
    }
    if (typeof env.gain?.exponentialRampToValueAtTime === 'function') {
      env.gain.exponentialRampToValueAtTime(0.0001, now + partial.decaySec);
    }

    osc.connect(env);
    env.connect(bowlBus);
    osc.start(now);
    osc.stop(now + partial.decaySec + 0.05);

    if (partial.decaySec > maxDecay) {
      maxDecay = partial.decaySec;
      longestOsc = osc;
    }
  }

  if (longestOsc) {
    longestOsc.onended = () => {
      try {
        bowlBus.disconnect();
      } catch {
        // Ignore already-disconnected chime bus.
      }
    };
  }

  return true;
}

export function playSingingBowlChime(
  customCtx?: AudioContext | null,
  destination?: AudioNode | null,
): boolean {
  if (customCtx === null) {
    return false;
  }
  if (customCtx !== undefined) {
    return synthesizeSingingBowlChime(customCtx, destination ?? customCtx.destination, 1);
  }
  const engine = getWebAudioEngine();
  if (typeof engine.playSingingBowlChime === 'function') {
    return engine.playSingingBowlChime();
  }
  return false;
}

const ANALOG_TUNER_STATIC_PEAK_GAIN = 0.12;
const ANALOG_TUNER_CARRIER_PEAK_GAIN = 0.025;

function synthesizeAnalogTunerBurst(
  ctx: AudioContext,
  destination: AudioNode,
  durationMs = ANALOG_TUNER_DEFAULT_DURATION_MS,
): boolean {
  if (
    typeof ctx.createBuffer !== 'function' ||
    typeof ctx.createBufferSource !== 'function' ||
    typeof ctx.createBiquadFilter !== 'function' ||
    typeof ctx.createOscillator !== 'function' ||
    typeof ctx.createGain !== 'function'
  ) {
    return false;
  }

  const spec = computeAnalogTunerSweepSpec(durationMs);
  const safeDurationMs = spec.durationMs;
  const durationSec = spec.durationSec;
  const now =
    typeof ctx.currentTime === 'number' && Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  const sampleRate =
    typeof ctx.sampleRate === 'number' && Number.isFinite(ctx.sampleRate) && ctx.sampleRate > 0
      ? ctx.sampleRate
      : 44100;

  const frameCount = Math.max(64, Math.ceil(sampleRate * (durationSec + 0.03)));
  const noiseBuffer = ctx.createBuffer(1, frameCount, sampleRate);
  const channelData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < channelData.length; i += 1) {
    // Subtle analog IF crackle envelope + 8ms mechanical detent dial-click impulse
    const t = i / sampleRate;
    const dialFlutter = 0.78 + 0.22 * Math.sin(2 * Math.PI * 23 * t);
    const staticSample = (Math.random() * 2 - 1) * dialFlutter;
    if (t < spec.clickDurationSec) {
      const clickEnv = Math.exp(-t / (spec.clickDurationSec * 0.25));
      const detentClick = clickEnv * 0.45 * Math.sin(2 * Math.PI * 1900 * t);
      channelData[i] = Math.max(-1, Math.min(1, staticSample + detentClick));
    } else {
      channelData[i] = staticSample;
    }
  }

  const burstBus = ctx.createGain();
  burstBus.gain.value = 1;
  burstBus.connect(destination);

  // 1. Bandpass-filtered white noise (retro FM/SW analog tuning static)
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  if (typeof bandpass.Q?.setValueAtTime === 'function') {
    bandpass.Q.setValueAtTime(spec.bandpassQ, now);
  } else if (bandpass.Q) {
    bandpass.Q.value = spec.bandpassQ;
  }
  if (typeof bandpass.frequency?.setValueAtTime === 'function') {
    bandpass.frequency.setValueAtTime(spec.bandpassStartHz, now);
  } else if (bandpass.frequency) {
    bandpass.frequency.value = spec.bandpassStartHz;
  }
  if (typeof bandpass.frequency?.linearRampToValueAtTime === 'function') {
    bandpass.frequency.linearRampToValueAtTime(spec.bandpassPeakHz, now + durationSec * 0.55);
    bandpass.frequency.linearRampToValueAtTime(spec.bandpassEndHz, now + durationSec);
  }

  const noiseGain = ctx.createGain();
  const attackSec = Math.min(0.028, durationSec * 0.18);
  if (typeof noiseGain.gain?.setValueAtTime === 'function') {
    noiseGain.gain.setValueAtTime(0.0001, now);
  } else if (noiseGain.gain) {
    noiseGain.gain.value = 0.0001;
  }
  if (typeof noiseGain.gain?.linearRampToValueAtTime === 'function') {
    noiseGain.gain.linearRampToValueAtTime(spec.staticPeakGain, now + attackSec);
    noiseGain.gain.linearRampToValueAtTime(
      spec.staticPeakGain * 0.75,
      now + durationSec * 0.68,
    );
  } else if (noiseGain.gain) {
    noiseGain.gain.value = spec.staticPeakGain;
  }
  if (typeof noiseGain.gain?.exponentialRampToValueAtTime === 'function') {
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  } else if (typeof noiseGain.gain?.linearRampToValueAtTime === 'function') {
    noiseGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
  }

  noiseSource.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(burstBus);

  // 2. Soft heterodyne sine carrier sweep across the dial
  const carrierOsc = ctx.createOscillator();
  carrierOsc.type = 'sine';
  if (typeof carrierOsc.frequency?.setValueAtTime === 'function') {
    carrierOsc.frequency.setValueAtTime(spec.carrierStartHz, now);
  } else if (carrierOsc.frequency) {
    carrierOsc.frequency.value = spec.carrierStartHz;
  }
  if (typeof carrierOsc.frequency?.exponentialRampToValueAtTime === 'function') {
    carrierOsc.frequency.exponentialRampToValueAtTime(spec.carrierDipHz, now + durationSec * 0.62);
    carrierOsc.frequency.exponentialRampToValueAtTime(spec.carrierEndHz, now + durationSec);
  } else if (typeof carrierOsc.frequency?.linearRampToValueAtTime === 'function') {
    carrierOsc.frequency.linearRampToValueAtTime(spec.carrierDipHz, now + durationSec * 0.62);
    carrierOsc.frequency.linearRampToValueAtTime(spec.carrierEndHz, now + durationSec);
  }

  const carrierGain = ctx.createGain();
  if (typeof carrierGain.gain?.setValueAtTime === 'function') {
    carrierGain.gain.setValueAtTime(0.0001, now);
  } else if (carrierGain.gain) {
    carrierGain.gain.value = 0.0001;
  }
  if (typeof carrierGain.gain?.linearRampToValueAtTime === 'function') {
    carrierGain.gain.linearRampToValueAtTime(
      spec.carrierPeakGain,
      now + durationSec * 0.25,
    );
  } else if (carrierGain.gain) {
    carrierGain.gain.value = spec.carrierPeakGain;
  }
  if (typeof carrierGain.gain?.exponentialRampToValueAtTime === 'function') {
    carrierGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  } else if (typeof carrierGain.gain?.linearRampToValueAtTime === 'function') {
    carrierGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
  }

  carrierOsc.connect(carrierGain);
  carrierGain.connect(burstBus);

  noiseSource.start(now);
  noiseSource.stop(now + durationSec);
  carrierOsc.start(now);
  carrierOsc.stop(now + durationSec);

  let cleanedUp = false;
  let endedCount = 0;
  let cleanupTimer: ReturnType<typeof setTimeout> | null = null;

  const cleanupNodes = (): void => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (cleanupTimer !== null) {
      clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    const nodesToDisconnect: Array<{ disconnect?: () => void }> = [
      noiseSource,
      bandpass,
      noiseGain,
      carrierOsc,
      carrierGain,
      burstBus,
    ];
    for (const node of nodesToDisconnect) {
      try {
        node.disconnect?.();
      } catch {
        // Ignore already-disconnected nodes.
      }
    }
  };

  const handleNodeEnded = (): void => {
    endedCount += 1;
    if (endedCount >= 2) {
      cleanupNodes();
    }
  };

  noiseSource.onended = handleNodeEnded;
  carrierOsc.onended = handleNodeEnded;
  cleanupTimer = setTimeout(cleanupNodes, Math.ceil(safeDurationMs) + 25);

  return true;
}

export function playAnalogTunerBurst(
  durationMs = ANALOG_TUNER_DEFAULT_DURATION_MS,
  customCtx?: AudioContext | null,
  destination?: AudioNode | null,
): boolean {
  if (customCtx === null) {
    return false;
  }
  if (customCtx !== undefined) {
    return synthesizeAnalogTunerBurst(
      customCtx,
      destination ?? customCtx.destination,
      durationMs,
    );
  }
  const engine = getWebAudioEngine();
  if (typeof engine.playAnalogTunerBurst === 'function') {
    return engine.playAnalogTunerBurst(durationMs);
  }
  return false;
}
