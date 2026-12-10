import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CYCLES_BEFORE_LONG_BREAK,
  MAX_POMODORO_BREAK_MINUTES,
  MAX_POMODORO_FOCUS_MINUTES,
  MIN_POMODORO_BREAK_MINUTES,
  MIN_POMODORO_FOCUS_MINUTES,
  POMODORO_PRESETS,
  advancePomodoroPhase,
  buildPomodoroConfig,
  createInitialPomodoroState,
  formatPomodoroCountdown,
  formatPomodoroParam,
  isValidCustomPomodoroMinutes,
  parsePomodoroParam,
  sanitizePomodoroConfig,
} from '../src/index';

describe('Focus Pomodoro Pure State Machine (@ez2listen/core)', () => {
  it('defines Classic 25/5, Deep Work 50/10, and Sprint 15/3 presets with 4-cycle long breaks', () => {
    expect(POMODORO_PRESETS['classic-25-5']).toEqual({
      presetId: 'classic-25-5',
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      cyclesBeforeLongBreak: 4,
    });
    expect(POMODORO_PRESETS['deep-50-10']).toEqual({
      presetId: 'deep-50-10',
      focusMinutes: 50,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      cyclesBeforeLongBreak: 4,
    });
    expect(POMODORO_PRESETS['sprint-15-3']).toEqual({
      presetId: 'sprint-15-3',
      focusMinutes: 15,
      shortBreakMinutes: 3,
      longBreakMinutes: 10,
      cyclesBeforeLongBreak: 4,
    });
    expect(DEFAULT_CYCLES_BEFORE_LONG_BREAK).toBe(4);
  });

  it('validates and clamps custom focus (1..180) and break (1..60) durations', () => {
    expect(isValidCustomPomodoroMinutes(MIN_POMODORO_FOCUS_MINUTES, MIN_POMODORO_BREAK_MINUTES)).toBe(true);
    expect(isValidCustomPomodoroMinutes(MAX_POMODORO_FOCUS_MINUTES, MAX_POMODORO_BREAK_MINUTES)).toBe(true);
    expect(isValidCustomPomodoroMinutes(45, 12)).toBe(true);

    expect(isValidCustomPomodoroMinutes(0, 5)).toBe(false);
    expect(isValidCustomPomodoroMinutes(181, 5)).toBe(false);
    expect(isValidCustomPomodoroMinutes(25, 0)).toBe(false);
    expect(isValidCustomPomodoroMinutes(25, 61)).toBe(false);
    expect(isValidCustomPomodoroMinutes(25.5, 5)).toBe(false);
    expect(isValidCustomPomodoroMinutes(Number.NaN, 5)).toBe(false);

    const clamped = buildPomodoroConfig('custom', {
      focusMinutes: 999,
      shortBreakMinutes: -10,
      longBreakMinutes: 250,
    });
    expect(clamped).toEqual({
      presetId: 'custom',
      focusMinutes: 180,
      shortBreakMinutes: 1,
      longBreakMinutes: 60,
      cyclesBeforeLongBreak: 4,
    });

    const sanitizedDefault = sanitizePomodoroConfig(undefined);
    expect(sanitizedDefault).toEqual(POMODORO_PRESETS['classic-25-5']);
  });

  it('transitions focus -> short_break for cycles 1..3 and triggers long_break on every 4th completed cycle', () => {
    let state = createInitialPomodoroState('classic-25-5');
    expect(state.phase).toBe('focus');
    expect(state.remainingSeconds).toBe(25 * 60);
    expect(state.totalPhaseSeconds).toBe(25 * 60);
    expect(state.completedFocusCycles).toBe(0);
    expect(state.currentCycleIndex).toBe(1);
    expect(state.isRunning).toBe(false);
    expect(state.isActive).toBe(false);

    state = { ...state, isActive: true, isRunning: true };

    // Cycle 1: focus -> short_break -> Cycle 2 focus
    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('short_break');
    expect(state.remainingSeconds).toBe(5 * 60);
    expect(state.completedFocusCycles).toBe(1);
    expect(state.currentCycleIndex).toBe(1);
    expect(state.isRunning).toBe(true);

    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('focus');
    expect(state.remainingSeconds).toBe(25 * 60);
    expect(state.completedFocusCycles).toBe(1);
    expect(state.currentCycleIndex).toBe(2);

    // Cycle 2: focus -> short_break -> Cycle 3 focus
    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('short_break');
    expect(state.completedFocusCycles).toBe(2);
    expect(state.currentCycleIndex).toBe(2);

    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('focus');
    expect(state.completedFocusCycles).toBe(2);
    expect(state.currentCycleIndex).toBe(3);

    // Cycle 3: focus -> short_break -> Cycle 4 focus
    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('short_break');
    expect(state.completedFocusCycles).toBe(3);
    expect(state.currentCycleIndex).toBe(3);

    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('focus');
    expect(state.completedFocusCycles).toBe(3);
    expect(state.currentCycleIndex).toBe(4);

    // Cycle 4: focus -> long_break (15 min) -> wraps back to Cycle 1 focus!
    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('long_break');
    expect(state.remainingSeconds).toBe(15 * 60);
    expect(state.totalPhaseSeconds).toBe(15 * 60);
    expect(state.completedFocusCycles).toBe(4);
    expect(state.currentCycleIndex).toBe(4);

    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('focus');
    expect(state.remainingSeconds).toBe(25 * 60);
    expect(state.completedFocusCycles).toBe(4);
    expect(state.currentCycleIndex).toBe(1);
  });

  it('parses deep-link ?pomodoro= query parameters cleanly and rejects invalid inputs', () => {
    expect(parsePomodoroParam('25-5')).toEqual(POMODORO_PRESETS['classic-25-5']);
    expect(parsePomodoroParam('classic-25-5')).toEqual(POMODORO_PRESETS['classic-25-5']);
    expect(parsePomodoroParam('  50-10  ')).toEqual(POMODORO_PRESETS['deep-50-10']);
    expect(parsePomodoroParam('deep-50-10')).toEqual(POMODORO_PRESETS['deep-50-10']);
    expect(parsePomodoroParam('15-3')).toEqual(POMODORO_PRESETS['sprint-15-3']);
    expect(parsePomodoroParam('sprint-15-3')).toEqual(POMODORO_PRESETS['sprint-15-3']);

    const custom90 = parsePomodoroParam('90-15');
    expect(custom90).toEqual({
      presetId: 'custom',
      focusMinutes: 90,
      shortBreakMinutes: 15,
      longBreakMinutes: 45,
      cyclesBeforeLongBreak: 4,
    });
    expect(formatPomodoroParam(custom90!)).toBe('90-15');

    expect(parsePomodoroParam(null)).toBeNull();
    expect(parsePomodoroParam(undefined)).toBeNull();
    expect(parsePomodoroParam('')).toBeNull();
    expect(parsePomodoroParam('0-5')).toBeNull();
    expect(parsePomodoroParam('181-5')).toBeNull();
    expect(parsePomodoroParam('25-0')).toBeNull();
    expect(parsePomodoroParam('25-61')).toBeNull();
    expect(parsePomodoroParam('invalid')).toBeNull();
  });

  it('formats remaining countdown seconds cleanly as MM:SS', () => {
    expect(formatPomodoroCountdown(1500)).toBe('25:00');
    expect(formatPomodoroCountdown(300)).toBe('05:00');
    expect(formatPomodoroCountdown(65)).toBe('01:05');
    expect(formatPomodoroCountdown(9.2)).toBe('00:10');
    expect(formatPomodoroCountdown(0)).toBe('00:00');
    expect(formatPomodoroCountdown(-12)).toBe('00:00');
  });
});
