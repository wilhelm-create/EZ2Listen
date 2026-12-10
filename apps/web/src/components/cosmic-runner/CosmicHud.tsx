'use client';

import React from 'react';
import {
  Clock,
  Crosshair,
  Heart,
  LogOut,
  Pause,
  Play,
  Shield,
  Skull,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type { AudioFeatureSource } from '../../lib/game/beat-analyzer';
import type { CosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';
import type { CosmicRunnerSnapshot } from '../../lib/game/cosmic-runner-engine';

export type CosmicOverlayPhase =
  | 'start'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'gameover'
  | 'zen_summary';

export interface CosmicHudProps {
  copy: CosmicRunnerCopy;
  uiPhase: CosmicOverlayPhase;
  snapshot: CosmicRunnerSnapshot;
  signalSource: AudioFeatureSource;
  isPlaying: boolean;
  reducedMotion: boolean;
  trackTitle?: string | null;
  trackSubtitle?: string | null;
  perfectStreak: number;
  perfectFlashVisible: boolean;
  shipYPercent: number;
  bossOutcomeBanner: 'defeated' | 'escaped' | null;
  showTouchFire: boolean;
  beatPulse: boolean;
  onTogglePause: () => void;
  onExitZen: () => void;
  onTogglePlayPause: () => void;
  onClose: () => void;
  onFirePointerDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onFirePointerUp: () => void;
}

const FIRE_RING_RADIUS = 32;
const FIRE_RING_CIRCUMFERENCE = 2 * Math.PI * FIRE_RING_RADIUS;

export function CosmicHud({
  copy,
  uiPhase,
  snapshot,
  signalSource,
  isPlaying,
  reducedMotion,
  trackTitle = null,
  trackSubtitle = null,
  perfectStreak,
  perfectFlashVisible,
  shipYPercent,
  bossOutcomeBanner,
  showTouchFire,
  beatPulse,
  onTogglePause,
  onExitZen,
  onTogglePlayPause,
  onClose,
  onFirePointerDown,
  onFirePointerUp,
}: CosmicHudProps): React.ReactElement {
  const modeLabel =
    snapshot.mode === 'daily'
      ? copy.modeDailyTitle
      : snapshot.mode === 'zen'
        ? copy.zenChip
        : copy.modeClassicTitle;

  const signalLabel =
    signalSource === 'live'
      ? copy.liveSyncBadge
      : signalSource === 'daily'
        ? copy.dailySignalBadge
        : copy.demoSignalBadge;

  const signalShort =
    signalSource === 'live'
      ? copy.liveSignalShort
      : signalSource === 'daily'
        ? copy.dailySignalShort
        : copy.demoSignalShort;

  const dotColorClass =
    signalSource === 'live'
      ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]'
      : signalSource === 'daily'
        ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
        : 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]';

  const pulseClass = reducedMotion ? '' : 'animate-pulse';
  const cooldownClamped = Math.min(1, Math.max(0, snapshot.fireCooldown01));
  const readyFraction = 1 - cooldownClamped;
  const ringOffset = FIRE_RING_CIRCUMFERENCE * (1 - readyFraction);
  const inFlight = uiPhase === 'playing' || uiPhase === 'countdown';

  return (
    <>
      <header className="ez-safe-top pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4">
        {/* Top-Left: Score + Combo + Best + Perfect Streak */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0a1024]/70 px-3.5 py-2 backdrop-blur-2xl shadow-lg">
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

          {!snapshot.zen ? (
            <>
              <div className="hidden h-7 w-px bg-white/15 sm:block" />
              <div className="hidden sm:block">
                <p className="text-[10px] font-semibold tracking-wider text-slate-300/80 uppercase">
                  {copy.bestLabel}
                </p>
                <p className="font-mono text-sm font-semibold leading-tight tabular-nums text-amber-300">
                  {(snapshot.best ?? 0).toLocaleString()}
                </p>
              </div>
            </>
          ) : null}

          {perfectStreak > 0 ? (
            <>
              <div className="h-7 w-px bg-white/15" />
              <div
                data-testid="cosmic-perfect-streak"
                className="flex flex-col items-start"
              >
                <p className="text-[10px] font-semibold tracking-wider text-amber-300/90 uppercase">
                  {copy.perfectStreakLabel}
                </p>
                <p className="font-mono text-sm font-extrabold leading-tight tabular-nums text-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.55)]">
                  ⚡ x{perfectStreak}
                </p>
              </div>
            </>
          ) : null}
        </div>

        {/* Top-Center: Mode Chip + Hearts/Zen + Powerups */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <div
            data-testid="cosmic-mode-chip"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold tracking-wide backdrop-blur-xl shadow-lg ${
              snapshot.mode === 'daily'
                ? 'border-amber-400/45 bg-amber-500/20 text-amber-200'
                : snapshot.mode === 'zen'
                  ? 'border-teal-400/45 bg-teal-500/20 text-teal-200'
                  : 'border-violet-400/40 bg-violet-500/20 text-violet-100'
            }`}
          >
            <span>{modeLabel}</span>
          </div>

          {snapshot.zen ? (
            <div
              data-testid="cosmic-zen-chip"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-teal-400/40 bg-[#0a1024]/70 px-3 py-2 text-xs font-bold tracking-wider text-teal-200 backdrop-blur-2xl shadow-lg"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-300" />
              <span>{copy.zenChip}</span>
            </div>
          ) : (
            <div
              aria-label={`${copy.livesAria}: ${snapshot.lives}/3`}
              data-testid="cosmic-lives-indicator"
              className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#0a1024]/70 px-3 py-2 backdrop-blur-2xl shadow-lg"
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
          )}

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
            className="hidden items-center gap-2 rounded-2xl border border-white/15 bg-[#0a1024]/70 px-3 py-2 text-xs font-medium text-slate-100 backdrop-blur-2xl shadow-lg md:inline-flex"
          >
            <span className={`h-2 w-2 rounded-full ${pulseClass} ${dotColorClass}`} />
            <span>{signalLabel}</span>
          </div>

          {trackTitle ? (
            <div className="hidden max-w-[170px] rounded-2xl border border-white/15 bg-[#0a1024]/70 px-3 py-1.5 backdrop-blur-2xl shadow-lg lg:block">
              <p className="truncate text-xs font-semibold text-white">{trackTitle}</p>
              {trackSubtitle ? (
                <p className="truncate text-[10px] text-slate-300/75">{trackSubtitle}</p>
              ) : null}
            </div>
          ) : null}

          {snapshot.zen && (inFlight || uiPhase === 'paused') ? (
            <button
              type="button"
              onClick={onExitZen}
              data-testid="cosmic-exit-zen-button"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-teal-400/45 bg-teal-500/20 px-3.5 text-xs font-bold text-teal-100 backdrop-blur-2xl transition hover:border-teal-300/70 hover:bg-teal-500/35 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{copy.exitZenButton}</span>
            </button>
          ) : null}

          {inFlight || uiPhase === 'paused' ? (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={uiPhase === 'paused' ? copy.resumeAria : copy.pauseAria}
              title={uiPhase === 'paused' ? copy.resumeAria : copy.pauseAria}
              data-testid="cosmic-game-pause-button"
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
            <span className="hidden sm:inline">{signalShort}</span>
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

      {/* Top-Center Boss HUD & Dramatic Banners */}
      <div className="pointer-events-none absolute inset-x-0 top-24 z-10 flex flex-col items-center gap-2 px-4 sm:top-20">
        {snapshot.bossIncoming ? (
          <div
            role="alert"
            data-testid="cosmic-boss-incoming-banner"
            className={`rounded-2xl border border-rose-400/70 bg-rose-950/85 px-6 py-2.5 text-center text-sm font-black tracking-widest text-rose-100 uppercase backdrop-blur-xl shadow-[0_0_32px_rgba(244,63,94,0.55)] sm:text-base ${
              reducedMotion ? '' : 'animate-pulse'
            }`}
          >
            {copy.bossIncomingBanner}
          </div>
        ) : null}

        {snapshot.boss?.active ? (
          <div
            data-testid="cosmic-boss-hud"
            className="w-full max-w-md rounded-2xl border border-rose-400/40 bg-[#0a1024]/80 px-4 py-2.5 backdrop-blur-2xl shadow-[0_0_28px_rgba(244,63,94,0.28)]"
          >
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Skull className="h-4 w-4 text-rose-400" />
                <span className="text-xs font-extrabold tracking-wider text-rose-100 uppercase">
                  {copy.bossName}
                </span>
              </div>

              <div className="flex items-center gap-1.5" aria-label={`${copy.bossPhaseLabel} ${snapshot.boss.phase}`}>
                <span className="text-[10px] font-semibold text-slate-300 uppercase">
                  {copy.bossPhaseLabel} {snapshot.boss.phase}/3
                </span>
                {[1, 2, 3].map((p) => {
                  const activePip = p <= snapshot.boss!.phase;
                  return (
                    <span
                      key={p}
                      data-testid={`cosmic-boss-phase-pip-${p}`}
                      data-active={activePip ? 'true' : 'false'}
                      className={`h-2 w-4 rounded-full transition ${
                        activePip
                          ? p === 3
                            ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]'
                            : p === 2
                              ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                              : 'bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.75)]'
                          : 'bg-white/15'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                data-testid="cosmic-boss-hp-fill"
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 transition-[width] duration-100"
                style={{ width: `${Math.round(Math.min(1, Math.max(0, snapshot.boss.hp01)) * 100)}%` }}
              />
            </div>
          </div>
        ) : null}

        {bossOutcomeBanner === 'defeated' ? (
          <div
            role="status"
            data-testid="cosmic-boss-defeated-banner"
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/65 bg-gradient-to-r from-amber-500/30 via-fuchsia-500/30 to-cyan-500/30 px-6 py-2.5 text-sm font-black tracking-wider text-amber-100 uppercase backdrop-blur-xl shadow-[0_0_32px_rgba(251,191,36,0.45)] sm:text-base"
          >
            <Trophy className="h-4.5 w-4.5 text-amber-300" />
            <span>{copy.bossDefeatedBanner}</span>
          </div>
        ) : null}

        {bossOutcomeBanner === 'escaped' ? (
          <div
            role="status"
            data-testid="cosmic-boss-escaped-banner"
            className="rounded-full border border-sky-400/40 bg-sky-950/75 px-4 py-1 text-xs font-bold tracking-wider text-sky-200 uppercase backdrop-blur-xl"
          >
            {copy.bossEscapedBanner}
          </div>
        ) : null}
      </div>

      {/* Near-ship PERFECT! floating flash */}
      {uiPhase === 'playing' && perfectFlashVisible ? (
        <div
          aria-hidden="true"
          data-testid="cosmic-perfect-flash"
          className="pointer-events-none absolute left-[24%] z-10 -translate-y-10"
          style={{ top: `${Math.min(82, Math.max(18, shipYPercent))}%` }}
        >
          <span className="inline-block rounded-full border border-amber-300/60 bg-amber-400/20 px-2.5 py-0.5 font-mono text-xs font-black tracking-wider text-amber-200 shadow-[0_0_16px_rgba(253,224,71,0.55)] backdrop-blur-sm">
            {copy.perfectLabel}
          </span>
        </div>
      ) : null}

      {/* Touch On-Screen FIRE Button (bottom-right) */}
      {showTouchFire && uiPhase === 'playing' ? (
        <div className="ez-safe-bottom pointer-events-none absolute right-5 bottom-6 z-20">
          <button
            type="button"
            aria-label={copy.fireButtonAria}
            data-testid="cosmic-fire-button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onFirePointerDown(e);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onFirePointerUp();
            }}
            onPointerCancel={onFirePointerUp}
            onLostPointerCapture={onFirePointerUp}
            style={{ touchAction: 'none' }}
            className={`pointer-events-auto relative flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/55 bg-[#0a1024]/55 text-white backdrop-blur-xl transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400 ${
              beatPulse && !reducedMotion
                ? 'scale-105 shadow-[0_0_30px_rgba(253,224,71,0.65)] border-amber-300/80'
                : 'shadow-[0_0_24px_rgba(34,211,238,0.4)]'
            }`}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 76 76"
            >
              <circle
                cx="38"
                cy="38"
                r={FIRE_RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="3.5"
              />
              <circle
                cx="38"
                cy="38"
                r={FIRE_RING_RADIUS}
                fill="none"
                stroke={beatPulse ? '#FDE047' : '#22D3EE'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={FIRE_RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="flex flex-col items-center gap-0.5">
              <Crosshair className="h-5 w-5 text-cyan-200" />
              <span className="text-[10px] font-extrabold tracking-widest text-white">
                {copy.fireButtonLabel}
              </span>
            </span>
          </button>
        </div>
      ) : null}
    </>
  );
}
