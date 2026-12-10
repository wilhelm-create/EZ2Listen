import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WAKE_ALARM_CONFIG,
  computeNextAlarmTimestamp,
  computeSunriseFadeGain,
  formatAlarmMinuteKey,
  normalizeAlarmTimeHHMM,
  parseAlarmTimeHHMM,
  sanitizeWakeAlarmConfig,
  shouldTriggerWakeAlarmAt,
  type WakeAlarmConfig,
} from '../src/index';

describe('Wake-Up Radio & Sunrise Fade-In Alarm (@ez2listen/core)', () => {
  it('sanitizes WakeAlarmConfig inputs, normalizes HH:MM, deduplicates weekdays, and enforces safe IDs', () => {
    expect(sanitizeWakeAlarmConfig(undefined)).toEqual(DEFAULT_WAKE_ALARM_CONFIG);
    expect(sanitizeWakeAlarmConfig(null)).toEqual(DEFAULT_WAKE_ALARM_CONFIG);

    expect(parseAlarmTimeHHMM('7:05')).toEqual({ hours: 7, minutes: 5 });
    expect(parseAlarmTimeHHMM('23:59')).toEqual({ hours: 23, minutes: 59 });
    expect(parseAlarmTimeHHMM('24:00')).toBeNull();
    expect(parseAlarmTimeHHMM('07:60')).toBeNull();
    expect(normalizeAlarmTimeHHMM('6:5')).toBe('07:30');
    expect(normalizeAlarmTimeHHMM('6:05')).toBe('06:05');

    const sanitized = sanitizeWakeAlarmConfig({
      enabled: true,
      timeHHMM: '6:45',
      daysOfWeek: [5, 1, 3, 1, -1, 7, 2.5],
      stationId: 'swiss:jazz',
      fallbackSoundscapeId: 'soundscape:gen-eno-ambient',
      fadeInMinutes: 5,
      targetVolume: 135,
      snoozeMinutes: 0,
    });

    expect(sanitized).toEqual({
      enabled: true,
      timeHHMM: '06:45',
      daysOfWeek: [1, 3, 5],
      stationId: 'swiss:jazz',
      fallbackSoundscapeId: 'gen-eno-ambient',
      fadeInMinutes: 5,
      targetVolume: 100,
      snoozeMinutes: 1,
    });

    const unsafe = sanitizeWakeAlarmConfig({
      enabled: true,
      timeHHMM: '99:99',
      stationId: 'javascript:alert(1)',
      fallbackSoundscapeId: 'non-existent-id',
      fadeInMinutes: 4,
      targetVolume: -20,
      snoozeMinutes: 999,
    });

    expect(unsafe).toEqual({
      enabled: true,
      timeHHMM: '07:30',
      daysOfWeek: [],
      stationId: 'radioparadise:mellow',
      fallbackSoundscapeId: 'mountain-creek',
      fadeInMinutes: 3,
      targetVolume: 0,
      snoozeMinutes: 60,
    });
  });

  it('computes next alarm timestamp across same-day, midnight rollover, year rollover, and weekday filters', () => {
    const disabled: WakeAlarmConfig = {
      ...DEFAULT_WAKE_ALARM_CONFIG,
      enabled: false,
    };
    const thursdayMorning = new Date(2026, 11, 10, 6, 15, 0, 0).getTime(); // Thu Dec 10, 2026 06:15
    expect(computeNextAlarmTimestamp(disabled, thursdayMorning)).toBeNull();

    // 1. Same day before 07:30 (daily / empty daysOfWeek)
    const activeDaily: WakeAlarmConfig = {
      ...DEFAULT_WAKE_ALARM_CONFIG,
      enabled: true,
      timeHHMM: '07:30',
      daysOfWeek: [],
    };
    expect(computeNextAlarmTimestamp(activeDaily, thursdayMorning)).toBe(
      new Date(2026, 11, 10, 7, 30, 0, 0).getTime(),
    );

    // 2. Midnight rollover (23:45 -> next morning 07:30)
    const thursdayLateNight = new Date(2026, 11, 10, 23, 45, 0, 0).getTime();
    expect(computeNextAlarmTimestamp(activeDaily, thursdayLateNight)).toBe(
      new Date(2026, 11, 11, 7, 30, 0, 0).getTime(),
    );

    // 3. New Year's Eve midnight rollover (Dec 31 23:55 -> Jan 1 00:15)
    const newYearsEve = new Date(2026, 11, 31, 23, 55, 0, 0).getTime();
    expect(
      computeNextAlarmTimestamp(
        {
          ...activeDaily,
          timeHHMM: '00:15',
        },
        newYearsEve,
      ),
    ).toBe(new Date(2027, 0, 1, 0, 15, 0, 0).getTime());

    // 4. Weekday filter (Mon..Fri = [1,2,3,4,5]) from Friday 08:00 -> Monday 07:30
    const fridayAfterAlarm = new Date(2026, 11, 11, 8, 0, 0, 0).getTime(); // Fri Dec 11, 2026 08:00
    const weekdayAlarm: WakeAlarmConfig = {
      ...activeDaily,
      daysOfWeek: [1, 2, 3, 4, 5],
    };
    expect(computeNextAlarmTimestamp(weekdayAlarm, fridayAfterAlarm)).toBe(
      new Date(2026, 11, 14, 7, 30, 0, 0).getTime(), // Mon Dec 14, 2026 07:30
    );

    // 5. Exact alarm timestamp rolls 7 days ahead when restricted to single weekday (Sunday = 0)
    const sundayExactAlarm = new Date(2026, 11, 13, 7, 30, 0, 0).getTime(); // Sun Dec 13, 2026 07:30
    const sundayOnlyAlarm: WakeAlarmConfig = {
      ...activeDaily,
      daysOfWeek: [0],
    };
    expect(computeNextAlarmTimestamp(sundayOnlyAlarm, sundayExactAlarm)).toBe(
      new Date(2026, 11, 20, 7, 30, 0, 0).getTime(),
    );
  });

  it('computes smooth monotonic sunrise ease-in gain clamped strictly within 0..targetVolume', () => {
    const durationMs = 180_000; // 3 minutes
    const targetVolume = 70;

    expect(computeSunriseFadeGain(-500, durationMs, targetVolume)).toBe(0);
    expect(computeSunriseFadeGain(0, durationMs, targetVolume)).toBe(0);
    expect(computeSunriseFadeGain(durationMs, durationMs, targetVolume)).toBe(70);
    expect(computeSunriseFadeGain(durationMs + 10_000, durationMs, targetVolume)).toBe(70);
    expect(computeSunriseFadeGain(10_000, 0, targetVolume)).toBe(70);
    expect(computeSunriseFadeGain(50_000, durationMs, 0)).toBe(0);

    const quarter = computeSunriseFadeGain(durationMs * 0.25, durationMs, targetVolume);
    const half = computeSunriseFadeGain(durationMs * 0.5, durationMs, targetVolume);
    const threeQuarters = computeSunriseFadeGain(durationMs * 0.75, durationMs, targetVolume);

    // Gentle ease-in at start: at 25% elapsed time, volume is well below linear 25% (17.5)
    expect(quarter).toBeGreaterThan(0);
    expect(quarter).toBeLessThan(targetVolume * 0.25);
    expect(half).toBeCloseTo(targetVolume * 0.5, 5);
    expect(threeQuarters).toBeGreaterThan(half);
    expect(threeQuarters).toBeLessThan(targetVolume);

    // Strictly monotonic across 20 steps
    let prev = 0;
    for (let step = 1; step <= 20; step += 1) {
      const current = computeSunriseFadeGain((durationMs * step) / 20, durationMs, 0.7);
      expect(current).toBeGreaterThanOrEqual(prev);
      expect(current).toBeLessThanOrEqual(0.7);
      prev = current;
    }
  });

  it('evaluates minute trigger matching and prevents duplicate triggers in the same calendar minute', () => {
    const config: WakeAlarmConfig = {
      ...DEFAULT_WAKE_ALARM_CONFIG,
      enabled: true,
      timeHHMM: '07:30',
      daysOfWeek: [1, 4], // Mon & Thu
    };

    const thu0730Sec12 = new Date(2026, 11, 10, 7, 30, 12, 0).getTime(); // Thu Dec 10, 2026
    const key = formatAlarmMinuteKey(thu0730Sec12);
    expect(key).toBe('2026-12-10T07:30');

    expect(shouldTriggerWakeAlarmAt(config, thu0730Sec12, null)).toBe(true);
    expect(shouldTriggerWakeAlarmAt(config, thu0730Sec12 + 30_000, key)).toBe(false);

    const fri0730 = new Date(2026, 11, 11, 7, 30, 0, 0).getTime(); // Fri Dec 11, 2026
    expect(shouldTriggerWakeAlarmAt(config, fri0730, null)).toBe(false);
  });
});
