'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  comparePassportChallenge,
  createPassportChallengeSnapshot,
  encodePassportChallenge,
  sanitizeChallengerName,
  type ListeningPassportStats,
  type PassportChallengeSnapshot,
} from '@ez2listen/core';
import {
  Award,
  Check,
  Copy,
  Flame,
  Globe,
  LogOut,
  Share2,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import { COUNTRY_OPTIONS, countryCodeToFlag } from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL, formatTemplate } from '../lib/i18n/locales';
import type { LeaderboardBoard, LeaderboardEntry } from '../lib/leaderboard-store';

export interface PassportDuelPanelProps {
  stats: ListeningPassportStats;
  defaultNickname?: string;
  incomingChallenge?: PassportChallengeSnapshot | null;
  incomingChallengeVerified?: boolean;
  onClearIncomingChallenge?: () => void;
  nowDate?: Date;
}

export function PassportDuelPanel({
  stats,
  defaultNickname = '',
  incomingChallenge,
  incomingChallengeVerified = false,
  onClearIncomingChallenge,
  nowDate,
}: PassportDuelPanelProps): React.ReactElement {
  const { dict } = useI18n();
  const c = dict.passportModal.competition;
  const [nickname, setNickname] = useState<string>(defaultNickname || '');
  const [copied, setCopied] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);

  const duelComparison = useMemo(() => {
    if (!incomingChallenge) return null;
    return comparePassportChallenge(stats, incomingChallenge, nowDate ?? new Date());
  }, [stats, incomingChallenge, nowDate]);

  const buildChallengeUrl = useCallback(async (): Promise<string> => {
    const cleanName = sanitizeChallengerName(nickname || defaultNickname || 'Listener');
    const snapshot = createPassportChallengeSnapshot(cleanName, stats, nowDate ?? new Date());
    const fallbackToken = encodePassportChallenge(snapshot);
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : SITE_BASE_URL;

    try {
      const res = await fetch('/api/passport/challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshot }),
      });
      if (res.ok) {
        const data = (await res.json()) as { token?: string };
        if (data.token) {
          return `${origin}/?passport_challenge=${encodeURIComponent(data.token)}`;
        }
      }
    } catch {
      // Offline / static fallback uses unsigned encoded token
    }

    return `${origin}/?passport_challenge=${encodeURIComponent(fallbackToken)}`;
  }, [nickname, defaultNickname, stats, nowDate]);

  const handleCopyChallenge = async (): Promise<void> => {
    setCreating(true);
    try {
      const url = await buildChallengeUrl();
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleShareChallenge = async (): Promise<void> => {
    setCreating(true);
    try {
      const url = await buildChallengeUrl();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: c.duelHeading,
          text: c.duelSubtitle,
          url,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // Ignore share cancellation
    } finally {
      setCreating(false);
    }
  };

  function metricLabel(key: 'minutes' | 'countries' | 'streak' | 'xp'): string {
    if (key === 'minutes') return c.metricMinutes;
    if (key === 'countries') return c.metricCountries;
    if (key === 'streak') return c.metricStreak;
    return c.metricXp;
  }

  return (
    <div className="mt-4 space-y-4" data-testid="passport-duel-panel">
      {/* Incoming Head-to-Head Duel */}
      {incomingChallenge && duelComparison && (
        <div
          data-testid="passport-incoming-duel"
          className="apple-glass-card rounded-2xl border border-[#3b6df6]/30 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {c.incomingChallengeTitle}: {c.youLabel} vs. {incomingChallenge.name}
              </h3>
            </div>
            {incomingChallengeVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                <span>{c.verifiedBadge}</span>
              </span>
            )}
          </div>

          <p
            data-testid="duel-verdict"
            className={`mt-2 text-xs font-semibold ${
              duelComparison.verdict === 'win'
                ? 'text-emerald-600 dark:text-emerald-400'
                : duelComparison.verdict === 'loss'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-sky-600 dark:text-sky-400'
            }`}
          >
            {duelComparison.verdict === 'win'
              ? c.verdictWin
              : duelComparison.verdict === 'loss'
                ? c.verdictLoss
                : c.verdictTie}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            {duelComparison.metrics.map((m) => (
              <div
                key={m.key}
                className="min-w-0 rounded-xl bg-slate-900/5 p-2.5 dark:bg-white/5"
              >
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {metricLabel(m.key)}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold">
                  <span
                    className={
                      m.winner === 'local'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-white'
                    }
                  >
                    {c.youLabel}: {m.localValue}
                  </span>
                  <span
                    className={
                      m.winner === 'challenger'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }
                  >
                    {incomingChallenge.name}: {m.challengerValue}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopyChallenge()}
              disabled={creating}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#3b6df6] px-3 py-1.5 text-xs font-semibold text-white transition motion-reduce:transition-none hover:bg-blue-600 disabled:opacity-60"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? c.challengeCopied : c.sendScoreBack}</span>
            </button>
            {onClearIncomingChallenge && (
              <button
                type="button"
                onClick={onClearIncomingChallenge}
                className="apple-glass-pill inline-flex min-h-[44px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 transition motion-reduce:transition-none hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {c.dismissDuel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Create Challenge Card */}
      <div className="apple-glass-card rounded-2xl p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
          <Swords className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
          <span>{c.duelHeading}</span>
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{c.duelSubtitle}</p>

        <div className="mt-3">
          <label
            htmlFor="passport-duel-nickname"
            className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
          >
            {c.nicknameLabel}
          </label>
          <input
            id="passport-duel-nickname"
            type="text"
            maxLength={24}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={c.nicknamePlaceholder}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900/60 dark:text-white"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="copy-challenge-link-btn"
            onClick={() => void handleCopyChallenge()}
            disabled={creating}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3b6df6] to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition motion-reduce:transition-none hover:brightness-105 disabled:opacity-60"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? c.challengeCopied : c.copyChallengeLink}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShareChallenge()}
            disabled={creating}
            className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition motion-reduce:transition-none hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{c.shareChallengeBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export interface PassportLeaderboardPanelProps {
  optedIn: boolean;
  savedNickname: string;
  savedCountryCode: string | null;
  onCompetitionStateChange?: (patch: {
    optedIn?: boolean;
    nickname?: string;
    countryCode?: string | null;
  }) => void;
}

interface LeaderboardApiResponse {
  board: LeaderboardBoard;
  periodKey: string;
  totalParticipants: number;
  entries: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
  persistence: 'redis' | 'memory';
  configured: boolean;
}

export function PassportLeaderboardPanel({
  optedIn,
  savedNickname,
  savedCountryCode,
  onCompetitionStateChange,
}: PassportLeaderboardPanelProps): React.ReactElement {
  const { dict } = useI18n();
  const c = dict.passportModal.competition;
  const [board, setBoard] = useState<LeaderboardBoard>('weekly');
  const [nickname, setNickname] = useState<string>(savedNickname);
  const [countryCode, setCountryCode] = useState<string>(savedCountryCode ?? '');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmingLeave, setConfirmingLeave] = useState<boolean>(false);
  const [data, setData] = useState<LeaderboardApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadBoard = useCallback(async (targetBoard: LeaderboardBoard): Promise<void> => {
    setLoading(true);
    try {
      const res = await fetch(`/api/passport/leaderboard?board=${targetBoard}&limit=25`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as LeaderboardApiResponse;
        setData(json);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBoard(board);
  }, [board, optedIn, loadBoard]);

  const handleJoin = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2 || trimmed.length > 24) {
      setErrorMsg(c.nicknameError);
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/passport/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: trimmed,
          countryCode: countryCode || null,
        }),
      });
      if (!res.ok) {
        setErrorMsg(c.nicknameError);
        return;
      }
      onCompetitionStateChange?.({
        optedIn: true,
        nickname: trimmed,
        countryCode: countryCode || null,
      });
      await loadBoard(board);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = async (): Promise<void> => {
    setSubmitting(true);
    try {
      await fetch('/api/passport/profile', { method: 'DELETE' });
      onCompetitionStateChange?.({ optedIn: false });
      setConfirmingLeave(false);
      await loadBoard(board);
    } finally {
      setSubmitting(false);
    }
  };

  const boardTabs: Array<{ id: LeaderboardBoard; label: string; icon: React.ReactNode }> = [
    { id: 'weekly', label: c.boardWeekly, icon: <Trophy className="h-3.5 w-3.5" /> },
    { id: 'explorers', label: c.boardExplorers, icon: <Globe className="h-3.5 w-3.5" /> },
    { id: 'streaks', label: c.boardStreaks, icon: <Flame className="h-3.5 w-3.5" /> },
    { id: 'xp', label: c.boardXp, icon: <Award className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="mt-4 space-y-4" data-testid="passport-leaderboard-panel">
      {/* Opt-In Form when not enrolled */}
      {!optedIn && (
        <form
          onSubmit={(e) => void handleJoin(e)}
          data-testid="leaderboard-optin-form"
          className="apple-glass-card rounded-2xl p-4"
        >
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>{c.leaderboardOptInTitle}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{c.leaderboardOptInBody}</p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="leaderboard-nickname"
                className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                {c.nicknameLabel}
              </label>
              <input
                id="leaderboard-nickname"
                data-testid="leaderboard-nickname-input"
                type="text"
                maxLength={24}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={c.nicknamePlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900/60 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="leaderboard-country"
                className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                {c.countryOptionalLabel}
              </label>
              <select
                id="leaderboard-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900/60 dark:text-white"
              >
                <option value="">—</option>
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {countryCodeToFlag(opt.code)} {opt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{errorMsg}</p>
          )}

          <button
            type="submit"
            data-testid="join-competition-btn"
            disabled={submitting}
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3b6df6] to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition motion-reduce:transition-none hover:brightness-105 disabled:opacity-60"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>{submitting ? c.joiningLabel : c.joinCompetitionBtn}</span>
          </button>
        </form>
      )}

      {/* Board Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {boardTabs.map((tab) => {
            const active = board === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`leaderboard-board-${tab.id}`}
                onClick={() => setBoard(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition motion-reduce:transition-none ${
                  active
                    ? 'bg-[#3b6df6] text-white shadow-sm'
                    : 'apple-glass-pill text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {data && (
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Users className="h-3.5 w-3.5" />
            <span>{formatTemplate(c.participantsTemplate, { count: data.totalParticipants })}</span>
          </span>
        )}
      </div>

      {/* Current User Rank Banner */}
      {optedIn && data?.currentUser && (
        <div className="rounded-2xl bg-[#3b6df6]/10 px-3.5 py-2.5 text-xs font-semibold text-[#2563eb] dark:bg-sky-500/15 dark:text-sky-300">
          {formatTemplate(c.yourRankTemplate, {
            rank: data.currentUser.rank,
            score: data.currentUser.score,
          })}
        </div>
      )}

      {/* Leaderboard Entries */}
      <div className="apple-glass-card rounded-2xl p-3 sm:p-4">
        {loading && !data ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">…</p>
        ) : data && data.entries.length > 0 ? (
          <ul className="space-y-2">
            {data.entries.map((entry) => (
              <li
                key={entry.listenerId}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${
                  entry.isCurrentUser
                    ? 'bg-[#3b6df6]/12 font-semibold ring-1 ring-[#3b6df6]/40 dark:bg-sky-500/15'
                    : 'bg-slate-900/5 dark:bg-white/5'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-6 shrink-0 text-center font-bold text-slate-700 dark:text-slate-200">
                    {entry.rank === 1
                      ? '🥇'
                      : entry.rank === 2
                        ? '🥈'
                        : entry.rank === 3
                          ? '🥉'
                          : `#${entry.rank}`}
                  </span>
                  {entry.countryCode && (
                    <span className="shrink-0">{countryCodeToFlag(entry.countryCode)}</span>
                  )}
                  <span className="truncate text-slate-900 dark:text-white">{entry.nickname}</span>
                  <span className="shrink-0 rounded-full bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                    {formatTemplate(c.levelLabel, { level: entry.level })}
                  </span>
                </div>
                <span className="shrink-0 font-bold text-slate-900 dark:text-white">
                  {entry.score}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">{c.emptyLeaderboard}</p>
        )}

        {data && data.persistence === 'memory' && (
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            {c.memoryPersistenceNote}
          </p>
        )}
      </div>

      {/* Leave Leaderboard */}
      {optedIn && (
        <div className="flex items-center justify-end gap-2">
          {!confirmingLeave ? (
            <button
              type="button"
              onClick={() => setConfirmingLeave(true)}
              className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-slate-500 transition motion-reduce:transition-none hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{c.leaveLeaderboardBtn}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleLeave()}
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition motion-reduce:transition-none hover:bg-rose-700"
              >
                {c.confirmLeaveBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingLeave(false)}
                className="apple-glass-pill inline-flex min-h-[44px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 transition motion-reduce:transition-none dark:text-slate-200"
              >
                {c.cancelLeaveBtn}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
