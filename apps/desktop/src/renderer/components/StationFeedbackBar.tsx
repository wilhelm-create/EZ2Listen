import { useState } from 'react';
import { AlertTriangle, ChevronDown, ThumbsDown, ThumbsUp } from 'lucide-react';
import {
  canStationBeReportedBroken,
  computeApprovalPercent,
  shouldShowBrokenWarning,
  type BrokenReportReason,
  type Station,
  type StationFeedbackSummary,
  type StationVote,
} from '@ez2listen/core';

export interface DesktopStationFeedbackBarProps {
  station: Station;
  summary?: StationFeedbackSummary;
  onVote: (stationId: string, vote: StationVote, reason?: BrokenReportReason | null) => void;
  onReportBroken: (station: Station, reason?: BrokenReportReason | null) => void;
  compact?: boolean;
}

const REASONS: ReadonlyArray<{ id: BrokenReportReason; label: string }> = [
  { id: 'no_audio', label: 'No audio' },
  { id: 'buffering', label: 'Buffering' },
  { id: 'has_ads', label: 'Has ads' },
];

export function StationFeedbackBar({
  station,
  summary,
  onVote,
  onReportBroken,
  compact = false,
}: DesktopStationFeedbackBarProps) {
  const [showReasons, setShowReasons] = useState(false);

  const likes = summary?.likes ?? 0;
  const dislikes = summary?.dislikes ?? 0;
  const brokenReports = summary?.brokenReports ?? 0;
  const userVote = summary?.userVote ?? null;
  const userReportedBroken = summary?.userReportedBroken ?? false;
  const approvalPct = computeApprovalPercent(likes, dislikes);
  const showWarning = shouldShowBrokenWarning(brokenReports);
  const canReport = canStationBeReportedBroken(station);

  return (
    <div
      className={`relative flex flex-wrap items-center gap-1.5 text-[11px] ${compact ? '' : 'mt-1.5'}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onVote(station.id, 'like');
        }}
        aria-label="Like station"
        aria-pressed={userVote === 'like'}
        className={`inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium transition ${
          userVote === 'like'
            ? 'bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300 dark:ring-emerald-400/40'
            : 'bg-slate-900/5 text-slate-600 hover:bg-emerald-500/15 hover:text-emerald-700 dark:bg-white/5 dark:text-slate-300 dark:hover:text-emerald-300'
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
        aria-label="Dislike station"
        aria-pressed={userVote === 'dislike'}
        className={`inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium transition ${
          userVote === 'dislike'
            ? 'bg-rose-500/20 text-rose-700 ring-1 ring-rose-500/40 dark:text-rose-300 dark:ring-rose-400/40'
            : 'bg-slate-900/5 text-slate-600 hover:bg-rose-500/15 hover:text-rose-700 dark:bg-white/5 dark:text-slate-300 dark:hover:text-rose-300'
        }`}
      >
        <ThumbsDown className="h-3 w-3" />
        <span>{dislikes}</span>
      </button>

      {approvalPct !== null ? (
        <span className="inline-flex h-7 items-center rounded-md bg-slate-900/5 px-2 font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-300">
          {approvalPct}% 👍
        </span>
      ) : null}

      {showWarning ? (
        <span
          className="inline-flex h-7 items-center gap-1 rounded-md bg-amber-500/20 px-2 font-semibold text-amber-700 dark:text-amber-300"
          title={`${brokenReports} broken reports`}
        >
          <AlertTriangle className="h-3 w-3" />
          <span>{brokenReports}</span>
        </span>
      ) : null}

      {canReport ? (
        <div className="relative inline-flex items-center">
          <label
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-l-md bg-slate-900/5 px-2 text-slate-600 transition hover:bg-rose-500/15 hover:text-rose-700 dark:bg-white/5 dark:text-slate-300 dark:hover:text-rose-300"
            title="Mark station as not working"
          >
            <input
              type="checkbox"
              checked={userReportedBroken}
              onChange={(e) => {
                e.stopPropagation();
                onReportBroken(station, null);
              }}
              aria-label="Mark station as not working"
              className="h-3 w-3 accent-rose-500"
            />
            <span>Broken</span>
          </label>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowReasons((v) => !v);
            }}
            aria-label="Report reason"
            className="inline-flex h-7 items-center rounded-r-md border-l border-slate-900/10 bg-slate-900/5 px-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-rose-300"
          >
            <ChevronDown className="h-3 w-3" />
          </button>

          {showReasons ? (
            <div
              className={`absolute left-0 z-40 flex flex-wrap gap-1 rounded-lg border border-slate-900/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95 ${
                compact ? 'bottom-full mb-1.5' : 'top-full mt-1'
              }`}
            >
              {REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowReasons(false);
                    onReportBroken(station, r.id);
                  }}
                  className="whitespace-nowrap rounded bg-rose-500/15 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-500/25 dark:text-rose-300"
                >
                  {r.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
