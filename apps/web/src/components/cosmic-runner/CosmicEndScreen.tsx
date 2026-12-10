'use client';

import React from 'react';
import {
  CheckCircle2,
  Coins,
  Infinity as InfinityIcon,
  Layers,
  Loader2,
  RotateCcw,
  Trophy,
  UserCheck,
  Wrench,
} from 'lucide-react';
import type { CosmicRunnerScoreBoards } from '../../lib/cosmic-runner-api-client';
import type { CosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';
import type {
  CosmicProgress,
  CosmicRunnerSnapshot,
} from '../../lib/game/cosmic-runner-engine';

export type CosmicSubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'accepted'; boards: CosmicRunnerScoreBoards }
  | { status: 'ineligible'; reason?: string }
  | { status: 'rejected'; reason?: string; error?: string }
  | { status: 'offline'; reason?: string };

export interface CosmicEndScreenProps {
  variant: 'gameover' | 'zen_summary';
  copy: CosmicRunnerCopy;
  snapshot: CosmicRunnerSnapshot;
  progress: CosmicProgress;
  submitState: CosmicSubmitState;
  reducedMotion: boolean;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  onOpenLeaderboard: () => void;
  onOpenHangar: () => void;
  onClose: () => void;
}

function formatAcceptedBoardsText(
  boards: CosmicRunnerScoreBoards,
  copy: CosmicRunnerCopy,
): string {
  const parts: string[] = [];
  if (boards.daily) {
    parts.push(`${copy.scoreAcceptedPrefix} #${boards.daily.rank} ${copy.boardDaily.toLowerCase()}`);
  }
  if (boards.weekly) {
    parts.push(`${copy.scoreAcceptedPrefix} #${boards.weekly.rank} ${copy.boardWeekly.toLowerCase()}`);
  }
  if (boards.alltime) {
    parts.push(`${copy.scoreAcceptedPrefix} #${boards.alltime.rank} ${copy.boardAlltime.toLowerCase()}`);
  }
  const anyImproved = Boolean(
    boards.daily?.improved || boards.weekly?.improved || boards.alltime?.improved,
  );
  if (anyImproved) {
    parts.push(copy.personalBestTag);
  }
  return parts.length > 0 ? parts.join(' · ') : copy.scoreAcceptedPrefix;
}

