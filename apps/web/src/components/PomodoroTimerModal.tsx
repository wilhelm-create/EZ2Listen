'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MAX_POMODORO_BREAK_MINUTES,
  MAX_POMODORO_FOCUS_MINUTES,
  MIN_POMODORO_BREAK_MINUTES,
  MIN_POMODORO_FOCUS_MINUTES,
  formatPomodoroCountdown,
  serializeSoundscapeMix,
  type PomodoroPresetId,
  type PomodoroState,
  type SoundscapeMixLayer,
} from '@ez2listen/core';
import {
  Bell,
  Clock,
  ExternalLink,
  Headphones,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate, type Locale } from '../lib/i18n/locales';
import {
  POMODORO_DEFAULT_FOCUS_OVERLAY,
  POMODORO_FOCUS_SOUNDSCAPE_PROFILES,
} from '../lib/web-store';

interface PomodoroModalExtraCopy {
  focusSoundscapeHeading: string;
  focusSoundscapeHint: string;
  transitionActiveFocus: string;
  transitionActiveBreak: string;
  transitionReady: string;
  transitionManual: string;
}

const POMODORO_MODAL_EXTRA_COPY: Partial<Record<Locale, PomodoroModalExtraCopy>> = {
  en: {
    focusSoundscapeHeading: 'Focus Soundscape Profile',
    focusSoundscapeHint: 'Auto-layered beneath radio during Focus blocks (0 MB offline).',
    transitionActiveFocus:
      'Focus Audio Active: Radio gently ducked to 82% · Focus soundscape layered',
    transitionActiveBreak:
      'Break Audio Restored: Radio at 100% · Focus ambience eased down',
    transitionReady:
      'Auto-Transition Ready: Ducks radio & layers focus audio on start, restores on break',
    transitionManual:
      'Manual Audio Mode: Radio and soundscape levels stay unchanged',
  },
  ro: {
    focusSoundscapeHeading: 'Profil Sunet de Focus',
    focusSoundscapeHint: 'Adăugat automat sub radio în blocurile de Focus (0 MB offline).',
    transitionActiveFocus:
      'Audio Focus Activ: Radio redus discret la 82% · Ambianță de focus activă',
    transitionActiveBreak:
      'Audio Pauză Restaurat: Radio la 100% · Ambianța de focus redusă',
    transitionReady:
      'Tranziție Automată Pregătită: Reduce radioul la start și îl restaurează în pauză',
    transitionManual:
      'Mod Audio Manual: Nivelurile radio și de ambianță rămân neschimbate',
  },
  es: {
    focusSoundscapeHeading: 'Perfil Sonoro de Enfoque',
    focusSoundscapeHint: 'Mezclado automáticamente bajo la radio durante el Enfoque (0 MB).',
    transitionActiveFocus:
      'Audio de Enfoque Activo: Radio atenuada al 82% · Paisaje sonoro activo',
    transitionActiveBreak:
      'Audio de Descanso Restaurado: Radio al 100% · Ambiente atenuado',
    transitionReady:
      'Transición Automática Lista: Atenúa la radio al iniciar y restaura en el descanso',
    transitionManual:
      'Modo Manual: Los niveles de radio y ambiente permanecen sin cambios',
  },
  de: {
    focusSoundscapeHeading: 'Fokus-Klangprofil',
    focusSoundscapeHint: 'Automatisch unter dem Radio in Fokus-Phasen gemischt (0 MB offline).',
    transitionActiveFocus:
      'Fokus-Audio Aktiv: Radio sanft auf 82% abgesenkt · Fokus-Klangwelt aktiv',
    transitionActiveBreak:
      'Pausen-Audio Wiederhergestellt: Radio auf 100% · Fokus-Klangwelt abgesenkt',
    transitionReady:
      'Auto-Übergang Bereit: Senkt Radio beim Start ab und stellt es in der Pause wieder her',
    transitionManual:
      'Manueller Audiomodus: Radio- und Klangwelten-Pegel bleiben unverändert',
  },
};

export interface PomodoroTimerModalProps {
  open: boolean;
  onClose: () => void;
  pomodoro: PomodoroState;
  autoFocusAmbience: boolean;
  chimeEnabled: boolean;
  lobbySafeLocked?: boolean;
  focusLayers?: readonly SoundscapeMixLayer[];
  onSelectFocusLayers?: (layers: readonly SoundscapeMixLayer[]) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkipPhase: () => void;
  onSelectPreset: (
    presetId: PomodoroPresetId,
    customMinutes?: { focusMinutes?: number; shortBreakMinutes?: number },
  ) => void;
  onToggleAutoFocusAmbience: (enabled: boolean) => void;
  onToggleChimeEnabled: (enabled: boolean) => void;
}

