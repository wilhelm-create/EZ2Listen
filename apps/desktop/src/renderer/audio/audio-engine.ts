import Hls from 'hls.js';
import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_LPF_HZ,
  DEFAULT_TUBE_WARMTH_DRIVE,
  EQ_BAND_FREQUENCIES,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  SoundscapeGenerator,
  buildTubeWarmthCurve,
  computeCrossfeedGains,
  isSoundscapeId,
  type EqPreset,
  type SoundscapeId,
  type SoundscapeMixLayer,
  type Station,
  type StreamEndpoint,
} from '@ez2listen/core';

export interface DesktopAudioEngineState {
  isPlaying: boolean;
  isBuffering: boolean;
  adBridgeActive: boolean;
  adBridgeReason?: string;
  previewPlayingUrl: string | null;
  volume: number;
  muted: boolean;
  outputDeviceId: string;
  currentTimeSec: number;
  durationSec: number;
  overlayActive: boolean;
  overlayLayers: SoundscapeMixLayer[];
  overlayVolume: number;
}

type StateListener = (state: DesktopAudioEngineState) => void;
type EndedListener = () => void;

const BRIDGE_CROSSFADE_SECONDS = 1.2;

export class DesktopAudioEngine {
  private audioCtx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private previewEl: HTMLAudioElement | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private streamGain: GainNode | null = null;
  private bridgeGain: GainNode | null = null;
  private overlayGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private sleepGain: GainNode | null = null;
  private preampGain: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private crossfeedDirectLeftGain: GainNode | null = null;
  private crossfeedDirectRightGain: GainNode | null = null;
  private crossfeedLeftGain: GainNode | null = null;
  private crossfeedRightGain: GainNode | null = null;
  private crossfeedLeftDelay: DelayNode | null = null;
  private crossfeedRightDelay: DelayNode | null = null;
  private tubeWarmthNode: WaveShaperNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private frequencyBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));

  private hls: Hls | null = null;
  private soundscape = new SoundscapeGenerator();
  private bridgeSoundscape = new SoundscapeGenerator();
  private overlaySoundscape = new SoundscapeGenerator();

  private activeStation: Station | null = null;
  private activeSourceUrl: string | null = null;
  private activePlayOptions?: {
    localProxyUrl?: string;
    hlsProxyBaseUrl?: string;
    endpoint?: StreamEndpoint;
  };
  private activeMixLayers: SoundscapeMixLayer[] = [];
  private isProceduralActive = false;
  private isOfflinePack = false;
  private userPaused = false;
  private wasPlayingBeforePreview = false;
  private reconnectAttempt = 0;
  private currentStreamIndex = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private stallWatchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private hlsNetworkRetries = 0;
  private hlsMediaRetries = 0;
  private smartLoudnessEnabled = true;
  private headphoneCrossfeedEnabled = false;
  private tubeWarmthEnabled = false;
  private stationGainDb = 0;
  private crossfadeSeconds = BRIDGE_CROSSFADE_SECONDS;
  private pendingSeekSeconds: number | null = null;

  private state: DesktopAudioEngineState = {
    isPlaying: false,
    isBuffering: false,
    adBridgeActive: false,
    previewPlayingUrl: null,
    volume: 0.85,
    muted: false,
    outputDeviceId: 'default',
    currentTimeSec: 0,
    durationSec: 0,
    overlayActive: false,
    overlayLayers: [],
    overlayVolume: 0.35,
  };

  private listeners = new Set<StateListener>();
  private endedListeners = new Set<EndedListener>();

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  onEnded(listener: EndedListener): () => void {
    this.endedListeners.add(listener);
    return () => {
      this.endedListeners.delete(listener);
    };
  }

  getState(): DesktopAudioEngineState {
    return { ...this.state };
  }

  private emitState(): void {
    const snapshot = { ...this.state };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx) {
      const AudioCtxCtor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxCtor) return null;
      this.audioCtx = new AudioCtxCtor();
    }

    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }

    if (!this.audioEl) {
      const el = document.createElement('audio');
      // Local 127.0.0.1 stream proxy always serves Access-Control-Allow-Origin: *
      el.crossOrigin = 'anonymous';
      el.preload = 'none';
      el.addEventListener('playing', () => {
        this.clearRecoveryTimers();
        this.reconnectAttempt = 0;
        this.hlsNetworkRetries = 0;
        this.hlsMediaRetries = 0;
        this.userPaused = false;
        this.state.isPlaying = true;
        this.state.isBuffering = false;
        this.emitState();
      });
      el.addEventListener('waiting', () => {
        this.state.isBuffering = true;
        this.emitState();
        this.startStallWatchdog();
      });
      el.addEventListener('stalled', () => {
        if (!this.isOfflinePack && !this.isProceduralActive && !this.userPaused && this.activeStation) {
          this.state.isBuffering = true;
          this.emitState();
          this.startStallWatchdog();
        }
      });
      el.addEventListener('pause', () => {
        if (!this.isProceduralActive && !this.state.adBridgeActive) {
          this.state.isPlaying = false;
          this.state.isBuffering = false;
          this.emitState();
        }
      });
      el.addEventListener('error', () => {
        this.clearStallWatchdog();
        this.state.isBuffering = false;
        this.emitState();
        if (!this.isOfflinePack && !this.isProceduralActive && !this.userPaused && this.activeStation) {
          this.scheduleStreamRecovery('error');
        }
      });
      el.addEventListener('loadedmetadata', () => {
        const duration = Number.isFinite(el.duration) ? el.duration : 0;
        this.state.durationSec = duration;
        if (this.pendingSeekSeconds !== null) {
          const target = Math.max(0, duration > 0 ? Math.min(duration, this.pendingSeekSeconds) : this.pendingSeekSeconds);
          try {
            el.currentTime = target;
            this.state.currentTimeSec = el.currentTime;
          } catch {
            // Ignore seek before ready in non-DOM test environments
          }
          this.pendingSeekSeconds = null;
        }
        this.emitState();
      });
      el.addEventListener('timeupdate', () => {
        this.state.currentTimeSec = Number.isFinite(el.currentTime) ? el.currentTime : 0;
        this.state.durationSec = Number.isFinite(el.duration) ? el.duration : 0;
        this.emitState();
      });
      el.addEventListener('ended', () => {
        this.clearStallWatchdog();
        this.state.isPlaying = false;
        this.state.isBuffering = false;
        this.emitState();
        if (this.isOfflinePack) {
          for (const listener of this.endedListeners) {
            listener();
          }
          return;
        }
        if (!this.isProceduralActive && !this.userPaused && this.activeStation) {
          this.scheduleStreamRecovery('ended');
        }
      });
      this.audioEl = el;
    }

    if (!this.masterGain && this.audioCtx) {
      const ctx = this.audioCtx;
      this.streamGain = ctx.createGain();
      this.streamGain.gain.value = this.getStationGainLinear();
      this.bridgeGain = ctx.createGain();
      this.bridgeGain.gain.value = 0;

      this.preampGain = ctx.createGain();
      this.eqFilters = EQ_BAND_FREQUENCIES.map((freq, idx) => {
        const filter = ctx.createBiquadFilter();
        filter.frequency.value = freq;
        if (idx === 0) {
          filter.type = 'lowshelf';
        } else if (idx === EQ_BAND_FREQUENCIES.length - 1) {
          filter.type = 'highshelf';
        } else {
          filter.type = 'peaking';
          filter.Q.value = 1.4;
        }
        filter.gain.value = 0;
        return filter;
      });

      this.compressor = ctx.createDynamicsCompressor();
      this.applyCompressorProfile(this.smartLoudnessEnabled);

      this.sleepGain = ctx.createGain();
      this.sleepGain.gain.value = 1;

      this.overlayGain = ctx.createGain();
      this.overlayGain.gain.value = this.state.overlayVolume;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.state.muted ? 0 : this.state.volume;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.55;
      this.analyser.minDecibels = -85;
      this.analyser.maxDecibels = -12;
      this.frequencyBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      // Chain:
      // - Music/Stream: (streamGain + bridgeGain) -> preamp -> 10-band EQ -> compressor -> sleepGain -> analyser -> masterGain -> destination
      // - Ambience Overlay: overlaySoundscape -> overlayGain -> sleepGain (post-EQ / pre-sleepGain)
      // Tapping analyser pre-masterGain keeps visualizer responsiveness consistent at any volume.
      this.streamGain.connect(this.preampGain);
      this.bridgeGain.connect(this.preampGain);

      let head: AudioNode = this.preampGain;
      for (const filter of this.eqFilters) {
        head.connect(filter);
        head = filter;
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

        head.connect(splitter);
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

        this.crossfeedDirectLeftGain = directLeft;
        this.crossfeedDirectRightGain = directRight;
        this.crossfeedLeftGain = crossLeft;
        this.crossfeedRightGain = crossRight;
        this.crossfeedLeftDelay = delayLeft;
        this.crossfeedRightDelay = delayRight;
        this.applyCrossfeedProfile(true);
        head = merger;
      }

      if (typeof ctx.createWaveShaper === 'function') {
        const shaper = ctx.createWaveShaper();
        head.connect(shaper);
        this.tubeWarmthNode = shaper;
        this.applyTubeWarmthProfile();
        head = shaper;
      }

      head.connect(this.compressor);
      this.compressor.connect(this.sleepGain);
      this.overlayGain.connect(this.sleepGain);
      this.sleepGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      if (this.audioEl && !this.sourceNode) {
        this.sourceNode = ctx.createMediaElementSource(this.audioEl);
        this.sourceNode.connect(this.streamGain);
      }
    }

    return this.audioCtx;
  }

  private applyCompressorProfile(enabled: boolean): void {
    if (!this.compressor || !this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    if (enabled) {
      this.compressor.threshold.setValueAtTime(-18, now);
      this.compressor.knee.setValueAtTime(18, now);
      this.compressor.ratio.setValueAtTime(4, now);
      this.compressor.attack.setValueAtTime(0.005, now);
      this.compressor.release.setValueAtTime(0.18, now);
    } else {
      this.compressor.threshold.setValueAtTime(0, now);
      this.compressor.knee.setValueAtTime(0, now);
      this.compressor.ratio.setValueAtTime(1, now);
    }
  }

  private destroyHls(): void {
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
  }

  private clearStallWatchdog(): void {
    if (this.stallWatchdogTimer !== null) {
      clearTimeout(this.stallWatchdogTimer);
      this.stallWatchdogTimer = null;
    }
  }

  private clearRecoveryTimers(): void {
    this.clearStallWatchdog();
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private startStallWatchdog(): void {
    this.clearStallWatchdog();
    if (this.isOfflinePack || this.isProceduralActive || this.userPaused || !this.activeStation) {
      return;
    }
    this.stallWatchdogTimer = setTimeout(() => {
      this.stallWatchdogTimer = null;
      if (!this.userPaused && !this.isProceduralActive && !this.isOfflinePack && this.activeStation) {
        this.scheduleStreamRecovery('stall-watchdog');
      }
    }, 8_000);
  }

  private scheduleStreamRecovery(reason = 'stream-drop'): void {
    if (
      this.userPaused ||
      this.isProceduralActive ||
      this.isOfflinePack ||
      !this.activeStation ||
      this.reconnectTimer !== null
    ) {
      return;
    }

    const streams = this.activeStation.streams;
    const maxAttempts = streams.length > 1 ? Math.max(6, streams.length * 2) : 5;
    if (this.reconnectAttempt >= maxAttempts) {
      this.state.isBuffering = false;
      this.state.isPlaying = false;
      this.emitState();
      return;
    }

    const delayMs = Math.min(15_000, 1000 * Math.pow(2, this.reconnectAttempt));
    this.reconnectAttempt += 1;

    if (
      streams.length > 1 &&
      (this.reconnectAttempt >= 2 || reason === 'error' || reason === 'ended')
    ) {
      this.currentStreamIndex = (this.currentStreamIndex + 1) % streams.length;
    }

    this.state.isBuffering = true;
    this.emitState();

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.performStreamReconnect();
    }, delayMs);
  }

  private extractProxyOrigin(url: string | undefined): string | null {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
        return parsed.origin;
      }
    } catch {
      // Ignore invalid URL
    }
    return null;
  }

  private async performStreamReconnect(): Promise<void> {
    if (this.userPaused || this.isProceduralActive || this.isOfflinePack || !this.activeStation) {
      return;
    }

    const station = this.activeStation;
    const endpoint =
      station.streams[this.currentStreamIndex] ??
      this.activePlayOptions?.endpoint ??
      station.streams[0];
    if (!endpoint) {
      return;
    }

    const initialEndpoint = this.activePlayOptions?.endpoint ?? station.streams[0];
    const isSameAsInitial = initialEndpoint?.url === endpoint.url;

    let playbackUrl: string;
    if (isSameAsInitial) {
      playbackUrl =
        endpoint.protocol === 'hls'
          ? this.activePlayOptions?.hlsProxyBaseUrl ||
            this.activePlayOptions?.localProxyUrl ||
            endpoint.url
          : this.activePlayOptions?.localProxyUrl || endpoint.url;
    } else if (endpoint.protocol === 'hls') {
      const proxyOrigin =
        this.extractProxyOrigin(this.activePlayOptions?.hlsProxyBaseUrl) ??
        this.extractProxyOrigin(this.activePlayOptions?.localProxyUrl);
      playbackUrl = proxyOrigin
        ? `${proxyOrigin}/hls-proxy?url=${encodeURIComponent(endpoint.url)}`
        : endpoint.url;
    } else {
      let proxiedUrl: string | undefined;
      const bridge =
        typeof window !== 'undefined'
          ? (
              window as Window & {
                ez2listen?: {
                  startStream?: (s: Station, idx: number) => Promise<{ localProxyUrl?: string }>;
                };
              }
            ).ez2listen
          : undefined;
      if (bridge?.startStream) {
        try {
          const telemetry = await bridge.startStream(station, this.currentStreamIndex);
          proxiedUrl = telemetry.localProxyUrl;
        } catch {
          // Fall back to direct endpoint URL
        }
      }
      playbackUrl = proxiedUrl || endpoint.url;
    }

    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    await this.startNetworkStream(endpoint, playbackUrl);
  }

  private async startNetworkStream(endpoint: StreamEndpoint, playbackUrl: string): Promise<void> {
    const el = this.audioEl;
    if (!el) return;

    this.activeSourceUrl = playbackUrl;
    this.state.isBuffering = true;
    this.emitState();

    this.destroyHls();

    const isLocalProxy =
      playbackUrl.startsWith('http://127.0.0.1:') || playbackUrl.startsWith('http://localhost:');
    el.crossOrigin = isLocalProxy ? 'anonymous' : null;

    if (endpoint.protocol === 'hls' && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });
      this.hls = hls;
      hls.loadSource(playbackUrl);
      hls.attachMedia(el);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        void el.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (!data.fatal) {
          return;
        }
        if (this.userPaused) {
          this.state.isBuffering = false;
          this.emitState();
          return;
        }
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && this.hlsNetworkRetries < 3) {
          this.hlsNetworkRetries += 1;
          this.state.isBuffering = true;
          this.emitState();
          hls.startLoad();
          return;
        }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && this.hlsMediaRetries < 2) {
          this.hlsMediaRetries += 1;
          this.state.isBuffering = true;
          this.emitState();
          hls.recoverMediaError();
          return;
        }
        this.state.isBuffering = false;
        this.emitState();
        this.scheduleStreamRecovery(`hls-${String(data.type).toLowerCase()}`);
      });
    } else {
      el.src = playbackUrl;
      el.load();
      await el.play().catch(() => {
        this.state.isBuffering = false;
        this.emitState();
      });
    }
  }

  private getStationGainLinear(): number {
    return Math.pow(10, this.stationGainDb / 20);
  }

  private applyStreamGainRamp(fadeFromZero: boolean): void {
    const ctx = this.audioCtx;
    if (!ctx || !this.streamGain) return;
    const target = this.getStationGainLinear();
    const now = ctx.currentTime;
    this.streamGain.gain.cancelScheduledValues(now);
    if (fadeFromZero && this.crossfadeSeconds > 0) {
      this.streamGain.gain.setValueAtTime(0, now);
      this.streamGain.gain.linearRampToValueAtTime(target, now + this.crossfadeSeconds);
    } else {
      this.streamGain.gain.setTargetAtTime(target, now, 0.02);
    }
  }

  async playStation(
    station: Station,
    options?: {
      localProxyUrl?: string;
      hlsProxyBaseUrl?: string;
      endpoint?: StreamEndpoint;
    }
  ): Promise<void> {
    const hadActivePlayback = this.state.isPlaying || this.activeStation !== null;
    this.wasPlayingBeforePreview = false;
    this.stopPreview(false);
    this.clearRecoveryTimers();
    this.userPaused = false;
    this.isOfflinePack = false;
    this.reconnectAttempt = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.restoreFromBridge();
    this.pendingSeekSeconds = null;
    this.state.currentTimeSec = 0;
    this.state.durationSec = 0;

    const ctx = this.ensureAudioGraph();
    this.activeStation = station;
    this.activePlayOptions = options;
    this.activeMixLayers = [];

    const primaryEndpoint = options?.endpoint ?? station.streams[0];
    if (!primaryEndpoint) return;

    const matchedIndex = station.streams.findIndex(
      (s) => s === primaryEndpoint || s.url === primaryEndpoint.url,
    );
    this.currentStreamIndex = matchedIndex >= 0 ? matchedIndex : 0;

    // Procedural Soundscape (0 MB network, 100% Web Audio)
    if (primaryEndpoint.protocol === 'procedural' || station.providerId === 'soundscape') {
      this.destroyHls();
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
      }
      const soundscapeId = this.extractSoundscapeId(station, primaryEndpoint.url);
      if (ctx && this.streamGain) {
        this.applyStreamGainRamp(hadActivePlayback);
        this.soundscape.start(soundscapeId, ctx, this.streamGain);
      }
      this.isProceduralActive = true;
      this.activeSourceUrl = primaryEndpoint.url;
      this.state.isPlaying = true;
      this.state.isBuffering = false;
      this.emitState();
      return;
    }

    // Live network stream (routed via 127.0.0.1 proxy when available)
    this.soundscape.stop();
    this.isProceduralActive = false;
    this.applyStreamGainRamp(hadActivePlayback);

    const playbackUrl =
      primaryEndpoint.protocol === 'hls'
        ? options?.hlsProxyBaseUrl || options?.localProxyUrl || primaryEndpoint.url
        : options?.localProxyUrl || primaryEndpoint.url;

    await this.startNetworkStream(primaryEndpoint, playbackUrl);
  }

  async playOfflineMedia(url: string, startAtSeconds = 0): Promise<void> {
    this.wasPlayingBeforePreview = false;
    this.stopPreview(false);
    this.clearRecoveryTimers();
    this.userPaused = false;
    this.isOfflinePack = true;
    this.reconnectAttempt = 0;
    this.restoreFromBridge();
    this.destroyHls();
    this.soundscape.stop();
    this.isProceduralActive = false;
    this.activeMixLayers = [];
    this.activeStation = null;
    this.activePlayOptions = undefined;

    this.ensureAudioGraph();
    const el = this.audioEl;
    if (!el) return;

    const safeStart = Number.isFinite(startAtSeconds) && startAtSeconds > 0 ? startAtSeconds : 0;
    // Keep crossOrigin = 'anonymous' for 127.0.0.1 loopback URLs so Web Audio EQ/Visualizer/Compressor/Sleep work
    el.crossOrigin = 'anonymous';

    if (this.activeSourceUrl === url && el.src === url && el.readyState >= 1) {
      this.pendingSeekSeconds = null;
      const duration = Number.isFinite(el.duration) ? el.duration : 0;
      const clamped = duration > 0 ? Math.min(duration, safeStart) : safeStart;
      el.currentTime = clamped;
      this.state.currentTimeSec = clamped;
      this.state.durationSec = duration;
      this.state.isBuffering = false;
      this.emitState();
      await el.play().catch(() => {
        this.state.isBuffering = false;
        this.emitState();
      });
      return;
    }

    this.activeSourceUrl = url;
    this.pendingSeekSeconds = safeStart > 0 ? safeStart : null;
    this.state.isBuffering = true;
    this.state.currentTimeSec = safeStart;
    this.state.durationSec = 0;
    this.emitState();

    el.src = url;
    el.load();
    await el.play().catch(() => {
      this.state.isBuffering = false;
      this.emitState();
    });
  }

  seek(seconds: number): void {
    if (!this.audioEl || !Number.isFinite(seconds)) return;
    const duration = Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
      ? this.audioEl.duration
      : Math.max(0, seconds);
    const clamped = Math.max(0, Math.min(duration, seconds));
    this.audioEl.currentTime = clamped;
    this.state.currentTimeSec = clamped;
    this.emitState();
  }

  pause(): void {
    this.userPaused = true;
    this.clearRecoveryTimers();
    if (this.isProceduralActive) {
      this.soundscape.stop();
    }
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    this.bridgeSoundscape.stop();
    this.state.isPlaying = false;
    this.state.isBuffering = false;
    this.emitState();
  }

  async resume(): Promise<void> {
    this.userPaused = false;
    const ctx = this.ensureAudioGraph();
    if (this.isProceduralActive && ctx && this.streamGain) {
      if (this.activeMixLayers.length > 0) {
        this.soundscape.startMix(this.activeMixLayers, ctx, this.streamGain);
        this.state.isPlaying = true;
        this.emitState();
        return;
      }
      if (this.activeStation) {
        const id = this.extractSoundscapeId(this.activeStation, this.activeSourceUrl ?? '');
        this.soundscape.start(id, ctx, this.streamGain);
        this.state.isPlaying = true;
        this.emitState();
        return;
      }
    }

    if (this.audioEl && this.activeSourceUrl) {
      const isLiveRadio = !this.isOfflinePack && this.activeStation !== null;
      if (isLiveRadio && this.audioEl.readyState < 2) {
        this.state.isBuffering = true;
        this.emitState();
        this.scheduleStreamRecovery('resume-stale');
        return;
      }

      try {
        await this.audioEl.play();
        if (isLiveRadio && this.audioEl.readyState < 2) {
          this.state.isBuffering = true;
          this.emitState();
          this.scheduleStreamRecovery('resume-unready');
          return;
        }
        this.state.isPlaying = true;
        this.state.isBuffering = false;
        this.emitState();
      } catch {
        this.state.isPlaying = false;
        this.state.isBuffering = false;
        this.emitState();
        if (isLiveRadio) {
          this.scheduleStreamRecovery('resume-play-failed');
        }
      }
    }
  }

  /**
   * Starts a multi-layer procedural soundscape mix (up to MAX_SOUNDSCAPE_MIX_LAYERS)
   * as the primary audio source.
   */
  startMix(layers: readonly SoundscapeMixLayer[]): void {
    const normalized = this.normalizeMixLayers(layers);
    if (normalized.length === 0) {
      this.soundscape.stop();
      this.activeMixLayers = [];
      this.isProceduralActive = false;
      this.state.isPlaying = false;
      this.state.isBuffering = false;
      this.emitState();
      return;
    }

    this.wasPlayingBeforePreview = false;
    this.stopPreview(false);
    this.clearRecoveryTimers();
    this.userPaused = false;
    this.isOfflinePack = false;
    this.reconnectAttempt = 0;
    this.restoreFromBridge();
    this.destroyHls();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
    }

    const ctx = this.ensureAudioGraph();
    if (ctx && this.streamGain) {
      this.soundscape.startMix(normalized, ctx, this.streamGain);
    }
    this.activeMixLayers = normalized;
    this.isProceduralActive = true;
    this.activeSourceUrl = null;
    this.state.isPlaying = true;
    this.state.isBuffering = false;
    this.emitState();
  }

  /**
   * Starts an independent Radio + Ambience Overlay routed post-EQ / pre-sleepGain,
   * so switching radio stations does not kill the ambient overlay and Sleep Timer /
   * Master Volume / Mute control both streams together.
   */
  startOverlay(layers: readonly SoundscapeMixLayer[]): void {
    const normalized = this.normalizeMixLayers(layers);
    if (normalized.length === 0) {
      this.stopOverlay();
      return;
    }

    const ctx = this.ensureAudioGraph();
    if (ctx && this.overlayGain) {
      this.overlaySoundscape.startMix(normalized, ctx, this.overlayGain);
    }
    this.state.overlayActive = true;
    this.state.overlayLayers = normalized;
    this.emitState();
  }

  stopOverlay(): void {
    this.overlaySoundscape.stop();
    if (this.state.overlayActive || this.state.overlayLayers.length > 0) {
      this.state.overlayActive = false;
      this.state.overlayLayers = [];
      this.emitState();
    }
  }

  setOverlayVolume(volume: number): void {
    const clamped = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.35;
    this.state.overlayVolume = clamped;
    if (this.overlayGain && this.audioCtx) {
      if (typeof this.overlayGain.gain.setTargetAtTime === 'function') {
        this.overlayGain.gain.setTargetAtTime(clamped, this.audioCtx.currentTime, 0.02);
      } else {
        this.overlayGain.gain.value = clamped;
      }
    }
    this.emitState();
  }

  stop(): void {
    this.wasPlayingBeforePreview = false;
    this.stopPreview(false);
    this.userPaused = true;
    this.clearRecoveryTimers();
    this.isOfflinePack = false;
    this.reconnectAttempt = 0;
    this.hlsNetworkRetries = 0;
    this.hlsMediaRetries = 0;
    this.destroyHls();
    this.soundscape.stop();
    this.bridgeSoundscape.stop();
    this.activeMixLayers = [];
    this.isProceduralActive = false;
    this.activeSourceUrl = null;
    this.pendingSeekSeconds = null;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
    }
    this.state.isPlaying = false;
    this.state.isBuffering = false;
    this.state.adBridgeActive = false;
    this.state.adBridgeReason = undefined;
    this.state.currentTimeSec = 0;
    this.state.durationSec = 0;
    this.emitState();
  }

  /**
   * Dual-Tuner Ad-Free Bridge: 1.2s smooth crossfade from the commercial break
   * into procedural Brown Noise (or fallback soundscape).
   */
  triggerAdBridge(reason: string, fallbackSoundscape: SoundscapeId = 'brown-noise'): void {
    const ctx = this.ensureAudioGraph();
    if (!ctx || !this.streamGain || !this.bridgeGain) {
      this.state.adBridgeActive = true;
      this.state.adBridgeReason = reason;
      this.emitState();
      return;
    }

    const now = ctx.currentTime;
    this.bridgeSoundscape.start(fallbackSoundscape, ctx, this.bridgeGain);

    this.streamGain.gain.cancelScheduledValues(now);
    this.streamGain.gain.setValueAtTime(this.streamGain.gain.value, now);
    this.streamGain.gain.linearRampToValueAtTime(0, now + BRIDGE_CROSSFADE_SECONDS);

    this.bridgeGain.gain.cancelScheduledValues(now);
    this.bridgeGain.gain.setValueAtTime(this.bridgeGain.gain.value, now);
    this.bridgeGain.gain.linearRampToValueAtTime(1, now + BRIDGE_CROSSFADE_SECONDS);

    this.state.adBridgeActive = true;
    this.state.adBridgeReason = reason;
    this.emitState();
  }

  restoreFromBridge(): void {
    if (!this.state.adBridgeActive) return;
    const ctx = this.audioCtx;
    if (ctx && this.streamGain && this.bridgeGain) {
      const now = ctx.currentTime;
      this.streamGain.gain.cancelScheduledValues(now);
      this.streamGain.gain.setValueAtTime(this.streamGain.gain.value, now);
      this.streamGain.gain.linearRampToValueAtTime(
        this.getStationGainLinear(),
        now + BRIDGE_CROSSFADE_SECONDS
      );

      this.bridgeGain.gain.cancelScheduledValues(now);
      this.bridgeGain.gain.setValueAtTime(this.bridgeGain.gain.value, now);
      this.bridgeGain.gain.linearRampToValueAtTime(0, now + BRIDGE_CROSSFADE_SECONDS);

      setTimeout(() => {
        if (!this.state.adBridgeActive) {
          this.bridgeSoundscape.stop();
        }
      }, Math.round(BRIDGE_CROSSFADE_SECONDS * 1000) + 120);
    } else {
      this.bridgeSoundscape.stop();
    }

    this.state.adBridgeActive = false;
    this.state.adBridgeReason = undefined;
    this.emitState();
  }

  applyEqPreset(preset: EqPreset): void {
    this.ensureAudioGraph();
    if (this.preampGain && this.audioCtx) {
      const linearPreamp = Math.pow(10, preset.preampDb / 20);
      this.preampGain.gain.setTargetAtTime(linearPreamp, this.audioCtx.currentTime, 0.03);
    }
    for (const band of preset.bands) {
      this.setEqBandGain(band.frequencyHz, band.gainDb);
    }
  }

  setEqBandGain(frequencyHz: number, gainDb: number): void {
    const idx = EQ_BAND_FREQUENCIES.findIndex((f) => f === frequencyHz);
    if (idx === -1) return;
    const filter = this.eqFilters[idx];
    if (filter && this.audioCtx) {
      const clamped = Math.max(-12, Math.min(12, gainDb));
      filter.gain.setTargetAtTime(clamped, this.audioCtx.currentTime, 0.03);
    }
  }

  setSmartLoudness(enabled: boolean): void {
    this.smartLoudnessEnabled = enabled;
    this.applyCompressorProfile(enabled);
  }

  private applyCrossfeedProfile(immediate = false): void {
    const { directGain, feedGain } = computeCrossfeedGains(this.headphoneCrossfeedEnabled);
    const delaySec = this.headphoneCrossfeedEnabled ? CROSSFEED_DELAY_SEC : 0;
    const now = this.audioCtx?.currentTime ?? 0;

    const applyGain = (node: GainNode | null, value: number): void => {
      if (!node) return;
      if (immediate || !this.audioCtx) {
        node.gain.value = value;
      } else {
        node.gain.setTargetAtTime(value, now, 0.02);
      }
    };

    const applyDelay = (node: DelayNode | null, value: number): void => {
      if (!node) return;
      if (immediate || !this.audioCtx) {
        node.delayTime.value = value;
      } else {
        node.delayTime.setTargetAtTime(value, now, 0.02);
      }
    };

    applyGain(this.crossfeedDirectLeftGain, directGain);
    applyGain(this.crossfeedDirectRightGain, directGain);
    applyGain(this.crossfeedLeftGain, feedGain);
    applyGain(this.crossfeedRightGain, feedGain);
    applyDelay(this.crossfeedLeftDelay, delaySec);
    applyDelay(this.crossfeedRightDelay, delaySec);
  }

  private applyTubeWarmthProfile(): void {
    if (!this.tubeWarmthNode) return;
    if (this.tubeWarmthEnabled) {
      this.tubeWarmthNode.curve = buildTubeWarmthCurve(DEFAULT_TUBE_WARMTH_DRIVE);
      this.tubeWarmthNode.oversample = '2x';
    } else {
      this.tubeWarmthNode.curve = null;
      this.tubeWarmthNode.oversample = 'none';
    }
  }

  setHeadphoneCrossfeed(enabled: boolean): void {
    this.headphoneCrossfeedEnabled = Boolean(enabled);
    this.applyCrossfeedProfile();
  }

  isHeadphoneCrossfeedEnabled(): boolean {
    return this.headphoneCrossfeedEnabled;
  }

  setTubeWarmth(enabled: boolean): void {
    this.tubeWarmthEnabled = Boolean(enabled);
    this.applyTubeWarmthProfile();
  }

  isTubeWarmthEnabled(): boolean {
    return this.tubeWarmthEnabled;
  }

  setStationGainDb(db: number): void {
    const safeDb = Number.isFinite(db) ? db : 0;
    this.stationGainDb = Math.max(-12, Math.min(6, safeDb));
    if (!this.state.adBridgeActive && this.streamGain && this.audioCtx) {
      this.streamGain.gain.setTargetAtTime(
        this.getStationGainLinear(),
        this.audioCtx.currentTime,
        0.02
      );
    }
  }

  getStationGainDb(): number {
    return this.stationGainDb;
  }

  setCrossfadeSeconds(seconds: number): void {
    const safe = Number.isFinite(seconds) ? seconds : 0;
    this.crossfadeSeconds = Math.max(0, Math.min(5, safe));
  }

  getCrossfadeSeconds(): number {
    return this.crossfadeSeconds;
  }

  setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.state.volume = clamped;
    if (clamped > 0 && this.state.muted) {
      this.state.muted = false;
    }
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        this.state.muted ? 0 : this.state.volume,
        this.audioCtx.currentTime,
        0.02
      );
    }
    if (this.previewEl) {
      this.previewEl.volume = this.state.muted ? 0 : this.state.volume;
    }
    this.emitState();
  }

  setMuted(muted: boolean): void {
    this.state.muted = muted;
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.state.volume,
        this.audioCtx.currentTime,
        0.02
      );
    }
    if (this.previewEl) {
      this.previewEl.volume = muted ? 0 : this.state.volume;
    }
    this.emitState();
  }

  setSleepGainMultiplier(multiplier: number): void {
    const clamped = Math.max(0, Math.min(1, multiplier));
    if (this.sleepGain && this.audioCtx) {
      this.sleepGain.gain.setTargetAtTime(clamped, this.audioCtx.currentTime, 0.08);
    }
  }

  async setOutputDevice(deviceId: string): Promise<boolean> {
    this.state.outputDeviceId = deviceId;
    this.emitState();

    const targets: Array<HTMLAudioElement | null> = [this.audioEl, this.previewEl];
    let applied = false;
    for (const el of targets) {
      if (el && typeof el.setSinkId === 'function') {
        try {
          await el.setSinkId(deviceId);
          applied = true;
        } catch {
          // Device may no longer be connected or permission denied
        }
      }
    }
    return applied;
  }

  getFrequencyData(): Uint8Array {
    if (!this.analyser) {
      this.frequencyBuffer.fill(0);
      return this.frequencyBuffer;
    }
    this.analyser.getByteFrequencyData(this.frequencyBuffer);
    return this.frequencyBuffer;
  }

  async playPreview(url: string): Promise<void> {
    if (typeof document === 'undefined') return;
    const wasAlreadyPlaying = this.state.isPlaying || this.wasPlayingBeforePreview;
    this.stopPreview(false);

    // Pause live stream while previewing a liked track
    if (this.state.isPlaying) {
      this.pause();
    }
    this.wasPlayingBeforePreview = wasAlreadyPlaying;

    const preview = document.createElement('audio');
    preview.src = url;
    preview.volume = this.state.muted ? 0 : this.state.volume;
    preview.addEventListener('ended', () => {
      this.stopPreview();
    });
    preview.addEventListener('error', () => {
      this.stopPreview();
    });

    if (this.state.outputDeviceId !== 'default' && typeof preview.setSinkId === 'function') {
      await preview.setSinkId(this.state.outputDeviceId).catch(() => {});
    }

    this.previewEl = preview;
    this.state.previewPlayingUrl = url;
    this.emitState();

    await preview.play().catch(() => {
      this.stopPreview();
    });
  }

  stopPreview(resumeMain = true): void {
    const hadPreview = this.previewEl !== null || this.state.previewPlayingUrl !== null;
    if (this.previewEl) {
      this.previewEl.pause();
      this.previewEl.removeAttribute('src');
      this.previewEl.load();
      this.previewEl = null;
    }
    if (this.state.previewPlayingUrl !== null) {
      this.state.previewPlayingUrl = null;
      this.emitState();
    }
    const shouldResume = resumeMain && hadPreview && this.wasPlayingBeforePreview;
    if (resumeMain || !hadPreview) {
      this.wasPlayingBeforePreview = false;
    }
    if (shouldResume) {
      void this.resume();
    }
  }

  private normalizeMixLayers(layers: readonly SoundscapeMixLayer[]): SoundscapeMixLayer[] {
    const seen = new Set<SoundscapeId>();
    const normalized: SoundscapeMixLayer[] = [];
    for (const layer of layers) {
      if (!layer || !isSoundscapeId(layer.id) || seen.has(layer.id)) continue;
      seen.add(layer.id);
      const gain = Number.isFinite(layer.gain) ? Math.max(0, Math.min(100, Math.round(layer.gain))) : 75;
      normalized.push({ id: layer.id, gain });
      if (normalized.length >= MAX_SOUNDSCAPE_MIX_LAYERS) break;
    }
    return normalized;
  }

  private extractSoundscapeId(station: Station, url: string): SoundscapeId {
    const fromId = station.id.replace('soundscape:', '');
    if (isSoundscapeId(fromId)) {
      return fromId;
    }
    const fromUrl = url.split('/').pop() ?? '';
    if (isSoundscapeId(fromUrl)) {
      return fromUrl;
    }
    return 'brown-noise';
  }
}

let singletonEngine: DesktopAudioEngine | null = null;

export function getDesktopAudioEngine(): DesktopAudioEngine {
  if (!singletonEngine) {
    singletonEngine = new DesktopAudioEngine();
  }
  return singletonEngine;
}
