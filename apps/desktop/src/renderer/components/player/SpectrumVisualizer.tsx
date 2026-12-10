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
    let phase = 0;
    const engine = getDesktopAudioEngine();

    const draw = () => {
      const bins = engine.getFrequencyData();
      ctx.clearRect(0, 0, width, height);

      const gap = 2;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);

      const accentPrimary =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent-primary')
          .trim() || '#3B82F6';
      const accentSecondary =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent-secondary')
          .trim() || '#60A5FA';

      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, accentPrimary);
      gradient.addColorStop(1, accentSecondary);
      ctx.fillStyle = gradient;

      let hasEnergy = false;
      for (let i = 0; i < bins.length; i += 1) {
        if ((bins[i] ?? 0) > 4) {
          hasEnergy = true;
          break;
        }
      }

      phase += isPlaying ? 0.08 : 0.02;

      for (let i = 0; i < barCount; i += 1) {
        let normalized = 0.08;
        if (hasEnergy) {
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

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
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
