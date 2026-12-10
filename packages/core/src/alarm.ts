import { isSoundscapeId } from './soundscapes';
import type { SoundscapeId } from './types';

export type WakeAlarmFadeMinutes = 1 | 2 | 3 | 5 | 10;

export interface WakeAlarmConfig {
  enabled: boolean;
  timeHHMM: string;
  daysOfWeek: number[];
  stationId: string;
  fallbackSoundscapeId: SoundscapeId;
  fadeInMinutes: WakeAlarmFadeMinutes;
  targetVolume: number;
  snoozeMinutes: number;
}

export const WAKE_ALARM_FADE_MINUTES_OPTIONS: readonly WakeAlarmFadeMinutes[] = [1, 2, 3, 5, 10] as const;
export const SUNRISE_FADE_FLOOR = 0.02;
export const DEFAULT_WAKE_ALARM_TIME_HHMM = '07:30';
export const DEFAULT_WAKE_ALARM_STATION_ID = 'radioparadise:mellow';
export const DEFAULT_WAKE_ALARM_FALLBACK_SOUNDSCAPE_ID: SoundscapeId = 'mountain-creek';
export const DEFAULT_WAKE_ALARM_FADE_IN_MINUTES: WakeAlarmFadeMinutes = 3;
export const DEFAULT_WAKE_ALARM_TARGET_VOLUME = 70;
export const DEFAULT_WAKE_ALARM_SNOOZE_MINUTES = 10;
export const MIN_WAKE_ALARM_SNOOZE_MINUTES = 1;
export const MAX_WAKE_ALARM_SNOOZE_MINUTES = 60;

export const DEFAULT_WAKE_ALARM_CONFIG: Readonly<WakeAlarmConfig> = {
  enabled: false,
  timeHHMM: DEFAULT_WAKE_ALARM_TIME_HHMM,
  daysOfWeek: [],
  stationId: DEFAULT_WAKE_ALARM_STATION_ID,
  fallbackSoundscapeId: DEFAULT_WAKE_ALARM_FALLBACK_SOUNDSCAPE_ID,
  fadeInMinutes: DEFAULT_WAKE_ALARM_FADE_IN_MINUTES,
  targetVolume: DEFAULT_WAKE_ALARM_TARGET_VOLUME,
  snoozeMinutes: DEFAULT_WAKE_ALARM_SNOOZE_MINUTES,
};

const SAFE_ALARM_STATION_ID_REGEX = /^[A-Za-z0-9:._-]{1,120}$/;
const FORBIDDEN_ALARM_SCHEME_REGEX = /^(?:javascript|data|vbscript|file|https?|ftp):/i;

export function parseAlarmTimeHHMM(raw: unknown): { hours: number; minutes: number } | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const match = /^(\d{1,2}):(\d{2})$/.exec(raw.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return { hours, minutes };
}

export function normalizeAlarmTimeHHMM(
  raw: unknown,
  fallback: string = DEFAULT_WAKE_ALARM_TIME_HHMM,
): string {
  const parsed = parseAlarmTimeHHMM(raw);
  if (!parsed) {
    const parsedFallback = parseAlarmTimeHHMM(fallback);
    if (!parsedFallback) {
      return DEFAULT_WAKE_ALARM_TIME_HHMM;
    }
    return `${parsedFallback.hours.toString().padStart(2, '0')}:${parsedFallback.minutes
      .toString()
      .padStart(2, '0')}`;
  }
  return `${parsed.hours.toString().padStart(2, '0')}:${parsed.minutes
    .toString()
    .padStart(2, '0')}`;
}

function sanitizeAlarmDaysOfWeek(raw: unknown): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const unique = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 0 && item <= 6) {
      unique.add(item);
    }
  }
  return [...unique].sort((a, b) => a - b);
}

function sanitizeAlarmStationId(raw: unknown): string {
  if (typeof raw !== 'string') {
    return DEFAULT_WAKE_ALARM_STATION_ID;
  }
  const trimmed = raw.trim();
  if (!trimmed || !SAFE_ALARM_STATION_ID_REGEX.test(trimmed)) {
    return DEFAULT_WAKE_ALARM_STATION_ID;
  }
  if (FORBIDDEN_ALARM_SCHEME_REGEX.test(trimmed)) {
    return DEFAULT_WAKE_ALARM_STATION_ID;
  }
  return trimmed;
}

function sanitizeFallbackSoundscapeId(raw: unknown): SoundscapeId {
  if (typeof raw !== 'string') {
    return DEFAULT_WAKE_ALARM_FALLBACK_SOUNDSCAPE_ID;
  }
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^(?:procedural:\/\/soundscape\/|soundscape:)/i, '');
  return isSoundscapeId(cleaned) ? cleaned : DEFAULT_WAKE_ALARM_FALLBACK_SOUNDSCAPE_ID;
}

function sanitizeFadeInMinutes(raw: unknown): WakeAlarmFadeMinutes {
  if (raw === 1 || raw === 2 || raw === 3 || raw === 5 || raw === 10) {
    return raw;
  }
  return DEFAULT_WAKE_ALARM_FADE_IN_MINUTES;
}

function clampRoundedInt(raw: unknown, min: number, max: number, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(raw)));
}

