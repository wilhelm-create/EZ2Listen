import { useEffect, useRef } from 'react';
import { getDesktopAudioEngine } from '../../audio/audio-engine';

export interface SpectrumVisualizerProps {
  isPlaying: boolean;
  width?: number;
  height?: number;
  barCount?: number;
  className?: string;
}

export function SpectrumVisualizer({
  isPlaying,
  width = 180,
  height = 36,
  barCount = 24,
  className = '',
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let phase = 0;
    const engine = getDesktopAudioEngine();

    let cachedGradient: CanvasGradient = ctx.createLinearGradient(0, height, 0, 0);

    const refreshGradient = () => {
      const styles = getComputedStyle(document.documentElement);
      const accentPrimary = styles.getPropertyValue('--accent-primary').trim() || '#3B82F6';
      const accentSecondary = styles.getPropertyValue('--accent-secondary').trim() || '#60A5FA';
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, accentPrimary);
      gradient.addColorStop(1, accentSecondary);
      cachedGradient = gradient;
    };

    refreshGradient();

    const draw = (scheduleNext: boolean) => {
      if (disposed) return;

      const bins = isPlaying ? engine.getFrequencyData() : null;
      ctx.clearRect(0, 0, width, height);

      const gap = 2;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);

      ctx.fillStyle = cachedGradient;

      let hasEnergy = false;
      if (bins) {
        for (let i = 0; i < bins.length; i += 1) {
          if ((bins[i] ?? 0) > 4) {
            hasEnergy = true;
            break;
          }
        }
      }

      if (isPlaying) {
        phase += 0.08;
      }

      for (let i = 0; i < barCount; i += 1) {
        let normalized = 0.08;
        if (bins && hasEnergy) {
          if (bins.length >= 256) {
            const maxBin = Math.max(2, Math.min(bins.length - 1, Math.floor(bins.length * 0.54)));
            const t0 = Math.pow(i / barCount, 1.85);
            const t1 = Math.pow((i + 1) / barCount, 1.85);
            const startIdx = Math.min(maxBin - 1, 1 + Math.floor(t0 * (maxBin - 1)));
            const endIdx = Math.max(startIdx + 1, Math.min(maxBin, 1 + Math.ceil(t1 * (maxBin - 1))));
            let peak = 0;
            for (let b = startIdx; b < endIdx; b += 1) {
              const val = bins[b] ?? 0;
              if (val > peak) peak = val;
            }
            normalized = Math.max(0.08, peak / 255);
          } else {
            const binIndex = Math.min(
              bins.length - 1,
              Math.floor((i / barCount) * Math.min(bins.length, 48))
            );
            normalized = Math.max(0.08, (bins[binIndex] ?? 0) / 255);
          }
        } else if (isPlaying) {
          // Gentle procedural animation when playing without live FFT energy (e.g. headless/mock)
          normalized =
            0.18 +
            0.42 *
              Math.abs(Math.sin(phase + i * 0.45) * Math.cos(phase * 0.6 + i * 0.2));
        }

        const barHeight = Math.max(3, Math.round(normalized * (height - 4)));
        const x = i * (barWidth + gap);
        const y = height - barHeight;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      if (scheduleNext && isPlaying && !disposed) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const tick = () => draw(true);

    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        refreshGradient();
        if (!isPlaying && !disposed) {
          draw(false);
        }
      });
      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style'],
      });
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        refreshGradient();
        if (!isPlaying && !disposed) {
          draw(false);
        }
      });
      resizeObserver.observe(canvas);
    }

    if (isPlaying) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      // Draw one clean idle frame and do not schedule rAF when paused
      draw(false);
    }

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [isPlaying, width, height, barCount]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-label="Live audio spectrum visualizer"
      className={`rounded-md ${className}`}
    />
  );
}
