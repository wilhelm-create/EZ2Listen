'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  computePassportCompetitionProfile,
  computePassportSummary,
  getActiveShowcaseBadgeId,
  renderListeningPassportCard,
  type ListeningPassportStats,
  type PassportChallengeSnapshot,
  type Station,
} from '@ez2listen/core';
import {
  Award,
  Check,
  Clock,
  Compass,
  Download,
  Globe,
  Music2,
  Radio,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  WifiOff,
  X,
} from 'lucide-react';
import { countryCodeToFlag } from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL, formatTemplate } from '../lib/i18n/locales';
import { getShellUiCopy } from '../lib/i18n/shell-ui-copy';
import { PassportBadgeShield } from './PassportBadgeShield';
import {
  PassportDuelPanel,
  PassportLeaderboardPanel,
} from './PassportCompetitionPanels';
import { PassportExplorerPanel } from './PassportExplorerPanel';
import { WorldLocalRadioSection } from './WorldLocalRadioSection';

export type PassportModalTab = 'overview' | 'explore' | 'duel' | 'leaderboard';

export interface ListeningPassportModalProps {
  open: boolean;
  onClose: () => void;
  stats: ListeningPassportStats;
  onResetStats: () => void;
  nowDate?: Date;
  onPlayStation?: (station: Station) => void;
  initialTab?: PassportModalTab;
  incomingChallenge?: PassportChallengeSnapshot | null;
  incomingChallengeVerified?: boolean;
  onClearIncomingChallenge?: () => void;
  competitionOptIn?: boolean;
  competitionNickname?: string;
  competitionCountryCode?: string | null;
  onCompetitionStateChange?: (patch: {
    optedIn?: boolean;
    nickname?: string;
    countryCode?: string | null;
  }) => void;
}

