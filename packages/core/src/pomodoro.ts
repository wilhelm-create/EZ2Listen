export type PomodoroPresetId = 'classic-25-5' | 'deep-50-10' | 'sprint-15-3' | 'custom';

export type PomodoroPhase = 'focus' | 'short_break' | 'long_break';

export interface PomodoroConfig {
  presetId: PomodoroPresetId;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
}

export interface PomodoroState {
  config: PomodoroConfig;
  phase: PomodoroPhase;
  isRunning: boolean;
  isActive: boolean;
  remainingSeconds: number;
  totalPhaseSeconds: number;
  completedFocusCycles: number;
  currentCycleIndex: number;
}

export const MIN_POMODORO_FOCUS_MINUTES = 1;
export const MAX_POMODORO_FOCUS_MINUTES = 180;
export const MIN_POMODORO_BREAK_MINUTES = 1;
export const MAX_POMODORO_BREAK_MINUTES = 60;
export const DEFAULT_CYCLES_BEFORE_LONG_BREAK = 4;

export const POMODORO_PRESET_ORDER: readonly Exclude<PomodoroPresetId, 'custom'>[] = [
  'classic-25-5',
  'deep-50-10',
  'sprint-15-3',
] as const;

export const POMODORO_PRESETS: Readonly<
  Record<Exclude<PomodoroPresetId, 'custom'>, PomodoroConfig>
> = {
  'classic-25-5': {
    presetId: 'classic-25-5',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    cyclesBeforeLongBreak: DEFAULT_CYCLES_BEFORE_LONG_BREAK,
  },
  'deep-50-10': {
    presetId: 'deep-50-10',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    cyclesBeforeLongBreak: DEFAULT_CYCLES_BEFORE_LONG_BREAK,
  },
  'sprint-15-3': {
    presetId: 'sprint-15-3',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    cyclesBeforeLongBreak: DEFAULT_CYCLES_BEFORE_LONG_BREAK,
  },
};

