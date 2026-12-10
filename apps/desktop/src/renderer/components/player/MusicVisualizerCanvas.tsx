import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MusicVisualizerEngine,
  type AudioReactiveMetrics,
  type VisualizerModeId,
  type VisualizerPalette,
  type VisualizerSceneId,
} from '@ez2listen/core';
import { getDesktopAudioEngine } from '../../audio/audio-engine';

const DEFAULT_PRIMARY = '#6366F1';
const DEFAULT_SECONDARY = '#06B6D4';
const DEFAULT_TERTIARY = '#F472B6';

export interface MusicVisualizerCanvasProps {
  isPlaying: boolean;
  mode: VisualizerModeId;
  intensity?: number;
  accentPrimary?: string;
  accentSecondary?: string;
  accentTertiary?: string;
  className?: string;
  onMetrics?: (metrics: AudioReactiveMetrics) => void;
  onActiveMixSceneChange?: (scene: VisualizerSceneId) => void;
}

function resolvePalette(
  accentPrimary?: string,
  accentSecondary?: string,
  accentTertiary?: string,
): VisualizerPalette {
  let cssPrimary = '';
  let cssSecondary = '';

  if (typeof document !== 'undefined' && typeof getComputedStyle === 'function') {
    const styles = getComputedStyle(document.documentElement);
    cssPrimary = styles.getPropertyValue('--accent-primary').trim();
    cssSecondary = styles.getPropertyValue('--accent-secondary').trim();
  }

  return {
    primary: accentPrimary?.trim() || cssPrimary || DEFAULT_PRIMARY,
    secondary: accentSecondary?.trim() || cssSecondary || DEFAULT_SECONDARY,
    tertiary: accentTertiary?.trim() || DEFAULT_TERTIARY,
  };
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function areMetricsEqual(a: AudioReactiveMetrics | null, b: AudioReactiveMetrics): boolean {
  if (!a) return false;
  return (
    a.isLiveFft === b.isLiveFft &&
    a.bass === b.bass &&
    a.mid === b.mid &&
    a.treble === b.treble &&
    a.energy === b.energy &&
    a.beat === b.beat &&
    a.peakFlux === b.peakFlux
  );
}

export function MusicVisualizerCanvas({
  isPlaying,
  mode,
  intensity = 1.0,
  accentPrimary,
  accentSecondary,
  accentTertiary,
  className = '',
  onMetrics,
  onActiveMixSceneChange,
}: MusicVisualizerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MusicVisualizerEngine | null>(null);
  const syncPlaybackRef = useRef<(() => void) | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => readReducedMotion());

  const palette = useMemo<VisualizerPalette>(
    () => resolvePalette(accentPrimary, accentSecondary, accentTertiary),
    [accentPrimary, accentSecondary, accentTertiary],
  );

  // Store latest dynamic props in refs so changing mode/intensity/palette never restarts the rAF loop
  const frameConfigRef = useRef({
    isPlaying,
    mode,
    intensity,
    palette,
    reducedMotion,
    onMetrics,
    onActiveMixSceneChange,
  });

  useEffect(() => {
    frameConfigRef.current = {
      isPlaying,
      mode,
      intensity,
      palette,
      reducedMotion,
      onMetrics,
      onActiveMixSceneChange,
    };
  }, [isPlaying, mode, intensity, palette, reducedMotion, onMetrics, onActiveMixSceneChange]);

  // Listen to OS prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    setReducedMotion(mq.matches);

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    if (typeof mq.addListener === 'function') {
      mq.addListener(handleChange);
      return () => mq.removeListener(handleChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!engineRef.current) {
      engineRef.current = new MusicVisualizerEngine();
    }
    const visualEngine = engineRef.current;
    const audioEngine = getDesktopAudioEngine();

    const size = {
      width: 1280,
      height: 720,
      dpr: 1,
    };

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssWidth = Math.max(
        1,
        Math.round(rect.width || canvas.clientWidth || window.innerWidth || 1280),
      );
      const cssHeight = Math.max(
        1,
        Math.round(rect.height || canvas.clientHeight || window.innerHeight || 720),
      );
      const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));

      const backingWidth = Math.round(cssWidth * dpr);
      const backingHeight = Math.round(cssHeight * dpr);

      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }

      size.width = cssWidth;
      size.height = cssHeight;
      size.dpr = dpr;
    };

    syncCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
      });
      resizeObserver.observe(canvas);
    }
    window.addEventListener('resize', syncCanvasSize);

    let rafId = 0;
    let disposed = false;
    let lastTimestamp = 0;
    let lastMetricsEmit = 0;
    let lastActiveMixScene: VisualizerSceneId | null = null;
    let lastMetrics: AudioReactiveMetrics | null = null;

    const isDocumentHidden = (): boolean =>
      typeof document !== 'undefined' && Boolean(document.hidden);

    const shouldRunLoop = (): boolean =>
      frameConfigRef.current.isPlaying && !isDocumentHidden();

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const drawFrame = (timestamp: number) => {
      const dtSec =
        lastTimestamp > 0
          ? Math.min(0.1, Math.max(0.001, (timestamp - lastTimestamp) / 1000))
          : 1 / 60;
      lastTimestamp = timestamp;

      const cfg = frameConfigRef.current;
      const bins = cfg.isPlaying ? audioEngine.getFrequencyData() : null;

      if (typeof ctx.setTransform === 'function') {
        ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      }

      const metrics = visualEngine.render(ctx, size.width, size.height, {
        bins,
        isPlaying: cfg.isPlaying,
        dtSec,
        mode: cfg.mode,
        palette: cfg.palette,
        intensity: cfg.intensity,
        reducedMotion: cfg.reducedMotion,
      });

      if (cfg.onActiveMixSceneChange) {
        const activeMixScene = visualEngine.getActiveMixScene();
        if (activeMixScene !== lastActiveMixScene) {
          lastActiveMixScene = activeMixScene;
          cfg.onActiveMixSceneChange(activeMixScene);
        }
      }

      if (
        cfg.onMetrics &&
        timestamp - lastMetricsEmit >= 180 &&
        !areMetricsEqual(lastMetrics, metrics)
      ) {
        lastMetricsEmit = timestamp;
        lastMetrics = metrics;
        cfg.onMetrics(metrics);
      }
    };

    const renderFrame = (timestamp: number) => {
      rafId = 0;
      if (disposed || isDocumentHidden()) {
        return;
      }

      drawFrame(timestamp);

      if (!disposed && shouldRunLoop()) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const scheduleSingleOrLoop = () => {
      if (disposed || isDocumentHidden()) {
        stopLoop();
        return;
      }
      if (shouldRunLoop()) {
        if (rafId === 0) {
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } else {
        stopLoop();
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    syncPlaybackRef.current = scheduleSingleOrLoop;

    const handleVisibilityChange = () => {
      if (isDocumentHidden()) {
        stopLoop();
      } else if (frameConfigRef.current.isPlaying) {
        if (rafId === 0 && !disposed) {
          lastTimestamp = 0;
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
      window.removeEventListener('resize', syncCanvasSize);
      resizeObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    syncPlaybackRef.current?.();
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      data-visualizer-canvas="true"
      data-visualizer-mode={mode}
      data-visualizer-intensity={intensity}
      aria-label="Music-reactive fullscreen visualizer"
      className={`block h-full w-full ${className}`}
    />
  );
}