export function ListeningPassportModal({
  open,
  onClose,
  stats,
  onResetStats,
  nowDate,
  onPlayStation,
  initialTab = 'overview',
  incomingChallenge = null,
  incomingChallengeVerified = false,
  onClearIncomingChallenge,
  competitionOptIn = false,
  competitionNickname = '',
  competitionCountryCode = null,
  onCompetitionStateChange,
}: ListeningPassportModalProps): React.ReactElement | null {
  const { dict } = useI18n();
  const c = dict.passportModal.competition;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<PassportModalTab>(initialTab);

  const competitionProfile = useMemo(
    () => computePassportCompetitionProfile(stats, nowDate ?? new Date()),
    [stats, nowDate],
  );
  const activeShieldId = useMemo(
    () => getActiveShowcaseBadgeId(competitionProfile),
    [competitionProfile],
  );
  const activeShieldMeta =
    activeShieldId === 'newcomer' ? c.newcomerBadge : c.badges[activeShieldId];
  const summary = useMemo(
    () => computePassportSummary(stats, nowDate ?? new Date()),
    [stats, nowDate],
  );

  useEffect(() => {
    if (open) {
      setActiveTab(incomingChallenge ? 'duel' : initialTab);
    }
  }, [open, initialTab, incomingChallenge]);

  const shareSummaryText = useMemo(
    () =>
      formatTemplate(dict.passportModal.shareSummaryTemplate, {
        hours: summary.totalHours,
        countries: summary.countriesVisitedCount,
        mb: summary.estimatedMbSaved,
      }),
    [
      dict.passportModal.shareSummaryTemplate,
      summary.totalHours,
      summary.countriesVisitedCount,
      summary.estimatedMbSaved,
    ],
  );

  useEffect(() => {
    if (!open) {
      setConfirmingReset(false);
      setShareCopied(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || activeTab !== 'overview') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const rendered = renderListeningPassportCard(
        canvas,
        summary,
        dict.passportModal.cardBrandTitle,
      );
      setDataUrl(rendered);
    } catch {
      setDataUrl('');
    }
  }, [open, activeTab, summary, dict.passportModal.cardBrandTitle]);

  if (!open) return null;

  const handleDownloadPng = (): void => {
    let resolvedUrl = dataUrl;
    if (!resolvedUrl && canvasRef.current && typeof canvasRef.current.toDataURL === 'function') {
      try {
        resolvedUrl = canvasRef.current.toDataURL('image/png');
      } catch {
        resolvedUrl = '';
      }
    }
    const href = resolvedUrl || 'data:image/png;base64,';
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = 'ez2listen-listening-passport.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleShare = async (): Promise<void> => {
    const canvas = canvasRef.current;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        if (canvas && typeof canvas.toBlob === 'function' && typeof File !== 'undefined') {
          const blob = await new Promise<Blob | null>((resolve) => {
            try {
              canvas.toBlob((result) => resolve(result), 'image/png');
            } catch {
              resolve(null);
            }
          });
          if (blob) {
            const file = new File([blob], 'ez2listen-listening-passport.png', {
              type: 'image/png',
            });
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: dict.passportModal.title,
                text: shareSummaryText,
              });
              return;
            }
          }
        }

        await navigator.share({
          title: dict.passportModal.title,
          text: shareSummaryText,
          url: SITE_BASE_URL,
        });
        return;
      } catch {
        // User dismissed native share sheet or browser rejected file share; fall back neatly if clipboard available.
        return;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareSummaryText);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2000);
      } catch {
        // Ignore clipboard permission errors in restricted contexts
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 p-0 backdrop-blur-sm dark:bg-slate-950/65 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.passportModal.dialogAria}
      data-testid="listening-passport-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        data-testid="listening-passport-sheet"
        className="apple-glass max-h-[92vh] w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:rounded-3xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b6df6] via-violet-500 to-pink-500 text-white shadow-sm">
                <Compass className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {dict.passportModal.title}
              </h2>
              <span className="apple-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#2563eb] dark:text-sky-300">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span>{dict.passportModal.privacyBadge}</span>
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              {dict.passportModal.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.passportModal.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition motion-reduce:transition-none hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="mt-3 flex flex-wrap gap-1.5 border-b border-slate-900/10 pb-3 dark:border-white/10"
        >
          {(
            [
              { id: 'overview', label: c.tabOverview, icon: <Compass className="h-3.5 w-3.5" /> },
              { id: 'explore', label: c.tabExplore, icon: <Globe className="h-3.5 w-3.5" /> },
              { id: 'duel', label: c.tabDuel, icon: <Swords className="h-3.5 w-3.5" />, badge: Boolean(incomingChallenge) },
              { id: 'leaderboard', label: c.tabLeaderboard, icon: <Trophy className="h-3.5 w-3.5" /> },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`passport-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition motion-reduce:transition-none ${
                  isActive
                    ? 'bg-[#3b6df6] text-white shadow-sm'
                    : 'apple-glass-pill text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {'badge' in tab && tab.badge && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'explore' && (
          <PassportExplorerPanel stats={stats} onPlayStation={onPlayStation} />
        )}

        {activeTab === 'duel' && (
          <PassportDuelPanel
            stats={stats}
            defaultNickname={competitionNickname}
            incomingChallenge={incomingChallenge}
            incomingChallengeVerified={incomingChallengeVerified}
            onClearIncomingChallenge={onClearIncomingChallenge}
            nowDate={nowDate}
          />
        )}

        {activeTab === 'leaderboard' && (
          <PassportLeaderboardPanel
            optedIn={competitionOptIn}
            savedNickname={competitionNickname}
            savedCountryCode={competitionCountryCode}
            onCompetitionStateChange={onCompetitionStateChange}
          />
        )}

        {activeTab === 'overview' && (
          <>
            {/* Level & XP Progress */}
            <div
              data-testid="passport-level-banner"
              className="apple-glass-card mt-4 rounded-2xl p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <PassportBadgeShield badgeId={activeShieldId} size="lg" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {activeShieldMeta.title} ·{' '}
                      {formatTemplate(c.levelLabel, { level: competitionProfile.level.level })} (
                      {c.levels[competitionProfile.level.id]})
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {competitionProfile.level.nextLevelXp !== null
                        ? formatTemplate(c.xpProgressTemplate, {
                            xp: competitionProfile.level.xp,
                            next: competitionProfile.level.nextLevelXp,
                          })
                        : formatTemplate(c.maxLevelLabel, { xp: competitionProfile.level.xp })}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('duel')}
                  className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#2563eb] transition motion-reduce:transition-none hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800"
                >
                  <Swords className="h-3 w-3" />
                  <span>{c.challengeFriendBtn}</span>
                </button>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#3b6df6] via-violet-500 to-pink-500 transition-all duration-300 motion-reduce:transition-none"
                  style={{ width: `${competitionProfile.level.progressPct}%` }}
                />
              </div>
            </div>

        {/* 4 Stat Tiles */}
        <div className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          {/* Tile 1: Ad-Free Hours */}
          <div
            data-testid="passport-tile-hours"
            className="apple-glass-card flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <span className="truncate">{dict.passportModal.adFreeHoursLabel}</span>
            </div>
            <p
              data-testid="passport-value-hours"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              {summary.totalHours}h
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {formatTemplate(dict.passportModal.minutesAndTracksHint, {
                minutes: summary.totalListeningMinutes,
                tracks: summary.adFreeTracksHeard,
              })}
            </p>
          </div>

          {/* Tile 2: Countries Visited */}
          <div
            data-testid="passport-tile-countries"
            className="apple-glass-card flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Globe className="h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-400" />
              <span className="truncate">{dict.passportModal.countriesVisitedLabel}</span>
            </div>
            <p
              data-testid="passport-value-countries"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              {summary.countriesVisitedCount}
            </p>
            {summary.topCountries.length > 0 ? (
              <div
                data-testid="passport-country-pills"
                className="mt-1.5 flex flex-wrap gap-1"
              >
                {summary.topCountries.slice(0, 5).map((country) => (
                  <span
                    key={country.countryCode}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <span aria-hidden="true">{countryCodeToFlag(country.countryCode)}</span>
                    <span>{country.countryCode}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {dict.passportModal.noCountriesYet}
              </p>
            )}
          </div>

          {/* Tile 3: Data Saved (MB via 0-MB audio) */}
          <div
            data-testid="passport-tile-data-saved"
            className="apple-glass-card flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <WifiOff className="h-3.5 w-3.5 shrink-0 text-violet-500 dark:text-violet-400" />
              <span className="truncate">{dict.passportModal.dataSavedLabel}</span>
            </div>
            <p
              data-testid="passport-value-data-saved"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              {summary.estimatedMbSaved} MB
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {formatTemplate(dict.passportModal.zeroMbMinutesHint, {
                minutes: summary.zeroMbMinutes,
              })}
            </p>
          </div>

          {/* Tile 4: Current Streak */}
          <div
            data-testid="passport-tile-streak"
            className="apple-glass-card flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-pink-500 dark:text-pink-400" />
              <span className="truncate">{dict.passportModal.currentStreakLabel}</span>
            </div>
            <p
              data-testid="passport-value-streak"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              {formatTemplate(dict.passportModal.streakDaysValue, {
                days: summary.currentStreakDays,
              })}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {formatTemplate(dict.passportModal.activeDaysHint, {
                days: summary.activeDaysCount,
              })}
            </p>
          </div>
        </div>

            {/* Achievements / Badges Grid */}
            <div className="apple-glass-card mt-4 rounded-2xl p-4" data-testid="passport-badges-grid">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                <Award className="h-3.5 w-3.5 text-amber-500" />
                <h3>{c.badgesHeading}</h3>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {competitionProfile.badges.map((badge) => {
                  const meta = c.badges[badge.id];
                  const progressPct = Math.min(
                    100,
                    Math.max(0, Math.round((badge.progress / Math.max(1, badge.target)) * 100)),
                  );
                  return (
                    <div
                      key={badge.id}
                      data-testid={`passport-badge-${badge.id}`}
                      className={`flex flex-col items-center rounded-2xl border p-3 text-center transition motion-reduce:transition-none ${
                        badge.unlocked
                          ? 'border-amber-400/45 bg-gradient-to-b from-amber-500/12 to-transparent shadow-sm dark:bg-amber-400/10'
                          : 'border-slate-900/8 bg-slate-900/5 opacity-80 dark:border-white/10 dark:bg-white/5'
                      }`}
                    >
                      <PassportBadgeShield
                        badgeId={badge.id}
                        size="md"
                        locked={!badge.unlocked}
                      />
                      <span className="mt-2 line-clamp-1 text-[11px] font-bold text-slate-900 dark:text-white">
                        {meta.title}
                      </span>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                        {meta.hint}
                      </p>
                      <span
                        className={`mt-2 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                          badge.unlocked
                            ? 'bg-[#3b6df6]/15 text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {badge.unlocked ? c.badgeUnlocked : `${badge.progress}/${badge.target}`}
                      </span>
                      {!badge.unlocked && (
                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#3b6df6]/70 dark:bg-sky-400/70"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

        {/* Top Stations + Live 1080x1080 Canvas Passport Card */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Top Stations List */}
          <div className="apple-glass-card flex min-w-0 flex-col rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              <Radio className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <h3>{dict.passportModal.topStationsHeading}</h3>
            </div>

            {summary.topStations.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {dict.passportModal.topStationsEmpty}
              </p>
            ) : (
              <ol
                data-testid="passport-top-stations"
                className="mt-3 space-y-2"
              >
                {summary.topStations.map((station, index) => (
                  <li
                    key={station.stationId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/8 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/55"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 font-mono text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                        {index + 1}
                      </span>
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        {station.name}
                      </span>
                      {station.countryCode ? (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          <span aria-hidden="true">{countryCodeToFlag(station.countryCode)}</span>
                          <span>{station.countryCode}</span>
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[#3b6df6] dark:text-sky-300">
                      {formatTemplate(dict.passportModal.stationMinutesValue, {
                        minutes: station.minutes,
                      })}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Live 1080x1080 Share Card Preview + Download & Share */}
          <div className="apple-glass-card flex min-w-0 flex-col items-center rounded-2xl p-4">
            <h3 className="self-start text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {dict.passportModal.cardPreviewHeading}
            </h3>

            <canvas
              ref={canvasRef}
              width={1080}
              height={1080}
              data-testid="passport-share-canvas"
              className="mt-3 aspect-square w-full max-w-[260px] rounded-2xl border border-slate-900/10 bg-[#0b1020] shadow-lg dark:border-white/10"
            />

            <div className="mt-3.5 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition motion-reduce:transition-none hover:bg-[#2b5ce6]"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{dict.passportModal.downloadPng}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleShare();
                }}
                className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-800 transition motion-reduce:transition-none hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                {shareCopied ? (
                  <Check className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                ) : (
                  <Share2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                )}
                <span>
                  {shareCopied ? dict.passportModal.sharedCopied : dict.passportModal.shareCard}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Inline Reset Local Stats Confirmation */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 pt-3.5 dark:border-white/10">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-500 transition motion-reduce:transition-none hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{dict.passportModal.resetStats}</span>
            </button>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2">
              <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                {dict.passportModal.resetConfirmPrompt}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetStats();
                    setConfirmingReset(false);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition motion-reduce:transition-none hover:bg-rose-700"
                >
                  {dict.passportModal.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition motion-reduce:transition-none hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {dict.passportModal.cancelReset}
                </button>
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
}

export type PassportSectionTab = 'folklore' | 'overview' | 'duel' | 'leaderboard';

export interface ListeningPassportSectionProps {
  stats: ListeningPassportStats;
  onResetStats: () => void;
  nowDate?: Date;
  onPlayStation: (station: Station) => void;
  initialSectionTab?: PassportSectionTab;
  incomingChallenge?: PassportChallengeSnapshot | null;
  incomingChallengeVerified?: boolean;
  onClearIncomingChallenge?: () => void;
  competitionOptIn?: boolean;
  competitionNickname?: string;
  competitionCountryCode?: string | null;
  onCompetitionStateChange?: (patch: {
    optedIn?: boolean;
    nickname?: string;
    countryCode?: string | null;
  }) => void;
  activeCountryCode: string;
  detectedCountryCode?: string | null;
  isManualCountry?: boolean;
  localCountryStations?: readonly Station[];
  activeStationId: string | null;
  isPlaying: boolean;
  isOffline?: boolean;
  onSelectCountry: (countryCode: string | null) => void;
  onOpenWorldMap?: () => void;
  onOpenStudio?: () => void;
}

export function ListeningPassportSection({
  stats,
  onResetStats,
  nowDate,
  onPlayStation,
  initialSectionTab = 'folklore',
  incomingChallenge = null,
  incomingChallengeVerified = false,
  onClearIncomingChallenge,
  competitionOptIn = false,
  competitionNickname = '',
  competitionCountryCode = null,
  onCompetitionStateChange,
  activeCountryCode,
  detectedCountryCode = null,
  isManualCountry = false,
  localCountryStations,
  activeStationId,
  isPlaying,
  isOffline = false,
  onSelectCountry,
  onOpenWorldMap,
  onOpenStudio,
}: ListeningPassportSectionProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const shellCopy = getShellUiCopy(locale);
  const c = dict.passportModal.competition;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [sectionTab, setSectionTab] = useState<PassportSectionTab>(() =>
    incomingChallenge ? 'duel' : initialSectionTab,
  );

  useEffect(() => {
    if (incomingChallenge) {
      setSectionTab('duel');
    }
  }, [incomingChallenge]);

  const competitionProfile = useMemo(
    () => computePassportCompetitionProfile(stats, nowDate ?? new Date()),
    [stats, nowDate],
  );
  const activeShieldId = useMemo(
    () => getActiveShowcaseBadgeId(competitionProfile),
    [competitionProfile],
  );
  const activeShieldMeta =
    activeShieldId === 'newcomer' ? c.newcomerBadge : c.badges[activeShieldId];
  const summary = useMemo(
    () => computePassportSummary(stats, nowDate ?? new Date()),
    [stats, nowDate],
  );

  const shareSummaryText = useMemo(
    () =>
      formatTemplate(dict.passportModal.shareSummaryTemplate, {
        hours: summary.totalHours,
        countries: summary.countriesVisitedCount,
        mb: summary.estimatedMbSaved,
      }),
    [
      dict.passportModal.shareSummaryTemplate,
      summary.totalHours,
      summary.countriesVisitedCount,
      summary.estimatedMbSaved,
    ],
  );

  useEffect(() => {
    if (sectionTab !== 'overview') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const rendered = renderListeningPassportCard(
        canvas,
        summary,
        dict.passportModal.cardBrandTitle,
      );
      setDataUrl(rendered);
    } catch {
      setDataUrl('');
    }
  }, [sectionTab, summary, dict.passportModal.cardBrandTitle]);

  const handleDownloadPng = (): void => {
    let resolvedUrl = dataUrl;
    if (!resolvedUrl && canvasRef.current && typeof canvasRef.current.toDataURL === 'function') {
      try {
        resolvedUrl = canvasRef.current.toDataURL('image/png');
      } catch {
        resolvedUrl = '';
      }
    }
    const href = resolvedUrl || 'data:image/png;base64,';
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = 'ez2listen-listening-passport.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleShare = async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        if (canvas && typeof canvas.toBlob === 'function' && typeof File !== 'undefined') {
          const blob = await new Promise<Blob | null>((resolve) => {
            try {
              canvas.toBlob((result) => resolve(result), 'image/png');
            } catch {
              resolve(null);
            }
          });
          if (blob) {
            const file = new File([blob], 'ez2listen-listening-passport.png', {
              type: 'image/png',
            });
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: dict.passportModal.title,
                text: shareSummaryText,
              });
              return;
            }
          }
        }
        await navigator.share({
          title: dict.passportModal.title,
          text: shareSummaryText,
          url: SITE_BASE_URL,
        });
        return;
      } catch {
        return;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareSummaryText);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  };

  return (
    <section
      data-testid="virtual-passport-section"
      aria-label={shellCopy.sectionPassportLabel}
      className="space-y-5"
    >
      {/* Holographic Virtual Passport Hero Banner */}
      <div className="space-y-4 rounded-3xl bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#701a75] p-5 text-white shadow-xl sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <PassportBadgeShield badgeId={activeShieldId} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                  {formatTemplate(c.levelLabel, { level: competitionProfile.level.level })}
                </span>
                <span className="text-xs font-semibold text-sky-200">{activeShieldMeta.title}</span>
              </div>
              <h1 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
                {shellCopy.sectionPassportLabel}
              </h1>
              <p className="mt-0.5 text-xs text-indigo-100/90">
                {competitionProfile.level.nextLevelXp !== null
                  ? formatTemplate(c.xpProgressTemplate, {
                      xp: competitionProfile.level.xp,
                      next: competitionProfile.level.nextLevelXp,
                    })
                  : formatTemplate(c.maxLevelLabel, { xp: competitionProfile.level.xp })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenWorldMap ? (
              <button
                type="button"
                data-testid="passport-hero-worldmap-btn"
                onClick={onOpenWorldMap}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{shellCopy.passportOpenWorldMapCta}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSectionTab('duel')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:brightness-95"
            >
              <Swords className="h-3.5 w-3.5" />
              <span>{c.challengeFriendBtn}</span>
            </button>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-violet-300 to-pink-400 transition-all duration-300"
            style={{ width: `${competitionProfile.level.progressPct}%` }}
          />
        </div>

        {/* 4 Key Passport Metrics */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5">
            <p className="text-lg font-bold tracking-tight">{summary.totalHours}h</p>
            <p className="text-xs text-indigo-100/85">{dict.passportModal.adFreeHoursLabel}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5">
            <p className="text-lg font-bold tracking-tight">{summary.countriesVisitedCount}</p>
            <p className="text-xs text-indigo-100/85">{dict.passportModal.countriesVisitedLabel}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5">
            <p className="text-lg font-bold tracking-tight">{summary.estimatedMbSaved} MB</p>
            <p className="text-xs text-indigo-100/85">{dict.passportModal.dataSavedLabel}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5">
            <p className="text-lg font-bold tracking-tight">
              {formatTemplate(dict.passportModal.streakDaysValue, {
                days: summary.currentStreakDays,
              })}
            </p>
            <p className="text-xs text-indigo-100/85">{dict.passportModal.currentStreakLabel}</p>
          </div>
        </div>
      </div>

      {/* Internal 4-Tab Switcher (Folclor & Local first) */}
      <div
        role="tablist"
        aria-label={shellCopy.sectionPassportLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        {(
          [
            {
              id: 'folklore' as const,
              label: shellCopy.passportTabFolklore,
              icon: <Music2 className="h-3.5 w-3.5" />,
            },
            {
              id: 'overview' as const,
              label: shellCopy.passportTabOverview,
              icon: <Compass className="h-3.5 w-3.5" />,
            },
            {
              id: 'duel' as const,
              label: c.tabDuel,
              icon: <Swords className="h-3.5 w-3.5" />,
              badge: Boolean(incomingChallenge),
            },
            {
              id: 'leaderboard' as const,
              label: c.tabLeaderboard,
              icon: <Trophy className="h-3.5 w-3.5" />,
            },
          ] as const
        ).map((tab) => {
          const isActive = sectionTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`passport-section-tab-${tab.id}`}
              onClick={() => setSectionTab(tab.id)}
              className={`relative inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {'badge' in tab && tab.badge ? (
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-400" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {sectionTab === 'folklore' ? (
        <WorldLocalRadioSection
          embeddedInPassport
          initialCountryCode={activeCountryCode}
          detectedCountryCode={detectedCountryCode}
          isManualCountry={isManualCountry}
          localCountryStations={localCountryStations}
          countryMinutes={stats.countryMinutes}
          activeStationId={activeStationId}
          isPlaying={isPlaying}
          isOffline={isOffline}
          onPlayStation={onPlayStation}
          onSelectCountry={(code) => onSelectCountry(code)}
          onSelectCountryOverride={onSelectCountry}
          onOpenStudio={onOpenStudio}
        />
      ) : null}

      {sectionTab === 'duel' ? (
        <div className="apple-glass rounded-3xl p-4 sm:p-6">
          <PassportDuelPanel
            stats={stats}
            defaultNickname={competitionNickname}
            incomingChallenge={incomingChallenge}
            incomingChallengeVerified={incomingChallengeVerified}
            onClearIncomingChallenge={onClearIncomingChallenge}
            nowDate={nowDate}
          />
        </div>
      ) : null}

      {sectionTab === 'leaderboard' ? (
        <div className="apple-glass rounded-3xl p-4 sm:p-6">
          <PassportLeaderboardPanel
            optedIn={competitionOptIn}
            savedNickname={competitionNickname}
            savedCountryCode={competitionCountryCode}
            onCompetitionStateChange={onCompetitionStateChange}
          />
        </div>
      ) : null}

      {sectionTab === 'overview' ? (
        <div className="space-y-4">
          {/* Badges Grid */}
          <div className="apple-glass-card rounded-3xl p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              <Award className="h-4 w-4 text-amber-500" />
              <h2>{c.badgesHeading}</h2>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {competitionProfile.badges.map((badge) => {
                const meta = c.badges[badge.id];
                const progressPct = Math.min(
                  100,
                  Math.max(0, Math.round((badge.progress / Math.max(1, badge.target)) * 100)),
                );
                return (
                  <div
                    key={badge.id}
                    className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                      badge.unlocked
                        ? 'border-amber-400/45 bg-gradient-to-b from-amber-500/12 to-transparent shadow-sm dark:bg-amber-400/10'
                        : 'border-slate-900/8 bg-slate-900/5 opacity-80 dark:border-white/10 dark:bg-white/5'
                    }`}
                  >
                    <PassportBadgeShield badgeId={badge.id} size="md" locked={!badge.unlocked} />
                    <span className="mt-2 line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                      {meta.title}
                    </span>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-tight text-slate-500 dark:text-slate-400">
                      {meta.hint}
                    </p>
                    <span
                      className={`mt-2 rounded-full px-2 py-0.5 text-xs font-semibold ${
                        badge.unlocked
                          ? 'bg-[#3b6df6]/15 text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                          : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {badge.unlocked ? c.badgeUnlocked : `${badge.progress}/${badge.target}`}
                    </span>
                    {!badge.unlocked ? (
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#3b6df6]/70 dark:bg-sky-400/70"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Stations + 1080x1080 Share Card */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="apple-glass-card flex min-w-0 flex-col rounded-3xl p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                <Radio className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <h2>{dict.passportModal.topStationsHeading}</h2>
              </div>
              {summary.topStations.length === 0 ? (
                <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {dict.passportModal.topStationsEmpty}
                </p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {summary.topStations.map((station, index) => (
                    <li
                      key={station.stationId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/8 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/55"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 font-mono text-xs font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                          {index + 1}
                        </span>
                        <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                          {station.name}
                        </span>
                        {station.countryCode ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-900/5 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                            <span aria-hidden="true">{countryCodeToFlag(station.countryCode)}</span>
                            <span>{station.countryCode}</span>
                          </span>
                        ) : null}
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-[#3b6df6] dark:text-sky-300">
                        {formatTemplate(dict.passportModal.stationMinutesValue, {
                          minutes: station.minutes,
                        })}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="apple-glass-card flex min-w-0 flex-col items-center rounded-3xl p-4 sm:p-5">
              <h2 className="self-start text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {dict.passportModal.cardPreviewHeading}
              </h2>
              <canvas
                ref={canvasRef}
                width={1080}
                height={1080}
                className="mt-3 aspect-square w-full max-w-[260px] rounded-2xl border border-slate-900/10 bg-[#0b1020] shadow-lg dark:border-white/10"
              />
              <div className="mt-3.5 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>{dict.passportModal.downloadPng}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleShare();
                  }}
                  className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
                >
                  {shareCopied ? (
                    <Check className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  ) : (
                    <Share2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  )}
                  <span>
                    {shareCopied ? dict.passportModal.sharedCopied : dict.passportModal.shareCard}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Inline Reset Confirmation */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>{dict.passportModal.resetStats}</span>
              </button>
            ) : (
              <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2">
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  {dict.passportModal.resetConfirmPrompt}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetStats();
                      setConfirmingReset(false);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                  >
                    {dict.passportModal.confirmReset}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {dict.passportModal.cancelReset}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
