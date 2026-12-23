'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  canStationBeReportedBroken,
  computeApprovalPercent,
  shouldShowBrokenWarning,
  type BrokenReportReason,
  type Station,
  type StationFeedbackSummary,
  type StationVote,
} from '@ez2listen/core';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate } from '../lib/i18n/locales';

export interface StationFeedbackBarProps {
  station: Station;
  summary?: StationFeedbackSummary;
  onVote?: (stationId: string, vote: StationVote, reason?: BrokenReportReason | null) => void;
  onReportBroken?: (station: Station, reason?: BrokenReportReason | null) => void;
  compact?: boolean;
}

export function StationFeedbackBar({
  station,
  summary,
  onVote,
  onReportBroken,
  compact = false,
}: StationFeedbackBarProps): React.ReactElement | null {
  const { dict } = useI18n();
  const [showReasons, setShowReasons] = useState(false);

  if (!onVote && !onReportBroken) return null;

  const likes = summary?.likes ?? 0;
  const dislikes = summary?.dislikes ?? 0;
  const brokenReports = summary?.brokenReports ?? 0;
  const userVote = summary?.userVote ?? null;
  const userReportedBroken = summary?.userReportedBroken ?? false;
  const approvalPct = computeApprovalPercent(likes, dislikes);
  const showWarning = shouldShowBrokenWarning(brokenReports);
  const canReport = Boolean(onReportBroken) && canStationBeReportedBroken(station);

  const reasons: Array<{ id: BrokenReportReason; label: string }> = [
    { id: 'no_audio', label: dict.feedback.reasonNoAudio },
    { id: 'buffering', label: dict.feedback.reasonBuffering },
    { id: 'has_ads', label: dict.feedback.reasonHasAds },
  ];

  return (
    <div
      className={`relative flex flex-wrap items-center gap-1.5 ${compact ? 'text-[11px]' : 'mt-1.5 text-[11px]'}`}
      onClick={(e) => e.stopPropagation()}
    >
      {onVote ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(station.id, 'like');
            }}
            aria-label={dict.feedback.likeAria}
            aria-pressed={userVote === 'like'}
            className={`inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-medium transition ${
              userVote === 'like'
                ? 'bg-[#3b6df6]/15 text-[#3b6df6] ring-1 ring-[#3b6df6]/35 dark:bg-sky-400/20 dark:text-sky-300'
                : 'bg-slate-900/5 text-slate-600 hover:bg-[#3b6df6]/10 hover:text-[#3b6df6] dark:bg-white/5 dark:text-slate-300 dark:hover:bg-sky-400/15 dark:hover:text-sky-300'
            }`}
          >
            <ThumbsUp className="h-3 w-3" />
            <span>{likes}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(station.id, 'dislike');
            }}
            aria-label={dict.feedback.dislikeAria}
            aria-pressed={userVote === 'dislike'}
            className={`inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-medium transition ${
              userVote === 'dislike'
                ? 'bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:bg-rose-400/15 dark:text-rose-300'
                : 'bg-slate-900/5 text-slate-600 hover:bg-rose-500/10 hover:text-rose-700 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-rose-400/15 dark:hover:text-rose-300'
            }`}
          >
            <ThumbsDown className="h-3 w-3" />
            <span>{dislikes}</span>
          </button>
        </>
      ) : null}

      {approvalPct !== null ? (
        <span
          className="inline-flex items-center rounded-lg bg-slate-900/5 px-1.5 py-0.5 font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300"
          title={`${approvalPct}% 👍`}
        >
          {approvalPct}% 👍
        </span>
      ) : null}

      {showWarning ? (
        <span
          className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
          title={formatTemplate(dict.feedback.warningReportsTemplate, { count: brokenReports })}
        >
          <AlertTriangle className="h-3 w-3" />
          <span>{brokenReports}</span>
        </span>
      ) : null}

      {canReport && onReportBroken ? (
        <>
          <div className="inline-flex items-center">
            <label
              className="inline-flex cursor-pointer items-center gap-1 rounded-l-lg bg-slate-900/5 px-1.5 py-0.5 text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-700 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-rose-400/15 dark:hover:text-rose-300"
              title={dict.feedback.brokenAria}
            >
              <input
                type="checkbox"
                checked={userReportedBroken}
                onChange={(e) => {
                  e.stopPropagation();
                  onReportBroken(station, null);
                }}
                aria-label={dict.feedback.brokenAria}
                className="h-3 w-3 accent-rose-600"
              />
              <span>{dict.feedback.brokenCheckboxLabel}</span>
            </label>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowReasons((v) => !v);
              }}
              aria-label={dict.feedback.brokenAria}
              aria-expanded={showReasons}
              className="inline-flex items-center rounded-r-lg border-l border-slate-900/10 bg-slate-900/5 px-1.5 py-0.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
            >
              <ChevronDown
                className={`h-3 w-3 transition-transform ${showReasons ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showReasons ? (
            <div
              role="group"
              aria-label={dict.feedback.brokenAria}
              data-testid="broken-reasons-panel"
              className="mt-1 flex basis-full flex-wrap items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-1.5 dark:border-rose-400/20 dark:bg-rose-950/35"
            >
              {reasons.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowReasons(false);
                    onReportBroken(station, r.id);
                  }}
                  className="whitespace-nowrap rounded-lg bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
                >
                  {r.label}
                </button>
              ))}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
