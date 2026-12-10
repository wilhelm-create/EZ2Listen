'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CIRCADIAN_SLOT_IDS,
  SOUNDSCAPE_CONFIGS,
  formatCircadianHour,
  getActiveCircadianSlot,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  isSoundscapeId,
  parseSoundscapeMix,
  sanitizeCircadianSlots,
  serializeSoundscapeMix,
  type CircadianSlotConfig,
  type CircadianSlotId,
  type SoundscapeId,
  type Station,
} from '@ez2listen/core';
import {
  Layers,
  Moon,
  Play,
  Radio,
  RotateCcw,
  Sun,
  SunMoon,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { formatTemplate } from '../lib/i18n/locales';

export interface CircadianScheduleModalProps {
  open: boolean;
  onClose: () => void;
  circadianEnabled: boolean;
  circadianSlots: readonly CircadianSlotConfig[];
  circadianPausedSlotId: CircadianSlotId | null;
  stations: readonly Station[];
  lobbySafeLocked?: boolean;
  nowDate?: Date;
  onToggleEnabled: (enabled: boolean) => void;
  onUpdateSlot: (
    slotId: CircadianSlotId,
    patch: Partial<Omit<CircadianSlotConfig, 'id'>>,
  ) => void;
  onApplySlotNow: (slotId: CircadianSlotId) => void;
  onResetDefaults: () => void;
}

const HOURS_24: readonly number[] = Array.from({ length: 24 }, (_, idx) => idx);

const DEFAULT_OVERLAY_GAIN_BY_ID: Partial<Record<SoundscapeId, number>> = {
  'cozy-bistro': 35,
  'binaural-40hz': 40,
  'soft-rain': 45,
  'vinyl-crackle': 35,
  'warm-fireplace': 45,
  'brown-noise': 40,
  'pink-noise': 35,
  'mountain-creek': 40,
  'night-train': 45,
  'binaural-4hz-sleep': 35,
};

interface SlotVisualMeta {
  timelineBarClass: string;
  dotClass: string;
  activeBorderClass: string;
  badgeClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SLOT_VISUAL_META: Readonly<Record<CircadianSlotId, SlotVisualMeta>> = {
  morning: {
    timelineBarClass: 'bg-amber-400 dark:bg-amber-400',
    dotClass: 'bg-amber-400',
    activeBorderClass: 'border-amber-400/60 ring-1 ring-amber-400/35 dark:border-amber-300/50',
    badgeClass:
      'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200',
    Icon: Sunrise,
  },
  focus: {
    timelineBarClass: 'bg-[#3b6df6] dark:bg-sky-400',
    dotClass: 'bg-[#3b6df6] dark:bg-sky-400',
    activeBorderClass: 'border-[#3b6df6]/55 ring-1 ring-[#3b6df6]/30 dark:border-sky-400/50',
    badgeClass:
      'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-200',
    Icon: Sun,
  },
  evening: {
    timelineBarClass: 'bg-violet-500 dark:bg-violet-400',
    dotClass: 'bg-violet-500 dark:bg-violet-400',
    activeBorderClass: 'border-violet-500/55 ring-1 ring-violet-500/30 dark:border-violet-400/50',
    badgeClass:
      'bg-violet-500/15 text-violet-800 dark:bg-violet-400/20 dark:text-violet-200',
    Icon: Sunset,
  },
  night: {
    timelineBarClass: 'bg-indigo-600 dark:bg-indigo-500',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    activeBorderClass: 'border-indigo-500/55 ring-1 ring-indigo-500/30 dark:border-indigo-400/50',
    badgeClass:
      'bg-indigo-500/15 text-indigo-800 dark:bg-indigo-400/20 dark:text-indigo-200',
    Icon: Moon,
  },
};

export function CircadianScheduleModal({
  open,
  onClose,
  circadianEnabled,
  circadianSlots,
  circadianPausedSlotId,
  stations,
  lobbySafeLocked = false,
  nowDate: externalNowDate,
  onToggleEnabled,
  onUpdateSlot,
  onApplySlotNow,
  onResetDefaults,
}: CircadianScheduleModalProps): React.ReactElement | null {
  const { dict } = useI18n();
  const [internalNowMs, setInternalNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!open || externalNowDate !== undefined) return;
    setInternalNowMs(Date.now());
    const intervalId = window.setInterval(() => {
      setInternalNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [open, externalNowDate]);

  useEffect(() => {
    if (!open) return;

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

  const normalizedSlots = useMemo(
    () => sanitizeCircadianSlots(circadianSlots),
    [circadianSlots],
  );

  const soundscapeStations = useMemo(() => getSoundscapeStations(), []);

  const radioStations = useMemo(() => {
    if (lobbySafeLocked) return [];
    const merged = [
      ...getRadioParadiseStations(),
      ...getCuratedZeroAdStations(),
      ...getSomaFmFallbackStations(),
      ...stations,
    ];
    const seen = new Set<string>();
    const unique: Station[] = [];
    for (const station of merged) {
      if (station.providerId === 'soundscape') continue;
      if (seen.has(station.id)) continue;
      seen.add(station.id);
      unique.push(station);
    }
    return unique;
  }, [stations, lobbySafeLocked]);

  if (!open) return null;

  const effectiveNow =
    externalNowDate instanceof Date && !Number.isNaN(externalNowDate.getTime())
      ? externalNowDate
      : new Date(internalNowMs);

  const currentHour = effectiveNow.getHours();
  const currentMinute = effectiveNow.getMinutes();
  const currentMarkerPercent = Math.min(
    100,
    Math.max(0, ((currentHour + currentMinute / 60) / 24) * 100),
  );
  const currentHourFormatted = `${currentHour.toString().padStart(2, '0')}:${currentMinute
    .toString()
    .padStart(2, '0')}`;

  const activeSlot = getActiveCircadianSlot(effectiveNow, normalizedSlots);
  const activeSlotLabel = activeSlot ? dict.circadian.slots[activeSlot.id].label : null;

  let statusText: string;
  if (!circadianEnabled) {
    statusText = dict.circadian.statusInactive;
  } else if (activeSlot && circadianPausedSlotId === activeSlot.id) {
    statusText = formatTemplate(dict.circadian.statusPausedOverride, {
      slot: activeSlotLabel ?? activeSlot.label,
    });
  } else if (activeSlot) {
    statusText = formatTemplate(dict.circadian.statusActiveSlot, {
      slot: activeSlotLabel ?? activeSlot.label,
      range: `${formatCircadianHour(activeSlot.startHour)}–${formatCircadianHour(activeSlot.endHour)}`,
    });
  } else {
    statusText = dict.circadian.statusInactive;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 p-0 backdrop-blur-sm dark:bg-slate-950/65 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.circadian.dialogAria}
      data-testid="circadian-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        data-testid="circadian-modal-card"
        className="apple-glass-card max-h-[92vh] w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-t-3xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:p-6 sm:pb-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-[#3b6df6] to-indigo-600 text-white shadow-sm">
                <SunMoon className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {dict.circadian.title}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.circadian.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.circadian.closeAria}
            data-testid="circadian-close-button"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Master Auto-Mood Toggle & Live Status */}
        <div className="mt-3.5 rounded-2xl border border-slate-900/10 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-900/60">
          <button
            type="button"
            role="switch"
            aria-checked={circadianEnabled}
            data-testid="circadian-master-switch"
            onClick={() => onToggleEnabled(!circadianEnabled)}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1 text-left transition hover:bg-slate-900/5 dark:hover:bg-white/5"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">
                {dict.circadian.masterEnableLabel}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                {dict.circadian.masterEnableHint}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition motion-reduce:transition-none ${
                circadianEnabled
                  ? 'bg-[#3b6df6] dark:bg-sky-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform motion-reduce:transition-none ${
                  circadianEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/5 px-2 pt-2 dark:border-white/5">
            <p
              role="status"
              data-testid="circadian-status-text"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {statusText}
            </p>
            <span
              data-testid="circadian-now-pill"
              className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300"
            >
              {formatTemplate(dict.circadian.currentHourMarkerTemplate, {
                hour: currentHourFormatted,
              })}
            </span>
          </div>
        </div>

        {/* Visual 24-Hour Color-Coded Timeline Bar */}
        <div
          role="region"
          aria-label={dict.circadian.timelineAria}
          data-testid="circadian-timeline"
          className="mt-3.5 rounded-2xl border border-slate-900/10 bg-white/65 p-3.5 dark:border-white/10 dark:bg-slate-900/55"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {dict.circadian.timelineHeading}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {CIRCADIAN_SLOT_IDS.map((slotId) => {
                const meta = SLOT_VISUAL_META[slotId];
                const isActive = activeSlot?.id === slotId;
                return (
                  <span
                    key={slotId}
                    className={`inline-flex items-center gap-1 text-[11px] ${
                      isActive
                        ? 'font-bold text-slate-900 dark:text-white'
                        : 'font-medium text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                    <span>{dict.circadian.slots[slotId].label}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative pt-1.5">
            <div className="flex h-5 w-full overflow-hidden rounded-full bg-slate-200/80 p-0.5 dark:bg-slate-800/80">
              {HOURS_24.map((hour) => {
                const sampleDate = new Date(2026, 0, 1, hour, 0, 0, 0);
                const slotForHour = getActiveCircadianSlot(sampleDate, normalizedSlots);
                const isCurrentHour = hour === currentHour;
                const isActiveSlotSegment =
                  slotForHour !== null && activeSlot !== null && slotForHour.id === activeSlot.id;
                const barColorClass = slotForHour
                  ? SLOT_VISUAL_META[slotForHour.id].timelineBarClass
                  : 'bg-slate-300/70 dark:bg-slate-700/70';

                return (
                  <div
                    key={hour}
                    data-testid={`circadian-timeline-hour-${hour}`}
                    data-slot-id={slotForHour?.id ?? 'none'}
                    data-active-slot={isActiveSlotSegment ? 'true' : 'false'}
                    title={`${formatCircadianHour(hour)} — ${
                      slotForHour
                        ? dict.circadian.slots[slotForHour.id].label
                        : dict.circadian.disabledBadge
                    }`}
                    className={`h-full flex-1 transition ${barColorClass} ${
                      isActiveSlotSegment ? 'opacity-100' : 'opacity-55'
                    } ${isCurrentHour ? 'ring-2 ring-slate-900 dark:ring-white' : ''}`}
                  />
                );
              })}
            </div>

            {/* Current Hour Pin Marker */}
            <div
              data-testid="circadian-current-hour-marker"
              style={{ left: `${currentMarkerPercent}%` }}
              className="pointer-events-none absolute top-0 h-7 -translate-x-1/2"
              aria-hidden="true"
            >
              <span className="block h-full w-0.5 rounded-full bg-slate-900 shadow-sm dark:bg-white" />
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </div>

        {/* 4 Editable Circadian Slot Cards */}
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {normalizedSlots.map((slot) => {
            const meta = SLOT_VISUAL_META[slot.id];
            const SlotIcon = meta.Icon;
            const slotCopy = dict.circadian.slots[slot.id];
            const isSlotActiveNow = activeSlot?.id === slot.id && slot.enabled;
            const isSlotPausedOverride =
              circadianEnabled && isSlotActiveNow && circadianPausedSlotId === slot.id;

            const currentOverlaySerialized = serializeSoundscapeMix(slot.overlayLayers ?? []);
            const singleOverlayLayer =
              (slot.overlayLayers?.length ?? 0) === 1 ? slot.overlayLayers?.[0] : null;
            const overlaySelectValue = singleOverlayLayer
              ? `${singleOverlayLayer.id}:${singleOverlayLayer.gain}`
              : currentOverlaySerialized;

            const effectiveStationValue =
              lobbySafeLocked && !slot.stationId.startsWith('soundscape:')
                ? 'soundscape:gen-eno-ambient'
                : slot.stationId;

            return (
              <div
                key={slot.id}
                data-testid={`circadian-slot-card-${slot.id}`}
                data-active={isSlotActiveNow ? 'true' : 'false'}
                className={`min-w-0 rounded-2xl border bg-white/70 p-3.5 transition motion-reduce:transition-none dark:bg-slate-900/60 ${
                  isSlotActiveNow
                    ? meta.activeBorderClass
                    : 'border-slate-900/10 dark:border-white/10'
                } ${slot.enabled ? '' : 'opacity-70'}`}
              >
                {/* Slot Card Header + Enable Switch */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${meta.badgeClass}`}
                      >
                        <SlotIcon className="h-3.5 w-3.5" />
                      </span>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                        {slotCopy.label}
                      </h3>
                      {!slot.enabled ? (
                        <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {dict.circadian.disabledBadge}
                        </span>
                      ) : isSlotPausedOverride ? (
                        <span
                          data-testid={`circadian-slot-paused-badge-${slot.id}`}
                          className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-400/20 dark:text-amber-200"
                        >
                          {dict.circadian.pausedOverrideBadge}
                        </span>
                      ) : isSlotActiveNow ? (
                        <span
                          data-testid={`circadian-slot-active-badge-${slot.id}`}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {dict.circadian.activeNowBadge}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {slotCopy.moodHint} · {formatCircadianHour(slot.startHour)}–
                      {formatCircadianHour(slot.endHour)}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={slot.enabled}
                    aria-label={formatTemplate(dict.circadian.slotEnabledAria, {
                      slot: slotCopy.label,
                    })}
                    data-testid={`circadian-slot-toggle-${slot.id}`}
                    onClick={() => onUpdateSlot(slot.id, { enabled: !slot.enabled })}
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-end rounded-xl px-1 transition hover:bg-slate-900/5 dark:hover:bg-white/5"
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition motion-reduce:transition-none ${
                        slot.enabled
                          ? 'bg-[#3b6df6] dark:bg-sky-500'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow-xs transition-transform motion-reduce:transition-none ${
                          slot.enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {/* Start / End Hour Selectors */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <label
                      htmlFor={`circadian-start-${slot.id}`}
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {dict.circadian.startHourLabel}
                    </label>
                    <select
                      id={`circadian-start-${slot.id}`}
                      data-testid={`circadian-slot-start-${slot.id}`}
                      aria-label={`${slotCopy.label} ${dict.circadian.startHourLabel}`}
                      value={slot.startHour}
                      onChange={(event) =>
                        onUpdateSlot(slot.id, { startHour: Number(event.target.value) })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-2.5 font-mono text-xs font-semibold text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {HOURS_24.map((hour) => (
                        <option key={hour} value={hour}>
                          {formatCircadianHour(hour)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor={`circadian-end-${slot.id}`}
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {dict.circadian.endHourLabel}
                    </label>
                    <select
                      id={`circadian-end-${slot.id}`}
                      data-testid={`circadian-slot-end-${slot.id}`}
                      aria-label={`${slotCopy.label} ${dict.circadian.endHourLabel}`}
                      value={slot.endHour}
                      onChange={(event) =>
                        onUpdateSlot(slot.id, { endHour: Number(event.target.value) })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-2.5 font-mono text-xs font-semibold text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {HOURS_24.map((hour) => (
                        <option key={hour} value={hour}>
                          {formatCircadianHour(hour)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Curated Station Picker */}
                <div className="mt-2.5 min-w-0">
                  <label
                    htmlFor={`circadian-station-${slot.id}`}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Radio className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
                    <span>{dict.circadian.stationLabel}</span>
                  </label>
                  <select
                    id={`circadian-station-${slot.id}`}
                    data-testid={`circadian-slot-station-${slot.id}`}
                    aria-label={`${slotCopy.label} ${dict.circadian.stationLabel}`}
                    value={effectiveStationValue}
                    onChange={(event) =>
                      onUpdateSlot(slot.id, { stationId: event.target.value })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-2.5 text-xs font-medium text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {radioStations.length > 0 ? (
                      <optgroup label={dict.circadian.stationGroupRadio}>
                        {radioStations.map((station) => (
                          <option key={station.id} value={station.id}>
                            {getStationDisplayName(station, dict)}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                    <optgroup label={dict.circadian.stationGroupSoundscapes}>
                      {soundscapeStations.map((station) => (
                        <option key={station.id} value={station.id}>
                          {getStationDisplayName(station, dict)}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Optional Ambience Overlay Selector */}
                <div className="mt-2.5 min-w-0">
                  <label
                    htmlFor={`circadian-overlay-${slot.id}`}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Layers className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
                    <span>{dict.circadian.overlayLabel}</span>
                  </label>
                  <select
                    id={`circadian-overlay-${slot.id}`}
                    data-testid={`circadian-slot-overlay-${slot.id}`}
                    aria-label={`${slotCopy.label} ${dict.circadian.overlayLabel}`}
                    value={overlaySelectValue}
                    onChange={(event) => {
                      const rawValue = event.target.value;
                      if (!rawValue) {
                        onUpdateSlot(slot.id, { overlayLayers: [] });
                        return;
                      }
                      const parsed = parseSoundscapeMix(rawValue);
                      if (parsed.length > 0) {
                        onUpdateSlot(slot.id, { overlayLayers: parsed });
                      } else if (isSoundscapeId(rawValue)) {
                        const defaultGain = DEFAULT_OVERLAY_GAIN_BY_ID[rawValue] ?? 40;
                        onUpdateSlot(slot.id, {
                          overlayLayers: [{ id: rawValue, gain: defaultGain }],
                        });
                      }
                    }}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-2.5 text-xs font-medium text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">{dict.circadian.overlayNoneOption}</option>
                    {(slot.overlayLayers?.length ?? 0) > 1 ? (
                      <option value={currentOverlaySerialized}>{currentOverlaySerialized}</option>
                    ) : null}
                    {SOUNDSCAPE_CONFIGS.map((cfg) => {
                      const activeGain =
                        singleOverlayLayer?.id === cfg.id
                          ? singleOverlayLayer.gain
                          : DEFAULT_OVERLAY_GAIN_BY_ID[cfg.id] ?? 40;
                      const optionValue = `${cfg.id}:${activeGain}`;
                      const localizedName =
                        dict.categories.soundscapes[cfg.id]?.name ?? cfg.name;
                      return (
                        <option key={cfg.id} value={optionValue}>
                          {formatTemplate(dict.circadian.overlayGainTemplate, {
                            name: localizedName,
                            gain: activeGain,
                          })}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Apply Now Test Button */}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => onApplySlotNow(slot.id)}
                    aria-label={formatTemplate(dict.circadian.applyNowAria, {
                      slot: slotCopy.label,
                    })}
                    data-testid={`circadian-slot-apply-${slot.id}`}
                    className="apple-glass-pill inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-[#3b6df6] dark:text-sky-400" />
                    <span>{dict.circadian.applyNowButton}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions: Reset Defaults & Close */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onResetDefaults}
            data-testid="circadian-reset-defaults-button"
            className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            <span>{dict.circadian.resetDefaultsButton}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            data-testid="circadian-done-button"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3b6df6] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] sm:text-sm"
          >
            {dict.common.close}
          </button>
        </div>
      </div>
    </div>
  );
}
