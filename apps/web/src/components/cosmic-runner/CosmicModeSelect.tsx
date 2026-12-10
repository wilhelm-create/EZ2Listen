'use client';

import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Coins,
  Gamepad2,
  Infinity as InfinityIcon,
  Palette,
  Play,
  Rocket,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import type { AudioFeatureSource } from '../../lib/game/beat-analyzer';
import type { CosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';
import {
  getPilotDef,
  getShipDef,
} from '../../lib/game/cosmic-runner-cosmetics';
import type {
  CosmicDailyChallenge,
  CosmicProgress,
  CosmicRunnerMode,
  CosmicThemeId,
} from '../../lib/game/cosmic-runner-engine';

export interface DailyLeaderboardPreview {
  loading: boolean;
  topScore: number | null;
  myRank: number | null;
}

export interface CosmicModeSelectProps {
  copy: CosmicRunnerCopy;
  selectedMode: CosmicRunnerMode;
  onSelectMode: (mode: CosmicRunnerMode) => void;
  onStart: (mode: CosmicRunnerMode) => void;
  onOpenHangar: () => void;
  onOpenLeaderboard: () => void;
  onClose: () => void;
  onTogglePlayPause: () => void;
  isPlaying: boolean;
  signalSource: AudioFeatureSource;
  activeThemeId: CosmicThemeId;
  dailyChallenge: CosmicDailyChallenge;
  dailyPreview: DailyLeaderboardPreview;
  progress: CosmicProgress;
  bestScore: number;
}

function formatUtcResetCountdown(nowMs: number): string {
  const now = new Date(nowMs);
  const nextMidnightUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
  );
  const diffSec = Math.max(0, Math.floor((nextMidnightUtc - nowMs) / 1000));
  const hours = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CosmicModeSelect({
  copy,
  selectedMode,
  onSelectMode,
  onStart,
  onOpenHangar,
  onOpenLeaderboard,
  onClose,
  onTogglePlayPause,
  isPlaying,
  signalSource,
  activeThemeId,
  dailyChallenge,
  dailyPreview,
  progress,
  bestScore,
}: CosmicModeSelectProps): React.ReactElement {
  const [utcCountdown, setUtcCountdown] = useState<string>(() =>
    formatUtcResetCountdown(Date.now()),
  );

  useEffect(() => {
    setUtcCountdown(formatUtcResetCountdown(Date.now()));
    const timer = setInterval(() => {
      setUtcCountdown(formatUtcResetCountdown(Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedShip = getShipDef(progress.selectedShip);
  const selectedPilot = getPilotDef(progress.selectedPilot);

  const signalBadgeText =
    signalSource === 'live'
      ? copy.liveSyncBadge
      : signalSource === 'daily'
        ? copy.dailySignalBadge
        : copy.demoSignalBadge;

  return (
    <div
      style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
      className="absolute inset-0 z-20 flex overflow-y-auto overscroll-contain touch-pan-y px-3 pt-20 pb-6 sm:p-6"
    >
      <div className="m-auto w-full max-w-3xl rounded-3xl border border-white/15 bg-[#0a1024]/80 p-5 text-center backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(0,0,0,0.92)] sm:p-7">
        {/* Top Meta Chips: Signal, Theme, Orb Bank */}
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/12 px-3 py-1 text-xs font-semibold text-cyan-200">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>{signalBadgeText}</span>
          </div>

          <div
            data-testid="cosmic-theme-chip"
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200"
          >
            <Palette className="h-3.5 w-3.5" />
            <span>
              {copy.themeLabel}: {copy.themes[activeThemeId]}
            </span>
          </div>

          <div
            data-testid="cosmic-start-orb-bank"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200"
          >
            <Coins className="h-3.5 w-3.5 text-amber-300" />
            <span>
              {progress.orbsBank.toLocaleString()} {copy.orbsUnit}
            </span>
          </div>
        </div>

        {/* Hero Title */}
        <h2 className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-400 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-4xl">
          {copy.title}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-200/85 sm:text-sm">
          {copy.pitch}
        </p>

        {/* Three Mode Cards */}
        <div
          role="radiogroup"
          aria-label={copy.title}
          className="mt-5 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-3 sm:gap-3"
        >
          {/* Classic Card */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMode === 'classic'}
            data-testid="cosmic-mode-card-classic"
            onClick={() => onSelectMode('classic')}
            className={`group flex flex-col justify-between rounded-2xl border p-3.5 transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
              selectedMode === 'classic'
                ? 'border-violet-400 bg-gradient-to-br from-violet-500/25 via-indigo-500/15 to-cyan-500/15 shadow-[0_0_24px_rgba(139,92,246,0.3)]'
                : 'border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/10'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Rocket className="h-4 w-4 text-violet-300" />
                  <span>{copy.modeClassicTitle}</span>
                </span>
                {selectedMode === 'classic' ? (
                  <span className="rounded-full bg-violet-400/25 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                    {copy.selectedBadge}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                {copy.modeClassicDesc}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-semibold text-amber-300">
              <span>{copy.bestLabel}</span>
              <span className="font-mono tabular-nums">{bestScore.toLocaleString()}</span>
            </div>
          </button>

          {/* Daily Challenge Card */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMode === 'daily'}
            data-testid="cosmic-mode-card-daily"
            onClick={() => onSelectMode('daily')}
            className={`group flex flex-col justify-between rounded-2xl border p-3.5 transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
              selectedMode === 'daily'
                ? 'border-amber-400 bg-gradient-to-br from-amber-500/25 via-fuchsia-500/15 to-cyan-500/15 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
                : 'border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/10'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Calendar className="h-4 w-4 text-amber-300" />
                  <span>{copy.modeDailyTitle}</span>
                </span>
                {selectedMode === 'daily' ? (
                  <span className="rounded-full bg-amber-400/25 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                    {copy.selectedBadge}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                {copy.modeDailyDesc}
              </p>
            </div>

            <div className="mt-2.5 space-y-1 border-t border-white/10 pt-2 text-[11px]">
              <div className="flex items-center justify-between text-cyan-200">
                <span className="font-mono">{dailyChallenge.dateKey}</span>
                <span className="font-semibold">
                  {dailyChallenge.bpm} BPM · {copy.themes[dailyChallenge.profile]}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300/80">
                <span>{copy.dailyResetsInLabel}</span>
                <span data-testid="cosmic-daily-reset-countdown" className="font-mono tabular-nums text-amber-200">
                  {utcCountdown}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-200">
                <span>{copy.dailyTodaysBestLabel}</span>
                <span className="font-mono font-semibold text-amber-300">
                  {dailyPreview.loading
                    ? '…'
                    : dailyPreview.topScore !== null
                      ? dailyPreview.topScore.toLocaleString()
                      : '—'}
                  {dailyPreview.myRank !== null ? ` · #${dailyPreview.myRank}` : ''}
                </span>
              </div>
            </div>
          </button>

          {/* Zen Card */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedMode === 'zen'}
            data-testid="cosmic-mode-card-zen"
            onClick={() => onSelectMode('zen')}
            className={`group flex flex-col justify-between rounded-2xl border p-3.5 transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
              selectedMode === 'zen'
                ? 'border-teal-400 bg-gradient-to-br from-teal-500/25 via-cyan-500/15 to-violet-500/15 shadow-[0_0_24px_rgba(45,212,191,0.28)]'
                : 'border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/10'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <InfinityIcon className="h-4 w-4 text-teal-300" />
                  <span>{copy.modeZenTitle}</span>
                </span>
                {selectedMode === 'zen' ? (
                  <span className="rounded-full bg-teal-400/25 px-2 py-0.5 text-[10px] font-bold text-teal-200">
                    {copy.selectedBadge}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                {copy.modeZenDesc}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-semibold text-teal-200">
              <span>{copy.orbBankLabel}</span>
              <span className="font-mono tabular-nums">
                {progress.orbsBank.toLocaleString()} {copy.orbsUnit}
              </span>
            </div>
          </button>
        </div>

        {/* Control Hints */}
        <div className="mt-4 space-y-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-slate-200/85">
          <p className="font-semibold text-white">{copy.controlsHintPrimary}</p>
          <p className="font-medium text-cyan-200/95">{copy.controlsHintFire}</p>
          <p className="text-[11px] text-slate-300/75">{copy.controlsHintSecondary}</p>
        </div>

        {/* Music Sync Tip or Daily Sync Info */}
        {selectedMode === 'daily' ? (
          <div className="mt-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-2 text-xs text-amber-100">
            {copy.dailySyncNotice}
          </div>
        ) : !isPlaying ? (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-violet-400/25 bg-violet-500/10 px-4 py-2 text-xs text-violet-100">
            <span>{copy.musicSyncTip}</span>
            <button
              type="button"
              onClick={onTogglePlayPause}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/35 bg-violet-500/25 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-500/40 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>{copy.startMusicAction}</span>
            </button>
          </div>
        ) : null}

        {/* Action Row: Launch + Hangar + Leaderboard + Back */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onStart(selectedMode)}
            data-testid="cosmic-game-start-button"
            className="inline-flex min-w-[176px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-7 py-3 text-sm font-extrabold text-white shadow-[0_0_28px_rgba(139,92,246,0.5)] transition hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400 sm:text-base"
          >
            <Sparkles className="h-4.5 w-4.5" />
            <span>{copy.startButton}</span>
          </button>

          <button
            type="button"
            onClick={onOpenHangar}
            data-testid="cosmic-open-hangar-button"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-4 py-3 text-xs font-bold text-cyan-100 transition hover:border-cyan-300/65 hover:bg-cyan-500/25 focus-visible:outline-2 focus-visible:outline-sky-400 sm:text-sm"
          >
            <Wrench className="h-4 w-4 text-cyan-300" />
            <span>{copy.hangarButton}</span>
            <span className="hidden rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 sm:inline">
              {selectedShip.name} · {selectedPilot.name}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            data-testid="cosmic-open-leaderboard-button"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-100 transition hover:border-amber-300/65 hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-sky-400 sm:text-sm"
          >
            <Trophy className="h-4 w-4 text-amber-300" />
            <span>{copy.leaderboardButton}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 sm:text-sm"
          >
            {copy.backToVisualsButton}
          </button>
        </div>
      </div>
    </div>
  );
}