function clampInt(value: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function isValidCustomPomodoroMinutes(focusMinutes: number, breakMinutes: number): boolean {
  if (!Number.isFinite(focusMinutes) || !Number.isFinite(breakMinutes)) {
    return false;
  }
  const focusInt = Math.round(focusMinutes);
  const breakInt = Math.round(breakMinutes);
  if (focusInt !== focusMinutes || breakInt !== breakMinutes) {
    return false;
  }
  return (
    focusInt >= MIN_POMODORO_FOCUS_MINUTES &&
    focusInt <= MAX_POMODORO_FOCUS_MINUTES &&
    breakInt >= MIN_POMODORO_BREAK_MINUTES &&
    breakInt <= MAX_POMODORO_BREAK_MINUTES
  );
}

export function buildPomodoroConfig(
  presetId: PomodoroPresetId,
  custom?: {
    focusMinutes?: number;
    shortBreakMinutes?: number;
    longBreakMinutes?: number;
    cyclesBeforeLongBreak?: number;
  },
): PomodoroConfig {
  if (presetId !== 'custom') {
    const base = POMODORO_PRESETS[presetId];
    return {
      ...base,
      cyclesBeforeLongBreak: clampInt(
        custom?.cyclesBeforeLongBreak,
        1,
        12,
        base.cyclesBeforeLongBreak,
      ),
    };
  }

  const focusMinutes = clampInt(
    custom?.focusMinutes,
    MIN_POMODORO_FOCUS_MINUTES,
    MAX_POMODORO_FOCUS_MINUTES,
    25,
  );
  const shortBreakMinutes = clampInt(
    custom?.shortBreakMinutes,
    MIN_POMODORO_BREAK_MINUTES,
    MAX_POMODORO_BREAK_MINUTES,
    5,
  );
  const defaultLongBreak = Math.min(MAX_POMODORO_BREAK_MINUTES, shortBreakMinutes * 3);
  const longBreakMinutes = clampInt(
    custom?.longBreakMinutes,
    MIN_POMODORO_BREAK_MINUTES,
    MAX_POMODORO_BREAK_MINUTES,
    defaultLongBreak,
  );
  const cyclesBeforeLongBreak = clampInt(
    custom?.cyclesBeforeLongBreak,
    1,
    12,
    DEFAULT_CYCLES_BEFORE_LONG_BREAK,
  );

  return {
    presetId: 'custom',
    focusMinutes,
    shortBreakMinutes,
    longBreakMinutes,
    cyclesBeforeLongBreak,
  };
}

export function sanitizePomodoroConfig(input?: Partial<PomodoroConfig> | null): PomodoroConfig {
  if (!input) {
    return { ...POMODORO_PRESETS['classic-25-5'] };
  }
  const presetId: PomodoroPresetId =
    input.presetId === 'classic-25-5' ||
    input.presetId === 'deep-50-10' ||
    input.presetId === 'sprint-15-3' ||
    input.presetId === 'custom'
      ? input.presetId
      : 'custom';

  if (presetId !== 'custom') {
    const preset = POMODORO_PRESETS[presetId];
    const hasCustomOverride =
      (typeof input.focusMinutes === 'number' && input.focusMinutes !== preset.focusMinutes) ||
      (typeof input.shortBreakMinutes === 'number' &&
        input.shortBreakMinutes !== preset.shortBreakMinutes);
    if (!hasCustomOverride) {
      return buildPomodoroConfig(presetId, {
        cyclesBeforeLongBreak: input.cyclesBeforeLongBreak,
      });
    }
  }

  return buildPomodoroConfig('custom', {
    focusMinutes: input.focusMinutes,
    shortBreakMinutes: input.shortBreakMinutes,
    longBreakMinutes: input.longBreakMinutes,
    cyclesBeforeLongBreak: input.cyclesBeforeLongBreak,
  });
}

export function getPomodoroPhaseDurationSeconds(
  config: PomodoroConfig,
  phase: PomodoroPhase,
): number {
  switch (phase) {
    case 'focus':
      return config.focusMinutes * 60;
    case 'short_break':
      return config.shortBreakMinutes * 60;
    case 'long_break':
      return config.longBreakMinutes * 60;
  }
}

export function createInitialPomodoroState(
  configOrPreset?: Partial<PomodoroConfig> | PomodoroPresetId | null,
): PomodoroState {
  const config =
    typeof configOrPreset === 'string'
      ? buildPomodoroConfig(configOrPreset)
      : sanitizePomodoroConfig(configOrPreset);
  const totalPhaseSeconds = getPomodoroPhaseDurationSeconds(config, 'focus');

  return {
    config,
    phase: 'focus',
    isRunning: false,
    isActive: false,
    remainingSeconds: totalPhaseSeconds,
    totalPhaseSeconds,
    completedFocusCycles: 0,
    currentCycleIndex: 1,
  };
}

export function advancePomodoroPhase(state: PomodoroState): PomodoroState {
  const config = sanitizePomodoroConfig(state.config);
  const cyclesPerRound = Math.max(1, config.cyclesBeforeLongBreak);

  if (state.phase === 'focus') {
    const completedFocusCycles = Math.max(0, state.completedFocusCycles) + 1;
    const isLongBreak = completedFocusCycles % cyclesPerRound === 0;
    const nextPhase: PomodoroPhase = isLongBreak ? 'long_break' : 'short_break';
    const totalPhaseSeconds = getPomodoroPhaseDurationSeconds(config, nextPhase);
    const currentCycleIndex = ((completedFocusCycles - 1) % cyclesPerRound) + 1;

    return {
      config,
      phase: nextPhase,
      isRunning: state.isRunning,
      isActive: state.isActive,
      remainingSeconds: totalPhaseSeconds,
      totalPhaseSeconds,
      completedFocusCycles,
      currentCycleIndex,
    };
  }

  const totalPhaseSeconds = getPomodoroPhaseDurationSeconds(config, 'focus');
  const currentCycleIndex = (Math.max(0, state.completedFocusCycles) % cyclesPerRound) + 1;

  return {
    config,
    phase: 'focus',
    isRunning: state.isRunning,
    isActive: state.isActive,
    remainingSeconds: totalPhaseSeconds,
    totalPhaseSeconds,
    completedFocusCycles: Math.max(0, state.completedFocusCycles),
    currentCycleIndex,
  };
}

export function parsePomodoroParam(raw: string | null | undefined): PomodoroConfig | null {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  if (normalized === '25-5' || normalized === 'classic-25-5') {
    return { ...POMODORO_PRESETS['classic-25-5'] };
  }
  if (normalized === '50-10' || normalized === 'deep-50-10') {
    return { ...POMODORO_PRESETS['deep-50-10'] };
  }
  if (normalized === '15-3' || normalized === 'sprint-15-3') {
    return { ...POMODORO_PRESETS['sprint-15-3'] };
  }

  const match = /^(\d{1,3})-(\d{1,2})$/.exec(normalized);
  if (!match) {
    return null;
  }

  const focusMinutes = Number(match[1]);
  const shortBreakMinutes = Number(match[2]);
  if (!isValidCustomPomodoroMinutes(focusMinutes, shortBreakMinutes)) {
    return null;
  }

  return buildPomodoroConfig('custom', {
    focusMinutes,
    shortBreakMinutes,
  });
}

export function formatPomodoroParam(config: PomodoroConfig): string {
  return `${config.focusMinutes}-${config.shortBreakMinutes}`;
}

export function formatPomodoroCountdown(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : 0;
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
