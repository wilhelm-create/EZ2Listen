'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Crown,
  Medal,
  RefreshCw,
  Rocket,
  Skull,
  Sparkles,
  Trophy,
  UserCheck,
  WifiOff,
  X,
} from 'lucide-react';
import {
  fetchCosmicLeaderboard,
  type CosmicRunnerBoard,
  type FetchCosmicLeaderboardResult,
} from '../../lib/cosmic-runner-api-client';
import type { CosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';
import {
  getPilotDef,
  getShipDef,
} from '../../lib/game/cosmic-runner-cosmetics';
import { getUtcDateKey } from '../../lib/game/cosmic-runner-engine';

export interface CosmicLeaderboardPanelProps {
  open: boolean;
  initialBoard?: CosmicRunnerBoard;
  copy: CosmicRunnerCopy;
  reducedMotion: boolean;
  notEnrolled?: boolean;
  onClose: () => void;
}

const BOARD_TABS: readonly CosmicRunnerBoard[] = ['daily', 'weekly', 'alltime'];

function renderRankBadge(rank: number): React.ReactElement {
  if (rank === 1) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-amber-300/60 bg-amber-400/20 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.35)]">
        <Crown className="h-4 w-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-300/50 bg-slate-300/20 text-slate-200">
        <Medal className="h-4 w-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-orange-400/50 bg-orange-500/20 text-orange-300">
        <Medal className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 px-1.5 font-mono text-xs font-bold text-slate-300">
      #{rank}
    </span>
  );
}

