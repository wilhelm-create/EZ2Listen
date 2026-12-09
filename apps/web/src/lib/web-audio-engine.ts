import Hls from 'hls.js';
import {
  BUILTIN_EQ_PRESETS,
  EQ_BAND_FREQUENCIES,
  SoundscapeGenerator,
  type EqBandGain,
  type SoundscapeId,
  type Station,
  type StreamEndpoint,
  type StreamTelemetry,
} from '@ez2listen/core';

export interface WebAudioEngineState {
  status: StreamTelemetry['status'];
  isPlaying: boolean;
  isBuffering: boolean;
  dspActive: boolean;
  adShieldActive: boolean;
  adShieldReason?: string;
  activeStationId: string | null;
  activeStreamUrl: string | null;
  volume: number;
  muted: boolean;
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

const VALID_SOUNDSCAPE_IDS: ReadonlySet<SoundscapeId> = new Set<SoundscapeId>([
  'brown-noise',
  'pink-noise',
  'cabin-flight',
  'mountain-creek',
  'soft-rain',
  'ocean-waves',
  'warm-fireplace',
  'binaural-40hz',
]);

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
const DEFAULT_SLEEP_FADE_MS = 10_000;
const FADE_TICK_MS = 40;
const ANALYSER_FFT_SIZE = 256;
const DEFAULT_BIN_COUNT = ANALYSER_FFT_SIZE / 2;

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

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithWebkitAudio;
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class WebAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private offlineAudioEl: HTMLAudioElement | null = null;
  private offlineObjectUrl: string | null = null;
  private offlineMediaSourceNode: MediaElementAudioSourceNode | null = null;
  private offlineEndedCallback: (() => void) | null = null;
  private previewAudioEl: HTMLAudioElement | null = null;
  private hls: Hls | null = null;

  private audioCtx: AudioContext | null = null;
  private preampGain: GainNode | null = null;
  private eqFilters: Map<EqBandGain['frequencyHz'], BiquadFilterNode> = new Map();
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;

  private primarySoundscapeGain: GainNode | null = null;
  private primarySoundscape: SoundscapeGenerator | null = null;

  private bridgeSoundscapeGain: GainNode | null = null;
  private bridgeSoundscape: SoundscapeGenerator | null = null;

  private bridgeFadeTimer: ReturnType<typeof setInterval> | null = null;
  private bridgeCleanupTimer: ReturnType<typeof setTimeout> | null = null;
  private sleepFadeTimer: ReturnType<typeof setInterval> | null = null;

  private activeStation: Station | null = null;
  private activeEndpoint: StreamEndpoint | null = null;
  private currentMode: 'idle' | 'procedural' | 'html5' | 'hls' | 'offline' = 'idle';

  private eqBands: EqBandGain[] = (BUILTIN_EQ_PRESETS[0]?.bands ?? []).map((b) => ({ ...b }));
  private preampDb = 0;

  private volume = 0.85;
  private muted = false;
  private duckMultiplier = 1;
  private bridgeAudioMultiplier = 1;
  private sleepFadeMultiplier = 1;
  private sleepFadeCompletedPaused = false;
  private mainWasPlayingBeforePreview = false;
  private mediaSessionNavHandlers: MediaSessionNavigationHandlers = {};
  private mediaSessionHandlersWired = false;

  private listeners: Set<WebAudioEngineListener> = new Set();

