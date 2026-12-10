'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MusicVisualizerEngine,
  VISUALIZER_MODES,
  type NowPlayingTrack,
  type Station,
  type VisualizerModeId,
  type VisualizerPalette,
  type VisualizerSceneId,
} from '@ez2listen/core';
import {
  Activity,
  Aperture,
  AudioLines,
  Box,
  Disc3,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  Heart,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Sparkle,
  Sparkles,
  Sun,
  Triangle,
  Volume2,
  VolumeX,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { getWebAudioFrequencyData } from '../lib/web-store';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { getCosmicRunnerCopy } from '../lib/game/cosmic-runner-copy';
import { BrandLogo } from './BrandLogo';
import { CosmicBeatGameOverlay } from './CosmicBeatGameOverlay';

export type VisualizerIntensityId = 'calm' | 'balanced' | 'vivid';

export interface MusicVisualizerOverlayProps {
  open: boolean;
  onClose: () => void;
  activeStation: Station | null;
  nowPlaying: NowPlayingTrack | null;
  offlineTrackTitle?: string | null;
  offlineTrackSubtitle?: string | null;
  offlineArtworkUrl?: string | null;
  isPlaying: boolean;
  dspActive: boolean;
  volume: number;
  muted: boolean;
  isCurrentTrackLiked: boolean;
  canLikeTrack: boolean;
  onTogglePlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onSetVolume: (volume: number) => void;
  onToggleMute: () => void;
  gameLaunchNonce?: number;
}

const MODE_STORAGE_KEY = 'ez2listen-visualizer-mode';
const INTENSITY_STORAGE_KEY = 'ez2listen-visualizer-intensity';
const HUD_AUTO_HIDE_MS = 3500;

const MODE_ORDER: readonly VisualizerModeId[] = [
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

const INTENSITY_VALUES: Readonly<Record<VisualizerIntensityId, number>> = {
  calm: 0.65,
  balanced: 1.0,
  vivid: 1.35,
};

const INTENSITY_ORDER: readonly VisualizerIntensityId[] = ['calm', 'balanced', 'vivid'];

const DEFAULT_PALETTE: VisualizerPalette = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

function isValidModeId(value: string | null): value is VisualizerModeId {
  return value !== null && (MODE_ORDER as readonly string[]).includes(value);
}

function isValidIntensityId(value: string | null): value is VisualizerIntensityId {
  return value !== null && (INTENSITY_ORDER as readonly string[]).includes(value);
}

function readStoredMode(): VisualizerModeId {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return 'mix';
  }
  try {
    const raw = window.localStorage.getItem(MODE_STORAGE_KEY);
    return isValidModeId(raw) ? raw : 'mix';
  } catch {
    return 'mix';
  }
}

function readStoredIntensity(): VisualizerIntensityId {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return 'balanced';
  }
  try {
    const raw = window.localStorage.getItem(INTENSITY_STORAGE_KEY);
    return isValidIntensityId(raw) ? raw : 'balanced';
  } catch {
    return 'balanced';
  }
}

function buildStationPalette(station: Station | null): VisualizerPalette {
  const primary = station?.accentPrimary?.trim() || DEFAULT_PALETTE.primary;
  const secondary = station?.accentSecondary?.trim() || DEFAULT_PALETTE.secondary;
  return {
    primary,
    secondary,
    tertiary: DEFAULT_PALETTE.tertiary,
  };
}

const PRIMARY_GENRE_RE =
  /(synth|retro|80s|darksynth|outrun|vapor|lofi|lo-fi|hip[\s-]?hop|jazz|techno|house|edm|dance|trance|drum|ambient|meditation|classical)/i;
const SECONDARY_GENRE_RE = /(chill|study|sleep|nature)/i;