export function CosmicLeaderboardPanel({
  open,
  initialBoard = 'weekly',
  copy,
  reducedMotion,
  notEnrolled = false,
  onClose,
}: CosmicLeaderboardPanelProps): React.ReactElement | null {
  const [board, setBoard] = useState<CosmicRunnerBoard>(initialBoard);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchCosmicLeaderboardResult | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setBoard(initialBoard);
    }
  }, [open, initialBoard]);

  const loadBoard = useCallback(
    async (targetBoard: CosmicRunnerBoard, signal: AbortSignal) => {
      setLoading(true);
      const dateKey = targetBoard === 'daily' ? getUtcDateKey() : undefined;
      const res = await fetchCosmicLeaderboard(targetBoard, {
        limit: 25,
        date: dateKey,
        signal,
      });
      if (!signal.aborted) {
        setResult(res);
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void loadBoard(board, controller.signal);
    return () => controller.abort();
  }, [open, board, reloadNonce, loadBoard]);

  if (!open) return null;

  const boardLabel = (b: CosmicRunnerBoard): string => {
    if (b === 'daily') return copy.boardDaily;
    if (b === 'weekly') return copy.boardWeekly;
    return copy.boardAlltime;
  };

  const successData = result && result.ok ? result : null;
  const hasMeEntry = Boolean(successData?.entries.some((e) => e.isMe));
  const showPassportHint =
    notEnrolled ||
    Boolean(successData && successData.configured && !successData.me && !hasMeEntry);

  const pulseClass = reducedMotion ? '' : 'animate-pulse';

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
      aria-label={copy.leaderboardTitle}
      data-testid="cosmic-leaderboard-panel"
      onWheel={handlePanelWheel}
      style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-3 backdrop-blur-md sm:p-6"
    >
      <div className="flex max-h-[90vh] max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a1024]/92 shadow-[0_28px_80px_-15px_rgba(0,0,0,0.95)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/20 text-amber-300">
              <Trophy className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="bg-gradient-to-r from-amber-200 via-fuchsia-200 to-cyan-200 bg-clip-text text-xl font-black text-transparent sm:text-2xl">
                {copy.leaderboardTitle}
              </h3>
              <p className="text-xs text-slate-300/80">
                {copy.leaderboardSubtitle}
                {successData ? ` · ${successData.periodKey}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closePanelAria}
            data-testid="leaderboard-close-button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Board Tabs */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3 sm:px-6">
          <div role="tablist" aria-label={copy.leaderboardTitle} className="inline-flex gap-1.5 rounded-full border border-white/10 bg-white/5 p-1">
            {BOARD_TABS.map((tab) => {
              const active = board === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`leaderboard-tab-${tab}`}
                  onClick={() => setBoard(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    active
                      ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {boardLabel(tab)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            aria-label={copy.retryButton}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading && !reducedMotion ? 'animate-spin' : ''}`} />
            <span>{copy.retryButton}</span>
          </button>
        </div>

        {/* Body */}
        <div
          ref={scrollBodyRef}
          data-testid="leaderboard-scroll-body"
          style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-3 sm:p-6"
        >
          {showPassportHint ? (
            <div
              data-testid="leaderboard-passport-hint"
              className="flex items-center gap-2.5 rounded-2xl border border-violet-400/35 bg-violet-500/15 px-4 py-2.5 text-xs text-violet-100"
            >
              <UserCheck className="h-4 w-4 shrink-0 text-violet-300" />
              <span>{copy.passportHint}</span>
            </div>
          ) : null}

          {successData?.me && !hasMeEntry ? (
            <div
              data-testid="leaderboard-my-rank-outside"
              className="flex items-center justify-between rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-100"
            >
              <span>
                {copy.yourRankLabel}: #{successData.me.rank}
              </span>
              <span className="font-mono text-sm text-white">
                {successData.me.score.toLocaleString()}
              </span>
            </div>
          ) : null}

          {loading ? (
            <div data-testid="leaderboard-loading" aria-label={copy.leaderboardLoading} className="space-y-2">
              {[0, 1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className={`h-14 rounded-2xl border border-white/10 bg-white/5 ${pulseClass}`}
                />
              ))}
            </div>
          ) : result && !result.ok ? (
            <div
              data-testid="leaderboard-offline"
              className="flex flex-col items-center gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-center"
            >
              <WifiOff className="h-7 w-7 text-rose-300" />
              <p className="text-sm font-semibold text-rose-100">{copy.leaderboardOffline}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                {copy.retryButton}
              </button>
            </div>
          ) : successData && !successData.configured ? (
            <div
              data-testid="leaderboard-not-configured"
              className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-center text-sm text-amber-100"
            >
              {copy.leaderboardNotConfigured}
            </div>
          ) : successData && successData.entries.length === 0 ? (
            <div
              data-testid="leaderboard-empty"
              className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-8 text-center"
            >
              <Sparkles className="h-6 w-6 text-cyan-300" />
              <p className="text-sm text-slate-300">{copy.leaderboardEmpty}</p>
            </div>
          ) : successData ? (
            <div className="space-y-2" data-testid="leaderboard-entries-list">
              {successData.entries.map((entry) => {
                const ship = getShipDef(entry.shipId);
                const pilot = getPilotDef(entry.pilotId);
                return (
                  <div
                    key={`${entry.rank}:${entry.displayName}`}
                    data-testid={`leaderboard-entry-${entry.rank}`}
                    data-is-me={entry.isMe ? 'true' : 'false'}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 transition sm:px-4 ${
                      entry.isMe
                        ? 'border-cyan-400/65 bg-gradient-to-r from-cyan-500/20 via-violet-500/15 to-fuchsia-500/15 shadow-[0_0_20px_rgba(34,211,238,0.22)]'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {renderRankBadge(entry.rank)}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-white">
                            {entry.displayName}
                          </span>
                          {entry.isMe ? (
                            <span className="rounded-full bg-cyan-400/25 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-cyan-200 uppercase">
                              {copy.youBadge}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-300/80">
                          <span className="inline-flex items-center gap-1">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ backgroundColor: ship.accentColor }}
                            />
                            <Rocket className="h-3 w-3 text-slate-400" />
                            <span>{ship.name}</span>
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ backgroundColor: pilot.accentColor }}
                            />
                            <span>{pilot.name}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="hidden items-center gap-3 text-[11px] text-slate-300 sm:flex">
                        <span
                          title={copy.bossesDefeatedLabel}
                          className="inline-flex items-center gap-1 text-rose-200"
                        >
                          <Skull className="h-3 w-3 text-rose-300" />
                          <span className="font-mono">{entry.bossesDefeated}</span>
                        </span>
                        <span
                          title={copy.perfectShotsLabel}
                          className="inline-flex items-center gap-1 text-amber-200"
                        >
                          <Crosshair className="h-3 w-3 text-amber-300" />
                          <span className="font-mono">{entry.perfectShots}</span>
                        </span>
                        <span className="font-mono text-fuchsia-200">x{entry.maxCombo}</span>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-base font-extrabold tabular-nums text-white">
                          {entry.score.toLocaleString()}
                        </p>
                        <p className="font-mono text-[10px] text-cyan-200/80">
                          {entry.distance.toLocaleString()} m
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