  private state: WebAudioEngineState = {
    status: 'idle',
    isPlaying: false,
    isBuffering: false,
    dspActive: false,
    adShieldActive: false,
    activeStationId: null,
    activeStreamUrl: null,
    volume: 0.85,
    muted: false,
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  };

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
  }

  private getEffectiveBaseVolume(): number {
    if (this.muted) return 0;
    return clamp(this.volume * this.duckMultiplier * this.sleepFadeMultiplier, 0, 1);
  }

  private applyOutputVolumes(): void {
    const base = this.getEffectiveBaseVolume();
    if (this.audioEl) {
      this.audioEl.volume = clamp(base * this.bridgeAudioMultiplier, 0, 1);
      this.audioEl.muted = this.muted;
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
      this.masterGain.gain.setTargetAtTime(base, this.audioCtx.currentTime, 0.02);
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
      if (this.currentMode === 'html5' || this.currentMode === 'hls') {
        this.updateState({
          status: 'playing',
          isPlaying: true,
          isBuffering: false,
          errorMessage: undefined,
        });
      }
    });

    el.addEventListener('waiting', () => {
      if (this.currentMode === 'html5' || this.currentMode === 'hls') {
        this.updateState({
          status: 'buffering',
          isBuffering: true,
        });
      }
    });

    el.addEventListener('pause', () => {
      if (this.currentMode === 'html5' || this.currentMode === 'hls') {
        this.updateState({
          status: 'paused',
          isPlaying: false,
          isBuffering: false,
        });
      }
    });

    el.addEventListener('error', () => {
      if (this.currentMode === 'html5' || this.currentMode === 'hls') {
        this.updateState({
          status: 'error',
          isPlaying: false,
          isBuffering: false,
          errorMessage: 'Stream playback error. Try another stream or station.',
        });
      }
    });

    this.audioEl = el;
    return el;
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

    const ctx = new AudioCtxCtor();
    const preamp = ctx.createGain();
    preamp.gain.value = dbToLinear(this.preampDb);

    const primaryGain = ctx.createGain();
    primaryGain.gain.value = 1;
    primaryGain.connect(preamp);

    const bridgeGain = ctx.createGain();
    bridgeGain.gain.value = 0;
    bridgeGain.connect(preamp);

    let prevNode: AudioNode = preamp;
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

      prevNode.connect(filter);
      prevNode = filter;
      this.eqFilters.set(freq, filter);
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = ANALYSER_FFT_SIZE;
    analyser.smoothingTimeConstant = 0.8;

    const master = ctx.createGain();
    master.gain.value = this.getEffectiveBaseVolume();

    prevNode.connect(analyser);
    analyser.connect(master);
    master.connect(ctx.destination);

    this.audioCtx = ctx;
    this.preampGain = preamp;
    this.primarySoundscapeGain = primaryGain;
    this.bridgeSoundscapeGain = bridgeGain;
    this.analyser = analyser;
    this.masterGain = master;

    return ctx;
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
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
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

  public async playStation(station: Station, endpointIndex = 0): Promise<void> {
    this.cancelSleepFadeOut();
    this.stopPreview();
    this.stopBridgeSoundscapeImmediate();
    this.stopOfflinePlayback();

    const endpoint = station.streams[endpointIndex] ?? station.streams[0];
    if (!endpoint) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        errorMessage: 'Selected station has no playable stream endpoints.',
      });
      return;
    }

    this.activeStation = station;
    this.activeEndpoint = endpoint;
    this.sleepFadeMultiplier = 1;
    this.sleepFadeCompletedPaused = false;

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
      if (ctx && this.primarySoundscapeGain) {
        if (ctx.state === 'suspended') {
          try {
            await ctx.resume();
          } catch {
            // Browser autoplay policy may suspend until gesture.
          }
        }
        this.primarySoundscapeGain.gain.cancelScheduledValues(ctx.currentTime);
        this.primarySoundscapeGain.gain.setValueAtTime(1, ctx.currentTime);
        const generator = new SoundscapeGenerator();
        generator.start(soundscapeId, ctx, this.primarySoundscapeGain);
        this.primarySoundscape = generator;
      }

      this.applyOutputVolumes();
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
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

    // External direct HTTPS or HLS stream — NEVER set crossOrigin or createMediaElementSource
    this.stopPrimarySoundscape();
    this.destroyHls();

    this.updateState({
      status: 'connecting',
      isPlaying: false,
      isBuffering: true,
      dspActive: false,
      adShieldActive: false,
      adShieldReason: undefined,
      activeStationId: station.id,
      activeStreamUrl: endpoint.url,
      currentTimeSec: 0,
      durationSec: 0,
      errorMessage: undefined,
    });

    const el = this.ensureAudioElement();
    if (!el) {
      // Non-browser environment (e.g. SSR/unit test without Audio)
      this.currentMode = endpoint.protocol === 'hls' ? 'hls' : 'html5';
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        dspActive: false,
      });
      return;
    }

    const isHlsStream =
      endpoint.protocol === 'hls' || endpoint.url.toLowerCase().includes('.m3u8');

    if (isHlsStream && Hls.isSupported()) {
      this.currentMode = 'hls';
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      this.hls = hls;
      hls.loadSource(endpoint.url);
      hls.attachMedia(el);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        void el.play().catch((err: unknown) => {
          this.updateState({
            status: 'error',
            isPlaying: false,
            isBuffering: false,
            errorMessage: err instanceof Error ? err.message : 'Unable to start HLS playback.',
          });
        });
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          this.updateState({
            status: 'error',
            isPlaying: false,
            isBuffering: false,
            errorMessage: `HLS stream error (${data.details})`,
          });
        }
      });
      this.applyOutputVolumes();
      return;
    }

    this.currentMode = 'html5';
    el.src = endpoint.url;
    this.applyOutputVolumes();
    try {
      await el.play();
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
        dspActive: false,
        errorMessage: undefined,
      });
    } catch (err: unknown) {
      this.updateState({
        status: 'error',
        isPlaying: false,
        isBuffering: false,
        errorMessage: err instanceof Error ? err.message : 'Playback blocked or stream unreachable.',
      });
    }
  }

  public async playOfflineBlob(
    blob: Blob,
    meta: MediaSessionMetadataInput,
    callbacks?: { onEnded?: () => void },
  ): Promise<void> {
    this.cancelSleepFadeOut();
    this.stopPreview();
    this.stopBridgeSoundscapeImmediate();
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
        if (ctx.state === 'suspended') {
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

  public pause(): void {
    this.cancelSleepFadeOut();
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

    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.state.adShieldActive && this.audioCtx && this.audioCtx.state === 'running') {
      void this.audioCtx.suspend();
    }
    this.updateState({
      status: 'paused',
      isPlaying: false,
      isBuffering: false,
    });
  }

  public async resume(): Promise<void> {
    this.cancelSleepFadeOut();
    if (this.sleepFadeCompletedPaused) {
      this.sleepFadeMultiplier = 1;
      this.sleepFadeCompletedPaused = false;
    }
    this.applyOutputVolumes();

    if (this.currentMode === 'offline') {
      if (this.audioCtx && this.audioCtx.state === 'suspended' && this.offlineMediaSourceNode) {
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
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      } else if (!this.primarySoundscape) {
        await this.playStation(this.activeStation);
        return;
      }
      this.updateState({
        status: 'playing',
        isPlaying: true,
        isBuffering: false,
      });
      return;
    }

    if (this.state.adShieldActive && this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }

    if (this.audioEl) {
      try {
        await this.audioEl.play();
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
          errorMessage: err instanceof Error ? err.message : 'Unable to resume playback.',
        });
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
    this.cancelSleepFadeOut();
    this.stopPreview();
    this.stopBridgeSoundscapeImmediate();
    this.stopPrimarySoundscape();
    this.stopHtml5Stream();
    this.stopOfflinePlayback();
    this.currentMode = 'idle';
    this.activeStation = null;
    this.activeEndpoint = null;
    this.updateState({
      status: 'idle',
      isPlaying: false,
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
    if (ctx && this.bridgeSoundscapeGain) {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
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
    }

    const startMult = this.bridgeAudioMultiplier;
    const startTime = Date.now();
    this.bridgeFadeTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = clamp(elapsed / AD_BRIDGE_FADE_MS, 0, 1);
      this.bridgeAudioMultiplier = startMult * (1 - progress);
      this.applyOutputVolumes();
      if (progress >= 1 && this.bridgeFadeTimer !== null) {
        clearInterval(this.bridgeFadeTimer);
        this.bridgeFadeTimer = null;
      }
    }, FADE_TICK_MS);

    this.updateState({
      adShieldActive: true,
      adShieldReason: reason,
      dspActive: true,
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

    this.updateState({
      adShieldActive: false,
      adShieldReason: undefined,
      dspActive: this.currentMode === 'procedural',
    });
  }

  public async playPreview(previewUrl: string): Promise<void> {
    this.stopPreview();
    if (!previewUrl) return;

    this.mainWasPlayingBeforePreview = this.state.isPlaying;
    if (this.mainWasPlayingBeforePreview) {
      this.duckMultiplier = 0.08;
      this.applyOutputVolumes();
    }

    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.updateState({ isPreviewPlaying: true });
      return;
    }

    const preview = new Audio();
    preview.preload = 'auto';
    preview.volume = this.muted ? 0 : this.volume;
    preview.src = previewUrl;

    preview.addEventListener('ended', () => {
      this.stopPreview();
    });

    preview.addEventListener('error', () => {
      this.stopPreview();
    });

    this.previewAudioEl = preview;
    this.updateState({ isPreviewPlaying: true });

    try {
      await preview.play();
    } catch {
      this.stopPreview();
    }
  }

  public stopPreview(): void {
    if (this.previewAudioEl) {
      this.previewAudioEl.pause();
      this.previewAudioEl.removeAttribute('src');
      this.previewAudioEl.load();
      this.previewAudioEl = null;
    }
    this.duckMultiplier = 1;
    this.mainWasPlayingBeforePreview = false;
    this.applyOutputVolumes();
    if (this.state.isPreviewPlaying) {
      this.updateState({ isPreviewPlaying: false });
    }
  }

  public isPreviewPlaying(): boolean {
    return this.state.isPreviewPlaying;
  }

  public setVolume(volume: number): void {
    const next = clamp(volume, 0, 1);
    this.volume = next;
    if (this.previewAudioEl) {
      this.previewAudioEl.volume = this.muted ? 0 : next;
    }
    this.applyOutputVolumes();
    this.updateState({ volume: next });
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.previewAudioEl) {
      this.previewAudioEl.muted = muted;
      this.previewAudioEl.volume = muted ? 0 : this.volume;
    }
    this.applyOutputVolumes();
    this.updateState({ muted });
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
  }

  public getFrequencyData(): Uint8Array {
    if (this.analyser && this.state.dspActive && this.state.isPlaying) {
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(data);
      return data;
    }
    return new Uint8Array(DEFAULT_BIN_COUNT);
  }

  public startSleepFadeOut(durationMs = DEFAULT_SLEEP_FADE_MS): void {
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
          if (this.audioCtx && this.audioCtx.state === 'running') {
            void this.audioCtx.suspend();
          }
        } else if (this.currentMode === 'offline') {
          if (this.offlineAudioEl) {
            this.offlineAudioEl.pause();
          }
        } else if (this.audioEl) {
          this.audioEl.pause();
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

  public getActiveEndpoint(): StreamEndpoint | null {
    return this.activeEndpoint;
  }

  public destroy(): void {
    this.stop();
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
    this.preampGain = null;
    this.primarySoundscapeGain = null;
    this.bridgeSoundscapeGain = null;
    this.offlineMediaSourceNode = null;
    this.offlineAudioEl = null;
    this.analyser = null;
    this.masterGain = null;
    this.eqFilters.clear();
    this.listeners.clear();
  }
}

let singletonEngine: WebAudioEngine | null = null;

export function getWebAudioEngine(): WebAudioEngine {
  if (!singletonEngine) {
    singletonEngine = new WebAudioEngine();
  }
  return singletonEngine;
}