function deriveStationGenre(station: Station | null): string | null {
  if (!station) return null;
  const candidates = [
    ...(Array.isArray(station.tags) ? station.tags : []),
    ...(Array.isArray(station.moods) ? station.moods : []),
    station.name ?? '',
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    if (PRIMARY_GENRE_RE.test(candidate)) return candidate;
  }
  for (const candidate of candidates) {
    if (SECONDARY_GENRE_RE.test(candidate)) return candidate;
  }
  return candidates[0] ?? null;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

function renderModeIcon(modeId: VisualizerModeId): React.ReactElement {
  switch (modeId) {
    case 'kaleidoscope':
      return <Aperture className="h-3.5 w-3.5 shrink-0" />;
    case 'aurora':
      return <Waves className="h-3.5 w-3.5 shrink-0" />;
    case 'prism':
      return <Triangle className="h-3.5 w-3.5 shrink-0" />;
    case 'nebula':
      return <Orbit className="h-3.5 w-3.5 shrink-0" />;
    case 'synthwave':
      return <Sun className="h-3.5 w-3.5 shrink-0" />;
    case 'fluid':
      return <Droplets className="h-3.5 w-3.5 shrink-0" />;
    case 'wave':
      return <Activity className="h-3.5 w-3.5 shrink-0" />;
    case 'vortex':
      return <Disc3 className="h-3.5 w-3.5 shrink-0" />;
    case 'fireflies':
      return <Sparkle className="h-3.5 w-3.5 shrink-0" />;
    case 'cyberpulse':
      return <AudioLines className="h-3.5 w-3.5 shrink-0" />;
    case 'lightning':
      return <Zap className="h-3.5 w-3.5 shrink-0" />;
    case 'hypercube':
      return <Box className="h-3.5 w-3.5 shrink-0" />;
    case 'supernova':
      return <Flame className="h-3.5 w-3.5 shrink-0" />;
    case 'mix':
    default:
      return <Sparkles className="h-3.5 w-3.5 shrink-0" />;
  }
}

export function MusicVisualizerOverlay({
  open,
  onClose,
  activeStation,
  nowPlaying,
  offlineTrackTitle = null,
  offlineTrackSubtitle = null,
  offlineArtworkUrl = null,
  isPlaying,
  dspActive,
  volume,
  muted,
  isCurrentTrackLiked,
  canLikeTrack,
  onTogglePlayPause,
  onPrevious,
  onNext,
  onToggleLike,
  onSetVolume,
  onToggleMute,
  gameLaunchNonce = 0,
}: MusicVisualizerOverlayProps): React.ReactElement | null {
  const { dict, locale } = useI18n();
  const gameCopy = useMemo(() => getCosmicRunnerCopy(locale), [locale]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MusicVisualizerEngine | null>(null);
  const syncPlaybackRef = useRef<(() => void) | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mode, setMode] = useState<VisualizerModeId>(() => readStoredMode());
  const [activeMixScene, setActiveMixScene] = useState<VisualizerSceneId>('kaleidoscope');
  const activeMixSceneRef = useRef<VisualizerSceneId>('kaleidoscope');
  const [intensityId, setIntensityId] = useState<VisualizerIntensityId>(() =>
    readStoredIntensity(),
  );
  const [hudVisible, setHudVisible] = useState(true);
  const [hudManuallyHidden, setHudManuallyHidden] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const gameOpenRef = useRef(false);
  const lastHandledGameNonceRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    if (
      typeof gameLaunchNonce === 'number' &&
      gameLaunchNonce > 0 &&
      gameLaunchNonce !== lastHandledGameNonceRef.current
    ) {
      lastHandledGameNonceRef.current = gameLaunchNonce;
      setGameOpen(true);
    }
  }, [open, gameLaunchNonce]);

  useEffect(() => {
    gameOpenRef.current = gameOpen;
    if (open && !gameOpen) {
      syncPlaybackRef.current?.();
    }
  }, [gameOpen, open]);

  const modeList = useMemo<readonly VisualizerModeId[]>(() => {
    if (Array.isArray(VISUALIZER_MODES) && VISUALIZER_MODES.length > 0) {
      return VISUALIZER_MODES.map((m) => m.id);
    }
    return MODE_ORDER;
  }, []);

  const palette = useMemo(() => buildStationPalette(activeStation), [activeStation]);
  const stationGenre = useMemo(() => deriveStationGenre(activeStation), [activeStation]);

  // Keep latest render parameters in refs so the rAF loop runs seamlessly without restarts
  const renderParamsRef = useRef({
    mode,
    intensity: INTENSITY_VALUES[intensityId],
    isPlaying,
    palette,
    reducedMotion,
  });

  useEffect(() => {
    renderParamsRef.current = {
      mode,
      intensity: INTENSITY_VALUES[intensityId],
      isPlaying,
      palette,
      reducedMotion,
    };
  }, [mode, intensityId, isPlaying, palette, reducedMotion]);

  // Persist user preferences in localStorage
  const selectMode = useCallback((nextMode: VisualizerModeId) => {
    setMode(nextMode);
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
      } catch {
        // Ignore storage quota errors
      }
    }
  }, []);

  const selectIntensity = useCallback((nextIntensity: VisualizerIntensityId) => {
    setIntensityId(nextIntensity);
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem(INTENSITY_STORAGE_KEY, nextIntensity);
      } catch {
        // Ignore storage quota errors
      }
    }
  }, []);

  const cycleMode = useCallback(
    (direction: 1 | -1 = 1) => {
      setMode((prev) => {
        const idx = modeList.indexOf(prev);
        const safeIdx = idx >= 0 ? idx : 0;
        const next = modeList[(safeIdx + direction + modeList.length) % modeList.length] ?? 'mix';
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          try {
            window.localStorage.setItem(MODE_STORAGE_KEY, next);
          } catch {
            // Ignore storage quota errors
          }
        }
        return next;
      });
    },
    [modeList],
  );

  const clearAutoHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleAutoHide = useCallback(() => {
    clearAutoHideTimer();
    if (!open || !isPlaying) return;
    hideTimerRef.current = setTimeout(() => {
      setHudVisible(false);
    }, HUD_AUTO_HIDE_MS);
  }, [clearAutoHideTimer, open, isPlaying]);

  const wakeHud = useCallback(() => {
    setHudManuallyHidden(false);
    setHudVisible(true);
    scheduleAutoHide();
  }, [scheduleAutoHide]);

  const toggleHudManual = useCallback(() => {
    clearAutoHideTimer();
    setHudVisible((prev) => {
      const next = !prev;
      setHudManuallyHidden(!next);
      if (next && isPlaying) {
        hideTimerRef.current = setTimeout(() => {
          setHudVisible(false);
        }, HUD_AUTO_HIDE_MS);
      }
      return next;
    });
  }, [clearAutoHideTimer, isPlaying]);

  const toggleNativeFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const fsElement = document.fullscreenElement;
    if (fsElement) {
      if (typeof document.exitFullscreen === 'function') {
        void Promise.resolve(document.exitFullscreen()).catch(() => {});
      }
      return;
    }
    const target = containerRef.current;
    if (target && typeof target.requestFullscreen === 'function') {
      void Promise.resolve(target.requestFullscreen()).catch(() => {});
    }
  }, []);

  const handleClose = useCallback(() => {
    if (
      typeof document !== 'undefined' &&
      document.fullscreenElement &&
      document.fullscreenElement === containerRef.current &&
      typeof document.exitFullscreen === 'function'
    ) {
      void Promise.resolve(document.exitFullscreen()).catch(() => {});
    }
    onClose();
  }, [onClose]);

  // Track prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (): void => setReducedMotion(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    return undefined;
  }, []);

  // Reset HUD visibility and lock body scroll while open
  useEffect(() => {
    if (!open) {
      setGameOpen(false);
      return;
    }
    setHudVisible(true);
    setHudManuallyHidden(false);

    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (
        document.fullscreenElement &&
        document.fullscreenElement === containerRef.current &&
        typeof document.exitFullscreen === 'function'
      ) {
        void Promise.resolve(document.exitFullscreen()).catch(() => {});
      }
    };
  }, [open]);

  // Auto-hide HUD timer when playing and HUD is visible
  useEffect(() => {
    if (!open) {
      clearAutoHideTimer();
      return;
    }
    if (hudVisible && isPlaying && !hudManuallyHidden) {
      scheduleAutoHide();
    } else {
      clearAutoHideTimer();
    }
    return clearAutoHideTimer;
  }, [open, hudVisible, isPlaying, hudManuallyHidden, scheduleAutoHide, clearAutoHideTimer]);

  // Native Fullscreen state sync
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const syncFullscreen = (): void => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, [open]);

  // Keyboard shortcuts when open
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (gameOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'Escape') {
        if (typeof document !== 'undefined' && document.fullscreenElement) {
          // Let native browser fullscreen exit handle Escape first
          return;
        }
        event.preventDefault();
        handleClose();
        return;
      }

      if (isEditableElement(event.target)) return;

      const lower = event.key.toLowerCase();
      if (lower === 'f') {
        event.preventDefault();
        toggleNativeFullscreen();
        if (!hudManuallyHidden) wakeHud();
        return;
      }

      if (lower === 'm') {
        event.preventDefault();
        cycleMode(event.shiftKey ? -1 : 1);
        if (!hudManuallyHidden) wakeHud();
        return;
      }

      if (lower === 'h') {
        event.preventDefault();
        toggleHudManual();
        return;
      }

      if ((event.key >= '1' && event.key <= '9') || event.key === '0') {
        const idx = event.key === '0' ? 9 : Number.parseInt(event.key, 10) - 1;
        const targetMode = modeList[idx];
        if (targetMode) {
          event.preventDefault();
          selectMode(targetMode);
          if (!hudManuallyHidden) wakeHud();
        }
        return;
      }

      if (event.key === ' ' || event.code === 'Space') {
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        onTogglePlayPause();
        if (!hudManuallyHidden) wakeHud();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    open,
    handleClose,
    toggleNativeFullscreen,
    cycleMode,
    toggleHudManual,
    selectMode,
    modeList,
    onTogglePlayPause,
    hudManuallyHidden,
    wakeHud,
    gameOpen,
  ]);

  // High-DPI Canvas sizing + requestAnimationFrame render loop
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    if (!engineRef.current) {
      engineRef.current = new MusicVisualizerEngine();
    }
    const engine = engineRef.current;

    const initialMixScene = engine.getActiveMixScene();
    if (initialMixScene !== activeMixSceneRef.current) {
      activeMixSceneRef.current = initialMixScene;
      setActiveMixScene(initialMixScene);
    }

    let cssWidth = Math.max(1, container.clientWidth || window.innerWidth || 1280);
    let cssHeight = Math.max(1, container.clientHeight || window.innerHeight || 720);
    let dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const syncCanvasSize = (): void => {
      const rect = container.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
      cssHeight = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const pixelWidth = Math.max(1, Math.floor(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.floor(cssHeight * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
    };

    syncCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
      });
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', syncCanvasSize);

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    let rafId = 0;
    let disposed = false;
    let lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const isDocumentHidden = (): boolean =>
      typeof document !== 'undefined' && Boolean(document.hidden);

    const shouldRunLoop = (): boolean =>
      renderParamsRef.current.isPlaying && !isDocumentHidden();

    const stopLoop = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const renderFrame = (timestamp: number): void => {
      rafId = 0;
      if (disposed || isDocumentHidden()) {
        return;
      }

      const dtSec = Math.min(0.1, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;

      if (ctx && !gameOpenRef.current) {
        const params = renderParamsRef.current;
        const bins = getWebAudioFrequencyData();
        if (typeof ctx.setTransform === 'function') {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        engine.render(ctx, cssWidth, cssHeight, {
          bins,
          isPlaying: params.isPlaying,
          dtSec,
          mode: params.mode,
          palette: params.palette,
          intensity: params.intensity,
          reducedMotion: params.reducedMotion,
        });
        if (params.mode === 'mix') {
          const nextMixScene = engine.getActiveMixScene();
          if (nextMixScene !== activeMixSceneRef.current) {
            activeMixSceneRef.current = nextMixScene;
            setActiveMixScene(nextMixScene);
          }
        }
      }

      if (!disposed && shouldRunLoop()) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const scheduleSingleOrLoop = (): void => {
      if (disposed || isDocumentHidden()) {
        stopLoop();
        return;
      }
      if (shouldRunLoop()) {
        if (rafId === 0) {
          lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } else {
        stopLoop();
        lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    syncPlaybackRef.current = scheduleSingleOrLoop;

    const handleVisibilityChange = (): void => {
      if (isDocumentHidden()) {
        stopLoop();
      } else if (renderParamsRef.current.isPlaying) {
        if (rafId === 0 && !disposed) {
          lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    scheduleSingleOrLoop();

    return () => {
      disposed = true;
      syncPlaybackRef.current = null;
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    syncPlaybackRef.current?.();
  }, [isPlaying, open]);

  if (!open) return null;

  const activeStationDisplayName = activeStation
    ? getStationDisplayName(activeStation, dict)
    : null;

  const displayTitle =
    offlineTrackTitle ??
    nowPlaying?.title ??
    activeStationDisplayName ??
    dict.player.chooseCategoryPrompt;

  const displaySubtitle = offlineTrackSubtitle
    ? offlineTrackSubtitle
    : nowPlaying?.artist
      ? `${nowPlaying.artist}${activeStationDisplayName ? ` · ${activeStationDisplayName}` : ''}`
      : activeStation
        ? activeStation.brandName ?? activeStation.providerId
        : dict.player.dockIdleSubtitle;

  const artworkUrl = offlineArtworkUrl ?? nowPlaying?.artworkUrl ?? null;

  const syncLabel = !isPlaying
    ? dict.visualizer.pausedStatus
    : dspActive
      ? dict.visualizer.liveAudioSync
      : dict.visualizer.ambientSync;

  const handlePointerActivity = (): void => {
    if (gameOpen) return;
    if (!hudManuallyHidden) {
      wakeHud();
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={dict.visualizer.dialogAria}
      data-testid="music-visualizer-overlay"
      data-mode={mode}
      data-intensity={intensityId}
      data-hud-visible={hudVisible ? 'true' : 'false'}
      onPointerMove={handlePointerActivity}
      onMouseMove={handlePointerActivity}
      onTouchStart={handlePointerActivity}
      className="fixed inset-0 z-50 overflow-hidden bg-[#050814] text-white select-none"
    >
      {/* Full-bleed high-DPI Music Visualizer Canvas */}
      <canvas
        ref={canvasRef}
        aria-label={dict.visualizer.canvasAria}
        data-testid="music-visualizer-canvas"
        onClick={() => {
          if (!hudVisible) {
            wakeHud();
          }
        }}
        className="block h-full w-full cursor-pointer"
      />

      {/* Subtle cinematic vignette for glass HUD contrast */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          hudVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(5,8,20,0.68) 0%, rgba(5,8,20,0.0) 24%, rgba(5,8,20,0.0) 68%, rgba(5,8,20,0.78) 100%)',
        }}
      />

      {/* Top Glassmorphic HUD Bar */}
      <header
        data-testid="visualizer-hud-top"
        className={`ez-safe-top absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-4 py-4 transition-all duration-500 ease-out sm:px-6 sm:py-5 ${
          hudVisible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/15 bg-[#0a1024]/65 px-3.5 py-2 backdrop-blur-2xl shadow-lg">
          <div className="hidden shrink-0 border-r border-white/15 pr-3 sm:block">
            <BrandLogo
              size="sm"
              showWordmark
              wordmarkClassName="text-sm font-bold tracking-tight text-white"
            />
          </div>

          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-inner"
            style={{
              background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
            }}
          >
            {artworkUrl ? (
              <img
                src={artworkUrl}
                alt={displayTitle}
                className="h-9 w-9 rounded-xl object-cover"
              />
            ) : (
              <Radio className="h-4 w-4" />
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{displayTitle}</p>
            <p className="truncate text-xs text-slate-300/80">{displaySubtitle}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Active Auto Mix Scene Indicator */}
          {mode === 'mix' ? (
            <div
              data-testid="visualizer-active-mix-scene"
              data-active-scene={activeMixScene}
              className="hidden items-center gap-1.5 rounded-full border border-violet-400/25 bg-[#0a1024]/65 px-3 py-1.5 text-xs font-medium text-violet-100 backdrop-blur-2xl sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" />
              <span>
                {dict.visualizer.modes.mix} · {dict.visualizer.modes[activeMixScene]}
              </span>
            </div>
          ) : null}

          {/* Live Audio Sync Indicator */}
          <div
            role="status"
            className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#0a1024]/65 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-2xl md:inline-flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !isPlaying
                  ? 'bg-slate-400'
                  : dspActive
                    ? 'animate-pulse bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]'
                    : 'animate-pulse bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]'
              }`}
            />
            <span>{syncLabel}</span>
          </div>

          {/* Launch Cosmic Beat Runner Arcade Game */}
          <button
            type="button"
            onClick={() => setGameOpen(true)}
            aria-label={gameCopy.launchButtonAria}
            title={gameCopy.launchButtonAria}
            data-testid="open-cosmic-game-button"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-cyan-400/40 bg-gradient-to-r from-violet-500/25 via-[#0a1024]/75 to-cyan-500/25 px-3 text-xs font-semibold text-white backdrop-blur-2xl shadow-[0_0_16px_rgba(34,211,238,0.22)] transition hover:border-cyan-300/70 hover:from-violet-500/35 hover:to-cyan-500/35 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Gamepad2 className="h-4 w-4 text-cyan-300" />
            <span className="hidden sm:inline">{gameCopy.launchButtonLabel}</span>
          </button>

          {/* Zen / Hide HUD Toggle */}
          <button
            type="button"
            onClick={toggleHudManual}
            aria-label={dict.visualizer.hideHud}
            title={dict.visualizer.hideHud}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0a1024]/70 text-slate-200 backdrop-blur-2xl transition hover:border-white/30 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <EyeOff className="h-4 w-4" />
          </button>

          {/* Native Browser Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleNativeFullscreen}
            aria-label={
              isNativeFullscreen ? dict.visualizer.exitFullscreen : dict.visualizer.enterFullscreen
            }
            aria-pressed={isNativeFullscreen}
            title={
              isNativeFullscreen ? dict.visualizer.exitFullscreen : dict.visualizer.enterFullscreen
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0a1024]/70 text-slate-200 backdrop-blur-2xl transition hover:border-white/30 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {isNativeFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          {/* Close Overlay */}
          <button
            type="button"
            onClick={handleClose}
            aria-label={dict.visualizer.closeAria}
            title={dict.visualizer.closeAria}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0a1024]/70 text-slate-200 backdrop-blur-2xl transition hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Bottom Floating Glassmorphic Dock */}
      <div
        data-testid="visualizer-hud-bottom"
        className={`ez-safe-bottom absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-3 pb-3.5 transition-all duration-500 ease-out sm:gap-2.5 sm:px-6 sm:pb-6 ${
          hudVisible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        {mode === 'mix' ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-[#0a1024]/70 px-2.5 py-1 text-[11px] font-medium text-violet-100 backdrop-blur-xl sm:hidden">
            <Sparkles className="h-3 w-3 shrink-0 text-violet-300" />
            <span>
              {dict.visualizer.modes.mix} · {dict.visualizer.modes[activeMixScene]}
            </span>
          </div>
        ) : null}

        <div className="flex w-full max-w-3xl flex-col gap-2.5 rounded-3xl border border-white/15 bg-[#0a1024]/72 p-2.5 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] sm:gap-3 sm:p-4">
          {/* Mode Selector Pills */}
          <div
            role="group"
            aria-label={dict.visualizer.modeGroupAria}
            className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-center gap-1 sm:gap-1.5"
          >
            {modeList.map((modeId, index) => {
              const active = mode === modeId;
              const shortcutKey = index < 9 ? String(index + 1) : index === 9 ? '0' : null;
              return (
                <button
                  key={modeId}
                  type="button"
                  onClick={() => selectMode(modeId)}
                  aria-pressed={active}
                  data-visualizer-mode={modeId}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-sky-400 sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs ${
                    active
                      ? 'bg-gradient-to-r from-[#3b6df6] via-violet-500 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.45)]'
                      : 'border border-white/10 bg-white/5 text-slate-200/85 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {renderModeIcon(modeId)}
                  <span>{dict.visualizer.modes[modeId]}</span>
                  {shortcutKey ? (
                    <span className="hidden rounded bg-black/25 px-1 py-0.2 font-mono text-[10px] opacity-75 md:inline">
                      {shortcutKey}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Controls Row: Intensity + Transport + Volume */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-2.5 sm:justify-between sm:gap-3 sm:pt-3">
            {/* Intensity Toggle */}
            <div
              role="group"
              aria-label={dict.visualizer.intensityGroupAria}
              className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-0.5"
            >
              {INTENSITY_ORDER.map((id) => {
                const active = intensityId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectIntensity(id)}
                    aria-pressed={active}
                    data-visualizer-intensity={id}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      active
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-slate-300/80 hover:text-white'
                    }`}
                  >
                    {dict.visualizer.intensities[id]}
                  </button>
                );
              })}
            </div>

            {/* Quick Playback Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onPrevious}
                aria-label={dict.visualizer.previousStation}
                title={dict.visualizer.previousStation}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? dict.common.pause : dict.common.play}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#3b6df6] via-violet-500 to-fuchsia-500 text-white shadow-[0_0_24px_rgba(99,102,241,0.55)] transition hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label={dict.visualizer.nextStation}
                title={dict.visualizer.nextStation}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={!canLikeTrack}
                onClick={onToggleLike}
                aria-label={dict.player.likeCurrentTrack}
                title={dict.player.likeCurrentTrack}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isCurrentTrackLiked
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'text-slate-200 hover:bg-white/12 hover:text-rose-400'
                }`}
              >
                <Heart className={`h-4 w-4 ${isCurrentTrackLiked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Mute & Volume */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? dict.common.unmute : dict.common.mute}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(event) => onSetVolume(Number(event.target.value))}
                aria-label={dict.player.volumeAria}
                className="h-1.5 w-20 cursor-pointer accent-violet-400 sm:w-24"
              />
            </div>
          </div>
        </div>

        <p className="hidden text-[11px] font-medium tracking-wide text-white/45 sm:block">
          {dict.visualizer.shortcutsHint}
        </p>
      </div>

      {/* Whisper-subtle floating Show HUD trigger when Zen / Auto-hidden */}
      {!hudVisible ? (
        <button
          type="button"
          onClick={wakeHud}
          aria-label={dict.visualizer.showHud}
          title={dict.visualizer.zenHint}
          data-testid="visualizer-show-hud-button"
          className="ez-safe-bottom absolute right-4 bottom-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a1024]/55 px-3 py-1.5 text-xs font-medium text-white/75 opacity-45 backdrop-blur-xl transition hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{dict.visualizer.showHud}</span>
        </button>
      ) : null}

      <CosmicBeatGameOverlay
        open={gameOpen}
        onClose={() => setGameOpen(false)}
        palette={palette}
        isPlaying={isPlaying}
        onTogglePlayPause={onTogglePlayPause}
        trackTitle={displayTitle}
        trackSubtitle={displaySubtitle}
        stationGenre={stationGenre}
      />
    </div>
  );
}