export function sanitizeWakeAlarmConfig(raw?: unknown): WakeAlarmConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_WAKE_ALARM_CONFIG,
      daysOfWeek: [],
    };
  }

  const record = raw as Record<string, unknown>;
  return {
    enabled: typeof record.enabled === 'boolean' ? record.enabled : false,
    timeHHMM: normalizeAlarmTimeHHMM(record.timeHHMM, DEFAULT_WAKE_ALARM_TIME_HHMM),
    daysOfWeek: sanitizeAlarmDaysOfWeek(record.daysOfWeek),
    stationId: sanitizeAlarmStationId(record.stationId),
    fallbackSoundscapeId: sanitizeFallbackSoundscapeId(record.fallbackSoundscapeId),
    fadeInMinutes: sanitizeFadeInMinutes(record.fadeInMinutes),
    targetVolume: clampRoundedInt(record.targetVolume, 0, 100, DEFAULT_WAKE_ALARM_TARGET_VOLUME),
    snoozeMinutes: clampRoundedInt(
      record.snoozeMinutes,
      MIN_WAKE_ALARM_SNOOZE_MINUTES,
      MAX_WAKE_ALARM_SNOOZE_MINUTES,
      DEFAULT_WAKE_ALARM_SNOOZE_MINUTES,
    ),
  };
}

export function formatAlarmMinuteKey(timestampMs: number): string {
  const safeMs = Number.isFinite(timestampMs) ? timestampMs : Date.now();
  const date = new Date(safeMs);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function shouldTriggerWakeAlarmAt(
  config: WakeAlarmConfig,
  nowMs: number,
  lastTriggeredMinuteKey: string | null = null,
): boolean {
  const sanitized = sanitizeWakeAlarmConfig(config);
  if (!sanitized.enabled || !Number.isFinite(nowMs)) {
    return false;
  }
  const parsed = parseAlarmTimeHHMM(sanitized.timeHHMM);
  if (!parsed) {
    return false;
  }
  const date = new Date(nowMs);
  if (sanitized.daysOfWeek.length > 0 && !sanitized.daysOfWeek.includes(date.getDay())) {
    return false;
  }
  if (date.getHours() !== parsed.hours || date.getMinutes() !== parsed.minutes) {
    return false;
  }
  const minuteKey = formatAlarmMinuteKey(nowMs);
  return lastTriggeredMinuteKey !== minuteKey;
}

/**
 * Computes the next upcoming local epoch timestamp (in ms) matching `config.timeHHMM`
 * and `config.daysOfWeek` (`0=Sun..6=Sat`; empty means next occurrence / daily),
 * or `null` when `config.enabled === false`.
 */
export function computeNextAlarmTimestamp(
  config: WakeAlarmConfig,
  nowMs?: number,
): number | null {
  const sanitized = sanitizeWakeAlarmConfig(config);
  if (!sanitized.enabled) {
    return null;
  }

  const parsed = parseAlarmTimeHHMM(sanitized.timeHHMM);
  if (!parsed) {
    return null;
  }

  const baseNowMs = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
  const nowDate = new Date(baseNowMs);
  const year = nowDate.getFullYear();
  const month = nowDate.getMonth();
  const date = nowDate.getDate();

  for (let dayOffset = 0; dayOffset <= 7; dayOffset += 1) {
    const candidate = new Date(
      year,
      month,
      date + dayOffset,
      parsed.hours,
      parsed.minutes,
      0,
      0,
    );
    const candidateMs = candidate.getTime();
    if (candidateMs <= baseNowMs) {
      continue;
    }
    if (
      sanitized.daysOfWeek.length === 0 ||
      sanitized.daysOfWeek.includes(candidate.getDay())
    ) {
      return candidateMs;
    }
  }

  return null;
}

/**
 * Computes the current sunrise fade-in gain at `elapsedMs` over `durationMs`
 * toward `targetVolume` using a smooth cosine ease-in curve
 * (`0.5 - 0.5 * cos(pi * t)`) clamped strictly within `0..targetVolume`.
 */
export function computeSunriseFadeGain(
  elapsedMs: number,
  durationMs: number,
  targetVolume: number,
): number {
  if (!Number.isFinite(targetVolume) || targetVolume <= 0) {
    return 0;
  }
  const clampedTarget = Math.min(100, Math.max(0, targetVolume));
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return 0;
  }
  if (!Number.isFinite(durationMs) || durationMs <= 0 || elapsedMs >= durationMs) {
    return clampedTarget;
  }

  const t = Math.min(1, Math.max(0, elapsedMs / durationMs));
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const gain = eased * clampedTarget;
  return Math.min(clampedTarget, Math.max(0, gain));
}

/**
 * Computes the sunrise fade-in gain with an audible start floor (`SUNRISE_FADE_FLOOR = 0.02`)
 * once `elapsedMs > 0`, while still returning `0` at `elapsedMs <= 0` or `targetVolume <= 0`.
 */
export function computeSunriseFadeWithFloor(
  elapsedMs: number,
  durationMs: number,
  targetVolume: number,
  floorRatio: number = SUNRISE_FADE_FLOOR,
): number {
  if (!Number.isFinite(targetVolume) || targetVolume <= 0) {
    return 0;
  }
  const clampedTarget = Math.min(100, Math.max(0, targetVolume));
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return 0;
  }
  if (!Number.isFinite(durationMs) || durationMs <= 0 || elapsedMs >= durationMs) {
    return clampedTarget;
  }
  const safeFloorRatio = Number.isFinite(floorRatio) ? Math.min(1, Math.max(0, floorRatio)) : 0;
  const floorGain = clampedTarget * safeFloorRatio;
  const t = Math.min(1, Math.max(0, elapsedMs / durationMs));
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const gain = floorGain + eased * (clampedTarget - floorGain);
  return Math.min(clampedTarget, Math.max(floorGain, gain));
}