export function CosmicEndScreen({
  variant,
  copy,
  snapshot,
  progress,
  submitState,
  reducedMotion,
  onPlayAgain,
  onBackToMenu,
  onOpenLeaderboard,
  onOpenHangar,
  onClose,
}: CosmicEndScreenProps): React.ReactElement {
  const isZenSummary = variant === 'zen_summary';

  const renderSubmissionBanner = (): React.ReactElement | null => {
    if (isZenSummary || submitState.status === 'idle') return null;

    if (submitState.status === 'submitting') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-100"
        >
          <Loader2 className={`h-3.5 w-3.5 ${reducedMotion ? '' : 'animate-spin'}`} />
          <span>{copy.submittingScore}</span>
        </div>
      );
    }

    if (submitState.status === 'accepted') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-100"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{formatAcceptedBoardsText(submitState.boards, copy)}</span>
        </div>
      );
    }

    const reason =
      submitState.status === 'rejected' || submitState.status === 'ineligible'
        ? submitState.reason
        : undefined;

    if (reason === 'not_enrolled') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-violet-400/35 bg-violet-500/15 px-4 py-2.5 text-xs text-violet-100"
        >
          <UserCheck className="h-4 w-4 shrink-0 text-violet-300" />
          <span>{copy.passportHint}</span>
        </div>
      );
    }

    if (reason === 'not_configured') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
        >
          {copy.leaderboardNotConfigured}
        </div>
      );
    }

    if (reason === 'rate_limit') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
        >
          {copy.submissionRateLimit}
        </div>
      );
    }

    if (submitState.status === 'offline') {
      return (
        <div
          data-testid="cosmic-submit-status"
          className="mt-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-slate-300"
        >
          {copy.submissionUnrankedOffline}
        </div>
      );
    }

    return (
      <div
        data-testid="cosmic-submit-status"
        className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-100"
      >
        {copy.submissionRejected}
        {reason ? ` (${reason})` : ''}
      </div>
    );
  };

  return (
    <div
      data-testid={isZenSummary ? 'cosmic-zen-summary' : 'cosmic-gameover-panel'}
      style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
      className="absolute inset-0 z-20 flex overflow-y-auto overscroll-contain touch-pan-y p-4"
    >
      <div className="m-auto w-full max-w-md rounded-3xl border border-white/15 bg-[#0a1024]/88 p-6 text-center backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] sm:p-7">
        {!isZenSummary && snapshot.isNewRecord ? (
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.35)]">
            <Trophy className="h-3.5 w-3.5" />
            <span>{copy.newRecordBadge}</span>
          </div>
        ) : null}

        {isZenSummary ? (
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-200">
            <InfinityIcon className="h-3.5 w-3.5" />
            <span>{copy.zenChip}</span>
          </div>
        ) : null}

        <h2
          className={`bg-clip-text text-3xl font-extrabold text-transparent ${
            isZenSummary
              ? 'bg-gradient-to-r from-teal-300 via-cyan-300 to-violet-300'
              : 'bg-gradient-to-r from-rose-300 via-fuchsia-300 to-violet-300'
          }`}
        >
          {isZenSummary ? copy.zenSummaryTitle : copy.gameOverTitle}
        </h2>

        {isZenSummary ? (
          <p className="mt-1.5 text-xs text-slate-300/85">{copy.zenSummarySubtitle}</p>
        ) : null}

        {/* Orbs Banked Pill */}
        <div
          data-testid="cosmic-orbs-banked-pill"
          className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-xs font-bold text-amber-200"
        >
          <Coins className="h-3.5 w-3.5 text-amber-300" />
          <span>
            +{snapshot.orbs} {copy.orbsBankedLabel}
          </span>
          <span className="text-amber-300/75">·</span>
          <span className="font-mono text-amber-100">
            {progress.orbsBank.toLocaleString()} {copy.orbsUnit}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-medium text-slate-300/75">{copy.scoreLabel}</p>
            <p className="font-mono text-xl font-bold text-white tabular-nums">
              {snapshot.score.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-medium text-slate-300/75">
              {isZenSummary ? copy.orbBankLabel : copy.bestLabel}
            </p>
            <p className="font-mono text-xl font-bold text-amber-300 tabular-nums">
              {isZenSummary
                ? progress.orbsBank.toLocaleString()
                : (snapshot.best ?? 0).toLocaleString()}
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
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-medium text-slate-300/75">{copy.perfectShotsLabel}</p>
            <p className="font-mono text-sm font-semibold text-amber-200 tabular-nums">
              {snapshot.perfectShots}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-medium text-slate-300/75">
              {copy.ufosDestroyedLabel} · {copy.bossesDefeatedLabel}
            </p>
            <p className="font-mono text-sm font-semibold text-emerald-200 tabular-nums">
              {snapshot.ufosDestroyed} · {snapshot.bossesDefeated}
            </p>
          </div>
        </div>

        {renderSubmissionBanner()}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            data-testid="cosmic-game-play-again-button"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.45)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{copy.playAgainButton}</span>
          </button>

          {isZenSummary ? (
            <button
              type="button"
              onClick={onOpenHangar}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-100 transition hover:bg-cyan-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>{copy.hangarButton}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-100 transition hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Trophy className="h-3.5 w-3.5" />
              <span>{copy.leaderboardButton}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToMenu}
            data-testid="cosmic-back-to-menu-button"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{copy.backToMenuButton}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {copy.backToVisualsButton}
          </button>
        </div>
      </div>
    </div>
  );
}