export function PomodoroTimerModal({
  open,
  onClose,
  pomodoro,
  autoFocusAmbience,
  chimeEnabled,
  lobbySafeLocked = false,
  focusLayers = POMODORO_DEFAULT_FOCUS_OVERLAY,
  onSelectFocusLayers,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkipPhase,
  onSelectPreset,
  onToggleAutoFocusAmbience,
  onToggleChimeEnabled,
}: PomodoroTimerModalProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const extraCopy = POMODORO_MODAL_EXTRA_COPY[locale] ?? POMODORO_MODAL_EXTRA_COPY.en!;

  const [customFocusInput, setCustomFocusInput] = useState<string>(() =>
    String(pomodoro.config.focusMinutes),
  );
  const [customBreakInput, setCustomBreakInput] = useState<string>(() =>
    String(pomodoro.config.shortBreakMinutes),
  );

  useEffect(() => {
    setCustomFocusInput(String(pomodoro.config.focusMinutes));
    setCustomBreakInput(String(pomodoro.config.shortBreakMinutes));
  }, [pomodoro.config.focusMinutes, pomodoro.config.shortBreakMinutes, pomodoro.config.presetId]);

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

  if (!open) return null;

  const phaseLabel =
    pomodoro.phase === 'focus'
      ? dict.pomodoro.phaseFocus
      : pomodoro.phase === 'short_break'
        ? dict.pomodoro.phaseShortBreak
        : dict.pomodoro.phaseLongBreak;

  const progressRatio =
    pomodoro.totalPhaseSeconds > 0
      ? Math.min(
          1,
          Math.max(
            0,
            (pomodoro.totalPhaseSeconds - pomodoro.remainingSeconds) / pomodoro.totalPhaseSeconds,
          ),
        )
      : 0;

  const totalCyclesInRound = Math.max(1, pomodoro.config.cyclesBeforeLongBreak);
  const completedInCurrentRound =
    pomodoro.phase === 'focus'
      ? pomodoro.completedFocusCycles % totalCyclesInRound
      : ((pomodoro.completedFocusCycles - 1 + totalCyclesInRound) % totalCyclesInRound) + 1;

  const activeFocusSignature = serializeSoundscapeMix(
    focusLayers.length > 0 ? focusLayers : POMODORO_DEFAULT_FOCUS_OVERLAY,
  );

  const transitionStatusText = !autoFocusAmbience
    ? extraCopy.transitionManual
    : !pomodoro.isActive
      ? extraCopy.transitionReady
      : pomodoro.phase === 'focus'
        ? extraCopy.transitionActiveFocus
        : extraCopy.transitionActiveBreak;

  const presetOptions: readonly {
    id: PomodoroPresetId;
    title: string;
    desc: string;
  }[] = [
    {
      id: 'classic-25-5',
      title: dict.pomodoro.presetClassic,
      desc: dict.pomodoro.presetClassicDesc,
    },
    {
      id: 'deep-50-10',
      title: dict.pomodoro.presetDeep,
      desc: dict.pomodoro.presetDeepDesc,
    },
    {
      id: 'sprint-15-3',
      title: dict.pomodoro.presetSprint,
      desc: dict.pomodoro.presetSprintDesc,
    },
    {
      id: 'custom',
      title: dict.pomodoro.presetCustom,
      desc: dict.pomodoro.presetCustomDesc,
    },
  ];

  const applyCustomValues = (rawFocus: string, rawBreak: string): void => {
    const parsedFocus = Number.parseInt(rawFocus, 10);
    const parsedBreak = Number.parseInt(rawBreak, 10);
    const focusMinutes = Number.isFinite(parsedFocus)
      ? Math.min(MAX_POMODORO_FOCUS_MINUTES, Math.max(MIN_POMODORO_FOCUS_MINUTES, parsedFocus))
      : pomodoro.config.focusMinutes;
    const shortBreakMinutes = Number.isFinite(parsedBreak)
      ? Math.min(MAX_POMODORO_BREAK_MINUTES, Math.max(MIN_POMODORO_BREAK_MINUTES, parsedBreak))
      : pomodoro.config.shortBreakMinutes;
    onSelectPreset('custom', { focusMinutes, shortBreakMinutes });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 p-0 backdrop-blur-sm dark:bg-slate-950/65 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.pomodoro.dialogAria}
      data-testid="pomodoro-panel-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        data-testid="pomodoro-panel-card"
        className="apple-glass-card max-h-[92vh] w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-t-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-2xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b6df6] via-indigo-500 to-violet-500 text-white shadow-sm">
                <Clock className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {dict.pomodoro.title}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.pomodoro.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.pomodoro.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 motion-reduce:transition-none dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Countdown Display & Cycle Dots */}
        <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/75 p-4 text-center dark:border-white/10 dark:bg-slate-900/65">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span
              data-testid="pomodoro-phase-badge"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                pomodoro.phase === 'focus'
                  ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
                  : 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{phaseLabel}</span>
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {formatTemplate(dict.pomodoro.cycleProgressTemplate, {
                current: pomodoro.currentCycleIndex,
                total: totalCyclesInRound,
              })}
            </span>
          </div>

          <div
            data-testid="pomodoro-panel-countdown"
            className="mt-2 font-mono text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
          >
            {formatPomodoroCountdown(pomodoro.remainingSeconds)}
          </div>

          {/* Progress bar */}
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3b6df6] via-indigo-500 to-violet-500 transition-all duration-300 motion-reduce:transition-none"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>

          {/* Cycle Counter Dots */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <div
              data-testid="pomodoro-cycle-dots"
              className="flex items-center gap-2"
              aria-label={formatTemplate(dict.pomodoro.cycleProgressTemplate, {
                current: pomodoro.currentCycleIndex,
                total: totalCyclesInRound,
              })}
            >
              {Array.from({ length: totalCyclesInRound }, (_, idx) => {
                const cycleNumber = idx + 1;
                const isCompleted = cycleNumber <= completedInCurrentRound;
                const isCurrentFocus =
                  pomodoro.phase === 'focus' && cycleNumber === pomodoro.currentCycleIndex;
                return (
                  <span
                    key={cycleNumber}
                    data-testid={`pomodoro-cycle-dot-${cycleNumber}`}
                    data-completed={isCompleted ? 'true' : 'false'}
                    className={`h-2.5 rounded-full transition-all motion-reduce:transition-none ${
                      isCompleted
                        ? 'w-5 bg-[#3b6df6] dark:bg-sky-400'
                        : isCurrentFocus && pomodoro.isActive
                          ? 'w-5 bg-[#3b6df6]/45 ring-2 ring-[#3b6df6]/30 dark:bg-sky-400/50 dark:ring-sky-400/30'
                          : 'w-2.5 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              ·{' '}
              {formatTemplate(dict.pomodoro.completedCyclesTemplate, {
                count: pomodoro.completedFocusCycles,
              })}
            </span>
          </div>

          {/* Primary Controls (Start / Pause / Resume, Skip, Reset) */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {!pomodoro.isActive ? (
              <button
                type="button"
                onClick={onStart}
                data-testid="pomodoro-start-button"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] motion-reduce:transition-none"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{dict.pomodoro.startFocus}</span>
              </button>
            ) : pomodoro.isRunning ? (
              <button
                type="button"
                onClick={onPause}
                data-testid="pomodoro-pause-button"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 motion-reduce:transition-none dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <Pause className="h-4 w-4" />
                <span>{dict.pomodoro.pauseTimer}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onResume}
                data-testid="pomodoro-resume-button"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] motion-reduce:transition-none"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{dict.pomodoro.resumeTimer}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSkipPhase}
              data-testid="pomodoro-skip-button"
              aria-label={dict.pomodoro.skipPhase}
              className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white motion-reduce:transition-none dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <SkipForward className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.pomodoro.skipPhase}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              data-testid="pomodoro-reset-button"
              aria-label={dict.pomodoro.resetTimer}
              className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white motion-reduce:transition-none dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>{dict.pomodoro.resetTimer}</span>
            </button>
          </div>
        </div>

        {/* Interval Preset Selector */}
        <div
          className="mt-4 grid grid-cols-2 gap-2"
          role="group"
          aria-label={dict.pomodoro.presetGroupAria}
        >
          {presetOptions.map((option) => {
            const isSelected = pomodoro.config.presetId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                data-testid={`pomodoro-preset-${option.id}`}
                onClick={() => {
                  if (option.id === 'custom') {
                    applyCustomValues(customFocusInput, customBreakInput);
                  } else {
                    onSelectPreset(option.id);
                  }
                }}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition motion-reduce:transition-none ${
                  isSelected
                    ? 'border-[#3b6df6] bg-[#3b6df6]/10 text-slate-900 shadow-xs dark:border-sky-400 dark:bg-sky-400/15 dark:text-white'
                    : 'border-slate-900/10 bg-white/70 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-200 dark:hover:bg-slate-800/75'
                }`}
              >
                <span className="text-xs font-bold">{option.title}</span>
                <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {option.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Minutes Inputs */}
        {pomodoro.config.presetId === 'custom' ? (
          <div
            data-testid="pomodoro-custom-inputs"
            className="mt-3 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-900/10 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-900/55"
          >
            <div>
              <label
                htmlFor="pomodoro-custom-focus"
                className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200"
              >
                {dict.pomodoro.customFocusLabel}
              </label>
              <input
                id="pomodoro-custom-focus"
                type="number"
                min={MIN_POMODORO_FOCUS_MINUTES}
                max={MAX_POMODORO_FOCUS_MINUTES}
                value={customFocusInput}
                onChange={(event) => {
                  const next = event.target.value;
                  setCustomFocusInput(next);
                  if (/^\d+$/.test(next)) {
                    applyCustomValues(next, customBreakInput);
                  }
                }}
                onBlur={() => applyCustomValues(customFocusInput, customBreakInput)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-3 text-sm font-semibold text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="pomodoro-custom-break"
                className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200"
              >
                {dict.pomodoro.customBreakLabel}
              </label>
              <input
                id="pomodoro-custom-break"
                type="number"
                min={MIN_POMODORO_BREAK_MINUTES}
                max={MAX_POMODORO_BREAK_MINUTES}
                value={customBreakInput}
                onChange={(event) => {
                  const next = event.target.value;
                  setCustomBreakInput(next);
                  if (/^\d+$/.test(next)) {
                    applyCustomValues(customFocusInput, next);
                  }
                }}
                onBlur={() => applyCustomValues(customFocusInput, customBreakInput)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-900/10 bg-white px-3 text-sm font-semibold text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
        ) : null}

        {/* Chosen Focus Soundscape Profile Selector */}
        {!lobbySafeLocked ? (
          <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/70 p-3.5 dark:border-white/10 dark:bg-slate-900/55">
            <div className="flex items-center gap-2">
              <Headphones className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {extraCopy.focusSoundscapeHeading}
              </h3>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {extraCopy.focusSoundscapeHint}
            </p>
            <div
              className="mt-2.5 grid grid-cols-2 gap-2"
              role="group"
              aria-label={extraCopy.focusSoundscapeHeading}
            >
              {POMODORO_FOCUS_SOUNDSCAPE_PROFILES.map((profile) => {
                const profileSig = serializeSoundscapeMix(profile.layers);
                const isSelected = activeFocusSignature === profileSig;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`pomodoro-soundscape-profile-${profile.id}`}
                    onClick={() => onSelectFocusLayers?.([...profile.layers])}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition motion-reduce:transition-none ${
                      isSelected
                        ? 'border-[#3b6df6] bg-[#3b6df6]/10 text-slate-900 shadow-xs dark:border-sky-400 dark:bg-sky-400/15 dark:text-white'
                        : 'border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-900/65 dark:text-slate-200 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="truncate">{profile.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Audio Automation Toggles & Transition Feedback */}
        <div className="mt-4 space-y-2 rounded-2xl border border-slate-900/10 bg-white/70 p-3.5 dark:border-white/10 dark:bg-slate-900/55">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {dict.pomodoro.automationHeading}
          </h3>

          <div
            data-testid="pomodoro-audio-transition-status"
            className="flex items-start gap-2 rounded-xl border border-slate-900/10 bg-slate-50/90 px-3 py-2 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200"
          >
            <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
            <span>{transitionStatusText}</span>
          </div>

          {!lobbySafeLocked ? (
            <button
              type="button"
              role="switch"
              aria-checked={autoFocusAmbience}
              data-testid="pomodoro-toggle-ambience"
              onClick={() => onToggleAutoFocusAmbience(!autoFocusAmbience)}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-900/5 motion-reduce:transition-none dark:hover:bg-white/5"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {dict.pomodoro.autoAmbienceLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {dict.pomodoro.autoAmbienceHint}
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition motion-reduce:transition-none ${
                  autoFocusAmbience
                    ? 'bg-[#3b6df6] dark:bg-sky-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform motion-reduce:transition-none ${
                    autoFocusAmbience ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          ) : null}

          <button
            type="button"
            role="switch"
            aria-checked={chimeEnabled}
            data-testid="pomodoro-toggle-chime"
            onClick={() => onToggleChimeEnabled(!chimeEnabled)}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-900/5 motion-reduce:transition-none dark:hover:bg-white/5"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {dict.pomodoro.chimeLabel}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {dict.pomodoro.chimeHint}
                </p>
              </div>
            </div>
            <span
              aria-hidden="true"
              className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition motion-reduce:transition-none ${
                chimeEnabled
                  ? 'bg-[#3b6df6] dark:bg-sky-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform motion-reduce:transition-none ${
                  chimeEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Dedicated Focus Pomodoro Audio Guide link */}
        <div className="mt-3 flex justify-end">
          <Link
            href="/focus-pomodoro-radio"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#3b6df6] transition hover:underline motion-reduce:transition-none dark:text-sky-400"
          >
            <span>{dict.pomodoro.seoGuideLinkLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
