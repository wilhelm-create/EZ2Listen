'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { VisualizerPalette } from '@ez2listen/core';
import { Check, Coins, Lock, Palette, Sparkles, X } from 'lucide-react';
import type { CosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';
import {
  COSMIC_PILOTS,
  COSMIC_SHIPS,
  previewDraw,
  saveCosmicProgress,
  selectCosmetic,
  tryUnlock,
  type CosmicProgress,
  type CosmicThemeId,
} from '../../lib/game/cosmic-runner-engine';

export interface CosmicHangarPanelProps {
  open: boolean;
  copy: CosmicRunnerCopy;
  progress: CosmicProgress;
  activeThemeId: CosmicThemeId;
  palette: VisualizerPalette;
  reducedMotion: boolean;
  onProgressChange: (next: CosmicProgress) => void;
  onClose: () => void;
}

const PREVIEW_W = 128;
const PREVIEW_H = 74;

interface ConfirmTarget {
  kind: 'ship' | 'pilot';
  id: string;
}

export function CosmicHangarPanel({
  open,
  copy,
  progress,
  activeThemeId,
  palette,
  reducedMotion,
  onProgressChange,
  onClose,
}: CosmicHangarPanelProps): React.ReactElement | null {
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const canvasRefs = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmTarget(null);
    }
  }, [open]);

  // Shared rAF loop for hangar previews ONLY while panel is open
  useEffect(() => {
    if (!open) return;

    let rafId = 0;
    let disposed = false;
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const drawAll = (timeSec: number): void => {
      for (const ship of COSMIC_SHIPS) {
        const canvas = canvasRefs.current.get(`ship:${ship.id}`);
        if (!canvas) continue;
        let ctx: CanvasRenderingContext2D | null = null;
        try {
          ctx = canvas.getContext('2d');
        } catch {
          ctx = null;
        }
        if (!ctx) continue;
        ctx.clearRect(0, 0, PREVIEW_W, PREVIEW_H);
        previewDraw(ctx, 'ship', ship.id, PREVIEW_W * 0.5, PREVIEW_H * 0.53, 0.9, timeSec, palette);
      }

      for (const pilot of COSMIC_PILOTS) {
        const canvas = canvasRefs.current.get(`pilot:${pilot.id}`);
        if (!canvas) continue;
        let ctx: CanvasRenderingContext2D | null = null;
        try {
          ctx = canvas.getContext('2d');
        } catch {
          ctx = null;
        }
        if (!ctx) continue;
        ctx.clearRect(0, 0, PREVIEW_W, PREVIEW_H);
        previewDraw(ctx, 'pilot', pilot.id, PREVIEW_W * 0.5, PREVIEW_H * 0.54, 0.85, timeSec, palette);
      }
    };

    if (reducedMotion) {
      drawAll(0);
      return undefined;
    }

    const tick = (nowMs: number): void => {
      rafId = 0;
      if (disposed) return;
      drawAll((nowMs - startMs) / 1000);
      if (!disposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [open, palette, reducedMotion]);

  if (!open) return null;

  const setCanvasRef = (key: string) => (el: HTMLCanvasElement | null) => {
    if (el) {
      canvasRefs.current.set(key, el);
    } else {
      canvasRefs.current.delete(key);
    }
  };

  const handleSelect = (kind: 'ship' | 'pilot', id: string): void => {
    const res = selectCosmetic(progress, kind, id);
    if (res.ok) {
      saveCosmicProgress(res.progress);
      onProgressChange(res.progress);
      setConfirmTarget(null);
    }
  };

  const handleConfirmUnlock = (kind: 'ship' | 'pilot', id: string): void => {
    const res = tryUnlock(progress, kind, id);
    if (res.ok) {
      saveCosmicProgress(res.progress);
      onProgressChange(res.progress);
    }
    setConfirmTarget(null);
  };

  const renderCard = (
    kind: 'ship' | 'pilot',
    item: { id: string; name: string; description: string; cost: number; accentColor: string },
    unlocked: boolean,
    selected: boolean,
  ): React.ReactElement => {
    const canAfford = progress.orbsBank >= item.cost;
    const isConfirming = confirmTarget?.kind === kind && confirmTarget.id === item.id;

    return (
      <div
        key={`${kind}:${item.id}`}
        data-testid={`hangar-card-${kind}-${item.id}`}
        data-selected={selected ? 'true' : 'false'}
        data-unlocked={unlocked ? 'true' : 'false'}
        className={`flex flex-col justify-between rounded-2xl border p-3.5 transition ${
          selected
            ? 'border-cyan-400 bg-gradient-to-br from-cyan-500/20 via-violet-500/15 to-[#0a1024]/70 shadow-[0_0_24px_rgba(34,211,238,0.25)]'
            : unlocked
              ? 'border-white/15 bg-white/5 hover:border-white/30'
              : 'border-white/10 bg-[#070b1a]/75'
        }`}
      >
        <div>
          {/* Animated Canvas Preview */}
          <div className="relative mb-2.5 flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#050817]/80 py-1">
            <canvas
              ref={setCanvasRef(`${kind}:${item.id}`)}
              width={PREVIEW_W}
              height={PREVIEW_H}
              aria-hidden="true"
              className="h-[74px] w-[128px]"
            />
            {selected ? (
              <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-full border border-cyan-300/50 bg-cyan-500/25 px-2 py-0.5 text-[10px] font-bold text-cyan-100">
                <Check className="h-3 w-3" />
                <span>{copy.selectedBadge}</span>
              </span>
            ) : !unlocked ? (
              <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                <Lock className="h-2.5 w-2.5" />
                <span>{copy.lockedBadge}</span>
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-white">{item.name}</h4>
            <span className="font-mono text-xs font-semibold text-amber-300">
              {item.cost === 0 ? copy.freeLabel : `${item.cost} ${copy.orbsUnit}`}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300/80">{item.description}</p>
        </div>

        <div className="mt-3 pt-2 border-t border-white/10">
          {selected ? (
            <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{copy.selectedBadge}</span>
            </div>
          ) : unlocked ? (
            <button
              type="button"
              onClick={() => handleSelect(kind, item.id)}
              data-testid={`hangar-select-${kind}-${item.id}`}
              className="w-full rounded-full border border-violet-400/45 bg-violet-500/25 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-violet-500/40 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {copy.selectAction}
            </button>
          ) : isConfirming ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleConfirmUnlock(kind, item.id)}
                data-testid={`hangar-confirm-unlock-${kind}-${item.id}`}
                className="flex-1 rounded-full bg-gradient-to-r from-amber-500 to-fuchsia-500 px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {copy.confirmUnlockAction} ({item.cost})
              </button>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {copy.cancelAction}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canAfford}
              onClick={() => setConfirmTarget({ kind, id: item.id })}
              data-testid={`hangar-unlock-${kind}-${item.id}`}
              className={`w-full rounded-full px-3 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                canAfford
                  ? 'border border-amber-400/50 bg-amber-500/20 text-amber-100 hover:bg-amber-500/35'
                  : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {canAfford
                ? `${copy.unlockAction} (${item.cost})`
                : `${copy.needMoreOrbsLabel} (${item.cost})`}
            </button>
          )}
        </div>
      </div>
    );
  };

  const handlePanelWheel = (event: React.WheelEvent<HTMLDivElement>): void => {
    const body = scrollBodyRef.current;
    if (!body || body.scrollHeight <= body.clientHeight) return;
    if (event.target instanceof Node && body.contains(event.target)) return;
    const multiplier =
      event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? body.clientHeight : 1;
    body.scrollTop += event.deltaY * multiplier;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.hangarTitle}
      data-testid="cosmic-hangar-panel"
      onWheel={handlePanelWheel}
      style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-3 backdrop-blur-md sm:p-6"
    >
      <div className="flex max-h-[90vh] max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a1024]/92 shadow-[0_28px_80px_-15px_rgba(0,0,0,0.95)]">
        {/* Panel Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div>
            <h3 className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-xl font-black text-transparent sm:text-2xl">
              {copy.hangarTitle}
            </h3>
            <p className="text-xs text-slate-300/80">{copy.hangarSubtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200 sm:inline-flex">
              <Palette className="h-3.5 w-3.5" />
              <span>
                {copy.themeLabel}: {copy.themes[activeThemeId]}
              </span>
            </div>

            <div
              data-testid="hangar-orb-bank"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-500/20 px-3.5 py-1.5 text-xs font-bold text-amber-200"
            >
              <Coins className="h-4 w-4 text-amber-300" />
              <span>
                {progress.orbsBank.toLocaleString()} {copy.orbsUnit}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closePanelAria}
              data-testid="hangar-close-button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollBodyRef}
          data-testid="hangar-scroll-body"
          style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-6 sm:p-6"
        >
          <section aria-labelledby="hangar-ships-heading">
            <h4
              id="hangar-ships-heading"
              className="mb-3 text-xs font-extrabold tracking-widest text-cyan-300 uppercase"
            >
              {copy.shipsSectionTitle}
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COSMIC_SHIPS.map((ship) =>
                renderCard(
                  'ship',
                  ship,
                  progress.unlockedShips.includes(ship.id),
                  progress.selectedShip === ship.id,
                ),
              )}
            </div>
          </section>

          <section aria-labelledby="hangar-pilots-heading">
            <h4
              id="hangar-pilots-heading"
              className="mb-3 text-xs font-extrabold tracking-widest text-fuchsia-300 uppercase"
            >
              {copy.pilotsSectionTitle}
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {COSMIC_PILOTS.map((pilot) =>
                renderCard(
                  'pilot',
                  pilot,
                  progress.unlockedPilots.includes(pilot.id),
                  progress.selectedPilot === pilot.id,
                ),
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
