'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { VisualizerPalette } from '@ez2listen/core';
import {
  Clock,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { getWebAudioFrequencyData } from '../lib/web-store';
import { BeatAnalyzer } from '../lib/game/beat-analyzer';
import { getCosmicRunnerCopy } from '../lib/game/cosmic-runner-copy';
import {
  CosmicRunnerEngine,
  type CosmicRunnerSnapshot,
} from '../lib/game/cosmic-runner-engine';

export interface CosmicBeatGameOverlayProps {
  open: boolean;
  onClose: () => void;
  palette: VisualizerPalette;
  isPlaying: boolean;
  onTogglePlayPause: () => void;
  trackTitle?: string | null;
  trackSubtitle?: string | null;
}

type OverlayPhase = 'start' | 'countdown' | 'playing' | 'paused' | 'gameover';

const COUNTDOWN_TOTAL_SEC = 1.95; // 3 (0.55s) -> 2 (0.55s) -> 1 (0.55s) -> GO! (0.3s)

function formatCountdownLabel(remainingSec: number, goLabel: string): string {
  if (remainingSec > 1.4) return '3';
  if (remainingSec > 0.85) return '2';
  if (remainingSec > 0.3) return '1';
  return goLabel;
}

export function CosmicBeatGameOverlay({
  open,
  onClose,
  palette,
  isPlaying,
  onTogglePlayPause,
  trackTitle = null,
  trackSubtitle = null,
}: CosmicBeatGameOverlayProps): React.ReactElement | null {
  const { locale } = useI18n();
  const copy = useMemo(() => getCosmicRunnerCopy(locale), [locale]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CosmicRunnerEngine | null>(null);
  const analyzerRef = useRef<BeatAnalyzer | null>(null);

  if (!engineRef.current) {
    engineRef.current = new CosmicRunnerEngine();
  }
  if (!analyzerRef.current) {
    analyzerRef.current = new BeatAnalyzer();
  }

  const [uiPhase, setUiPhase] = useState<OverlayPhase>('start');
  const [countdownText, setCountdownText] = useState<string>('3');
  const [signalSource, setSignalSource] = useState<'live' | 'synthetic'>('synthetic');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [snapshot, setSnapshot] = useState<CosmicRunnerSnapshot>(() =>
    engineRef.current!.getSnapshot(),
  );

  const phaseRef = useRef<OverlayPhase>('start');
  const thrustRef = useRef(false);
  const countdownRemainingRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const paletteRef = useRef(palette);
  const reducedMotionRef = useRef(reducedMotion);
  const copyGoLabelRef = useRef(copy.goLabel);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    paletteRef.current = palette;
    engineRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    copyGoLabelRef.current = copy.goLabel;
  }, [copy.goLabel]);

  const setPhase = useCallback((next: OverlayPhase) => {
    phaseRef.current = next;
    setUiPhase(next);
    if (next !== 'playing' && next !== 'countdown') {
      thrustRef.current = false;
    }
  }, []);

  const startMission = useCallback(() => {
    const engine = engineRef.current;
    const analyzer = analyzerRef.current;
    if (!engine || !analyzer) return;

    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    analyzer.reset();
    engine.reset(Date.now() >>> 0);
    engine.setPalette(paletteRef.current);
    engine.setReducedMotion(reducedMotionRef.current);

    countdownRemainingRef.current = COUNTDOWN_TOTAL_SEC;
    setCountdownText('3');
    setSnapshot(engine.getSnapshot());
    setPhase('countdown');
  }, [setPhase]);

  const togglePause = useCallback(() => {
    const current = phaseRef.current;
    if (current === 'playing' || current === 'countdown') {
      setPhase('paused');
    } else if (current === 'paused') {
      if (countdownRemainingRef.current > 0) {
        setPhase('countdown');
      } else {
        setPhase('playing');
      }
    }
  }, [setPhase]);

  // Reset to start screen whenever overlay opens
  useEffect(() => {
    if (!open) return;
    const engine = engineRef.current;
    const analyzer = analyzerRef.current;
    if (engine && analyzer) {
      analyzer.reset();
      engine.reset();
      engine.setPalette(paletteRef.current);
      engine.setReducedMotion(reducedMotionRef.current);
      setSnapshot(engine.getSnapshot());
    }
    countdownRemainingRef.current = 0;
    thrustRef.current = false;
    setSignalSource(isPlayingRef.current ? 'live' : 'synthetic');
    setPhase('start');
  }, [open, setPhase]);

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

  // Lock body scroll while open
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Keyboard controls (isolated from underlying visualizer)
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key;
      const lower = key.toLowerCase();
      const phase = phaseRef.current;

      if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (phase === 'playing' || phase === 'countdown') {
          setPhase('paused');
        } else {
          onClose();
        }
        return;
      }

      if (lower === 'p') {
        if (phase === 'playing' || phase === 'countdown' || phase === 'paused') {
          event.preventDefault();
          event.stopPropagation();
          togglePause();
        }
        return;
      }

      if (key === 'Enter') {
        if (event.target instanceof HTMLButtonElement) {
          event.stopPropagation();
          return;
        }
        if (phase === 'start' || phase === 'gameover') {
          event.preventDefault();
          event.stopPropagation();
          startMission();
          return;
        }
        if (phase === 'paused') {
          event.preventDefault();
          event.stopPropagation();
          togglePause();
          return;
        }
      }

      const isThrustKey =
        key === ' ' || event.code === 'Space' || key === 'ArrowUp' || lower === 'w';
      if (isThrustKey) {
        event.preventDefault();
        event.stopPropagation();
        if (phase === 'playing' || phase === 'countdown') {
          thrustRef.current = true;
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      const key = event.key;
      const lower = key.toLowerCase();
      if (key === ' ' || event.code === 'Space' || key === 'ArrowUp' || lower === 'w') {
        thrustRef.current = false;
      }
    };

    const clearThrust = (): void => {
      thrustRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearThrust);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearThrust);
    };
  }, [open, onClose, setPhase, startMission, togglePause]);

  // High-DPI Canvas sizing, visibility auto-pause, and rAF loop (runs only while open)
  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const engine = engineRef.current;
    const analyzer = analyzerRef.current;
    if (!canvas || !container || !engine || !analyzer) return;

    let cssWidth = Math.max(1, container.clientWidth || window.innerWidth || 1280);
    let cssHeight = Math.max(1, container.clientHeight || window.innerHeight || 720);
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncCanvasSize = (): void => {
      const rect = container.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
      cssHeight = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
      dpr = Math.min(2, window.devicePixelRatio || 1);

      const pixelWidth = Math.max(1, Math.floor(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.floor(cssHeight * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      engine.resize(cssWidth, cssHeight);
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
    let elapsedSec = 0;
    let lastHudSyncAt = 0;
    let lastSnapshot = engine.getSnapshot();
    let lastSource: 'live' | 'synthetic' = signalSource;
    let lastCountdownLabel = '3';

    const isHidden = (): boolean =>
      typeof document !== 'undefined' && Boolean(document.hidden);

    const handleVisibilityChange = (): void => {
      if (isHidden()) {
        thrustRef.current = false;
        if (phaseRef.current === 'playing' || phaseRef.current === 'countdown') {
          setPhase('paused');
        }
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!disposed && rafId === 0) {
        lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (timestamp: number): void => {
      rafId = 0;
      if (disposed || isHidden()) return;

      const rawDt = (timestamp - lastTimestamp) / 1000;
      const dtSec = Number.isFinite(rawDt) ? Math.min(1 / 20, Math.max(0.001, rawDt)) : 1 / 60;
      lastTimestamp = timestamp;
      elapsedSec += dtSec;

      const phase = phaseRef.current;

      // Read live audio bins when music is playing; fall back automatically when paused or unanalysable
      const rawBins = isPlayingRef.current ? getWebAudioFrequencyData() : null;
      const features = analyzer.analyze(rawBins, dtSec);

      if (features.source !== lastSource) {
        lastSource = features.source;
        setSignalSource(features.source);
      }

      if (phase === 'countdown') {
        countdownRemainingRef.current -= dtSec;
        const label = formatCountdownLabel(
          countdownRemainingRef.current,
          copyGoLabelRef.current,
        );
        if (label !== lastCountdownLabel) {
          lastCountdownLabel = label;
          setCountdownText(label);
        }
        engine.update(dtSec, { thrust: false }, features);

        if (countdownRemainingRef.current <= 0) {
          engine.start();
          setPhase('playing');
          const startedSnap = engine.getSnapshot();
          lastSnapshot = startedSnap;
          setSnapshot(startedSnap);
        }
      } else if (phase === 'playing') {
        engine.update(dtSec, { thrust: thrustRef.current }, features);
        const nextSnap = engine.getSnapshot();

        const discreteChanged =
          nextSnap.state !== lastSnapshot.state ||
          nextSnap.lives !== lastSnapshot.lives ||
          nextSnap.combo !== lastSnapshot.combo ||
          nextSnap.orbs !== lastSnapshot.orbs ||
          nextSnap.shield !== lastSnapshot.shield ||
          nextSnap.slowmo !== lastSnapshot.slowmo ||
          nextSnap.hyperdrive !== lastSnapshot.hyperdrive;

        if (nextSnap.state === 'gameover') {
          lastSnapshot = nextSnap;
          setSnapshot(nextSnap);
          setPhase('gameover');
        } else if (discreteChanged || timestamp - lastHudSyncAt >= 75) {
          lastHudSyncAt = timestamp;
          lastSnapshot = nextSnap;
          setSnapshot(nextSnap);
        }
      } else if (phase === 'start' || phase === 'gameover') {
        engine.update(dtSec, { thrust: false }, features);
      }

      if (ctx) {
        if (typeof ctx.setTransform === 'function') {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        engine.render(ctx, cssWidth, cssHeight, elapsedSec, {
          palette: paletteRef.current,
          reducedMotion: reducedMotionRef.current,
        });
      }

      if (!disposed && !isHidden()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!isHidden()) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [open, setPhase]);

  if (!open) return null;

  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>): void => {
    if (uiPhase !== 'playing' && uiPhase !== 'countdown') return;
    event.preventDefault();
    thrustRef.current = true;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events in tests
    }
  };

  const handleCanvasPointerRelease = (): void => {
    thrustRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogAria}
      data-testid="cosmic-game-overlay"
      data-phase={uiPhase}
      className="fixed inset-0 z-[60] overflow-hidden bg-[#040714] text-white select-none"
    >
      {/* Full-bleed Game Canvas */}
      <canvas
        ref={canvasRef}
        aria-label={copy.canvasAria}
        data-testid="cosmic-game-canvas"
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={handleCanvasPointerRelease}
        onPointerCancel={handleCanvasPointerRelease}
        onLostPointerCapture={handleCanvasPointerRelease}
        style={{ touchAction: 'none' }}
        className="block h-full w-full touch-none"
      />

      {/* Top Glassmorphic Game HUD */}
      <header className="ez-safe-top pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4">
        {/* Top-Left: Score + Combo + Best */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0a1024]/65 px-3.5 py-2 backdrop-blur-2xl shadow-lg">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-slate-300/80 uppercase">
              {copy.scoreLabel}
            </p>
            <p
              data-testid="cosmic-game-score"
              className="font-mono text-lg font-bold leading-tight tabular-nums text-white sm:text-xl"
            >
              {snapshot.score.toLocaleString()}
            </p>
          </div>

          <div className="h-7 w-px bg-white/15" />

          <div>
            <p className="text-[10px] font-semibold tracking-wider text-slate-300/80 uppercase">
              {copy.comboLabel}
            </p>
            <p
              className={`font-mono text-sm font-bold leading-tight tabular-nums sm:text-base ${
                snapshot.combo >= 4
                  ? 'text-fuchsia-300'
                  : snapshot.combo > 1
                    ? 'text-cyan-300'
                    : 'text-slate-200'
              }`}
            >
              x{snapshot.combo}
            </p>
          </div>

          <div className="hidden h-7 w-px bg-white/15 sm:block" />

          <div className="hidden sm:block">
            <p className="text-[10px] font-semibold tracking-wider text-slate-300/80 uppercase">
              {copy.bestLabel}
            </p>
            <p className="font-mono text-sm font-semibold leading-tight tabular-nums text-amber-300">
              {(snapshot.best ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Top-Center: Hearts + Active Power-ups / Hyperdrive */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <div
            aria-label={`${copy.livesAria}: ${snapshot.lives}/3`}
            className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#0a1024]/65 px-3 py-2 backdrop-blur-2xl shadow-lg"
          >
            {[0, 1, 2].map((idx) => {
              const alive = idx < snapshot.lives;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition sm:h-4.5 sm:w-4.5 ${
                    alive
                      ? 'fill-rose-500 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]'
                      : 'text-slate-600'
                  }`}
                />
              );
            })}
          </div>

          {snapshot.shield ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold tracking-wide text-cyan-200 backdrop-blur-xl shadow-[0_0_14px_rgba(34,211,238,0.3)]">
              <Shield className="h-3.5 w-3.5" />
              <span>{copy.shieldChip}</span>
            </div>
          ) : null}

          {snapshot.slowmo ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/45 bg-blue-500/20 px-3 py-1.5 text-xs font-bold tracking-wide text-blue-200 backdrop-blur-xl shadow-[0_0_14px_rgba(96,165,250,0.3)]">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {copy.slowmoChip} {snapshot.slowmoRemainingSec.toFixed(1)}s
              </span>
            </div>
          ) : null}

          {snapshot.hyperdrive ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/50 bg-gradient-to-r from-violet-600/45 via-fuchsia-500/40 to-cyan-500/40 px-3 py-1.5 text-xs font-extrabold tracking-wider text-white backdrop-blur-xl shadow-[0_0_18px_rgba(244,114,182,0.45)]">
              <Zap className="h-3.5 w-3.5 text-amber-300" />
              <span>{copy.hyperdriveChip}</span>
            </div>
          ) : null}
        </div>

        {/* Top-Right: Signal Badge + Now Playing + Music & Game Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div
            role="status"
            data-testid="cosmic-game-signal-badge"
            className="hidden items-center gap-2 rounded-2xl border border-white/15 bg-[#0a1024]/65 px-3 py-2 text-xs font-medium text-slate-100 backdrop-blur-2xl shadow-lg md:inline-flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                signalSource === 'live'
                  ? 'animate-pulse bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]'
                  : 'animate-pulse bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]'
              }`}
            />
            <span>
              {signalSource === 'live' ? copy.liveSyncBadge : copy.demoSignalBadge}
            </span>
          </div>

          {trackTitle ? (
            <div className="hidden max-w-[180px] rounded-2xl border border-white/15 bg-[#0a1024]/65 px-3 py-1.5 backdrop-blur-2xl shadow-lg lg:block">
              <p className="truncate text-xs font-semibold text-white">{trackTitle}</p>
              {trackSubtitle ? (
                <p className="truncate text-[10px] text-slate-300/75">{trackSubtitle}</p>
              ) : null}
            </div>
          ) : null}

          {uiPhase === 'playing' || uiPhase === 'paused' || uiPhase === 'countdown' ? (
            <button
              type="button"
              onClick={togglePause}
              aria-label={uiPhase === 'paused' ? copy.resumeAria : copy.pauseAria}
              title={uiPhase === 'paused' ? copy.resumeAria : copy.pauseAria}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0a1024]/70 text-slate-100 backdrop-blur-2xl transition hover:border-white/30 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {uiPhase === 'paused' ? (
                <Play className="h-4 w-4 translate-x-0.5 fill-current" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>
          ) : null}

          <button
            type="button"
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? copy.pauseMusicAria : copy.playMusicAria}
            title={isPlaying ? copy.pauseMusicAria : copy.playMusicAria}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-[#0a1024]/70 px-3 text-xs font-semibold text-slate-100 backdrop-blur-2xl transition hover:border-cyan-400/40 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 text-cyan-300" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current text-violet-300" />
            )}
            <span className="hidden sm:inline">
              {signalSource === 'live' ? 'LIVE' : 'DEMO'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            title={copy.closeAria}
            data-testid="cosmic-game-close-button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0a1024]/70 text-slate-200 backdrop-blur-2xl transition hover:border-rose-400/45 hover:bg-rose-500/20 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Center Screen Overlays: START / COUNTDOWN / PAUSED / GAMEOVER */}
      {uiPhase === 'start' ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0a1024]/78 p-6 text-center backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] sm:p-8">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>{signalSource === 'live' ? copy.liveSyncBadge : copy.demoSignalBadge}</span>
            </div>

            <h2 className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
              {copy.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-200/90 sm:text-base">
              {copy.pitch}
            </p>

            <div className="mt-5 space-y-1.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-200/85">
              <p className="font-semibold text-white">{copy.controlsHintPrimary}</p>
              <p className="text-slate-300/75">{copy.controlsHintSecondary}</p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-amber-300">
              <Trophy className="h-4 w-4" />
              <span>
                {copy.bestLabel}: {(snapshot.best ?? 0).toLocaleString()}
              </span>
            </div>

            {!isPlaying ? (
              <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-violet-400/25 bg-violet-500/10 px-4 py-2.5 text-xs text-violet-100">
                <p>{copy.musicSyncTip}</p>
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/35 bg-violet-500/25 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-500/40"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>{copy.startMusicAction}</span>
                </button>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startMission}
                data-testid="cosmic-game-start-button"
                className="inline-flex min-w-[168px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-7 py-3 text-base font-bold text-white shadow-[0_0_28px_rgba(139,92,246,0.5)] transition hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <Sparkles className="h-4.5 w-4.5" />
                <span>{copy.startButton}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {copy.backToVisualsButton}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {uiPhase === 'countdown' ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div
            data-testid="cosmic-game-countdown"
            className="rounded-3xl border border-cyan-400/30 bg-[#0a1024]/55 px-10 py-6 backdrop-blur-xl shadow-[0_0_40px_rgba(34,211,238,0.3)]"
          >
            <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-400 bg-clip-text text-6xl font-black tracking-wider text-transparent sm:text-7xl">
              {countdownText}
            </span>
          </div>
        </div>
      ) : null}

      {uiPhase === 'paused' ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0a1024]/82 p-6 text-center backdrop-blur-2xl shadow-2xl sm:p-7">
            <h2 className="text-2xl font-extrabold text-white">{copy.pausedTitle}</h2>
            <p className="mt-2 text-sm text-slate-300/85">{copy.pausedHint}</p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{copy.resumeButton}</span>
              </button>

              <button
                type="button"
                onClick={startMission}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{copy.restartButton}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/15"
              >
                {copy.backToVisualsButton}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {uiPhase === 'gameover' ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0a1024]/84 p-6 text-center backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] sm:p-8">
            {snapshot.isNewRecord ? (
              <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.35)]">
                <Trophy className="h-3.5 w-3.5" />
                <span>{copy.newRecordBadge}</span>
              </div>
            ) : null}

            <h2 className="bg-gradient-to-r from-rose-300 via-fuchsia-300 to-violet-300 bg-clip-text text-3xl font-extrabold text-transparent">
              {copy.gameOverTitle}
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-2.5 text-left">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-300/75">{copy.scoreLabel}</p>
                <p className="font-mono text-xl font-bold text-white tabular-nums">
                  {snapshot.score.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-300/75">{copy.bestLabel}</p>
                <p className="font-mono text-xl font-bold text-amber-300 tabular-nums">
                  {(snapshot.best ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-300/75">{copy.distanceLabel}</p>
                <p className="font-mono text-base font-semibold text-cyan-200 tabular-nums">
                  {snapshot.distance.toLocaleString()} m
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-[11px] font-medium text-slate-300/75">
                  {copy.orbsLabel} · {copy.maxComboLabel}
                </p>
                <p className="font-mono text-base font-semibold text-fuchsia-200 tabular-nums">
                  {snapshot.orbs} · x{snapshot.maxCombo}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startMission}
                data-testid="cosmic-game-play-again-button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.45)] transition hover:scale-105"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{copy.playAgainButton}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/15"
              >
                {copy.backToVisualsButton}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
