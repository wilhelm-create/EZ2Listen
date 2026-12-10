import {
  CIRCADIAN_SLOT_IDS,
  DEFAULT_CIRCADIAN_SLOTS,
  getActiveCircadianSlot,
  isCircadianSlotId,
  sanitizeCircadianSlots,
  type CircadianSlotConfig,
  type CircadianSlotId,
} from './circadian';

export type CircadianScheduleBlockId = 'morning' | 'daytime' | 'evening' | 'night';

export const CIRCADIAN_SCHEDULE_BLOCK_IDS: readonly CircadianScheduleBlockId[] = [
  'morning',
  'daytime',
  'evening',
  'night',
] as const;

export const DEFAULT_CIRCADIAN_CROSSFADE_MS = 1500;

export interface CircadianScheduleConfig {
  enabled: boolean;
  slots: CircadianSlotConfig[];
  crossfadeMs: number;
}

export type CircadianScheduleInput =
  | CircadianScheduleConfig
  | {
      enabled?: boolean;
      slots: readonly CircadianSlotConfig[];
      crossfadeMs?: number;
    }
  | readonly CircadianSlotConfig[];

export type CircadianResolutionReason =
  | 'invalid-date'
  | 'schedule-disabled'
  | 'no-active-slot'
  | 'suppressed-by-override'
  | 'already-applied'
  | 'transition';

export interface ResolveCircadianSlotOptions {
  lastAppliedSlotId?: CircadianSlotId | CircadianScheduleBlockId | null;
  pausedSlotId?: CircadianSlotId | CircadianScheduleBlockId | null;
  fallbackCrossfadeMs?: number;
}

export interface CircadianSlotResolution {
  activeSlot: CircadianSlotConfig | null;
  slotId: CircadianSlotId | null;
  blockId: CircadianScheduleBlockId | null;
  shouldTransition: boolean;
  isSuppressedByOverride: boolean;
  nextPausedSlotId: CircadianSlotId | null;
  nextAppliedSlotId: CircadianSlotId | null;
  crossfadeMs: number;
  reason: CircadianResolutionReason;
}

export interface ResolveCircadianManualOverrideOptions {
  isInternalApply?: boolean;
  currentPausedSlotId?: CircadianSlotId | CircadianScheduleBlockId | null;
  currentLastAppliedSlotId?: CircadianSlotId | CircadianScheduleBlockId | null;
}

export interface CircadianManualOverrideResult {
  activeSlot: CircadianSlotConfig | null;
  slotId: CircadianSlotId | null;
  blockId: CircadianScheduleBlockId | null;
  isOverride: boolean;
  matchesActiveSlotStation: boolean;
  nextPausedSlotId: CircadianSlotId | null;
  nextLastAppliedSlotId: CircadianSlotId | null;
}

export interface CircadianDeepLinkResult {
  enabled: boolean;
  openModal: boolean;
  mode: 'auto' | null;
}

const VALID_BLOCK_ID_SET: ReadonlySet<CircadianScheduleBlockId> = new Set(
  CIRCADIAN_SCHEDULE_BLOCK_IDS,
);

export const DEFAULT_CIRCADIAN_SCHEDULE: CircadianScheduleConfig = {
  enabled: false,
  slots: sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS),
  crossfadeMs: DEFAULT_CIRCADIAN_CROSSFADE_MS,
};

export function isCircadianScheduleBlockId(value: unknown): value is CircadianScheduleBlockId {
  return typeof value === 'string' && VALID_BLOCK_ID_SET.has(value as CircadianScheduleBlockId);
}

export function slotIdToScheduleBlockId(slotId: CircadianSlotId): CircadianScheduleBlockId {
  return slotId === 'focus' ? 'daytime' : slotId;
}

export function scheduleBlockIdToSlotId(blockId: CircadianScheduleBlockId): CircadianSlotId {
  return blockId === 'daytime' ? 'focus' : blockId;
}

export function normalizeCircadianBlockOrSlotId(value: unknown): CircadianSlotId | null {
  if (isCircadianSlotId(value)) {
    return value;
  }
  if (isCircadianScheduleBlockId(value)) {
    return scheduleBlockIdToSlotId(value);
  }
  return null;
}

function normalizeSlotRecordsWithDaytimeAlias(rawSlots: unknown): unknown {
  if (!Array.isArray(rawSlots)) {
    return rawSlots;
  }
  return rawSlots.map((item) => {
    if (!item || typeof item !== 'object') {
      return item;
    }
    const record = item as Record<string, unknown>;
    if (record.id === 'daytime') {
      return {
        ...record,
        id: 'focus',
      };
    }
    return record;
  });
}

function resolveCrossfadeDurationMs(
  scheduleCrossfadeMs: number,
  fallbackCrossfadeMs?: number,
): number {
  if (
    typeof fallbackCrossfadeMs === 'number' &&
    Number.isFinite(fallbackCrossfadeMs) &&
    fallbackCrossfadeMs > 0
  ) {
    return Math.round(fallbackCrossfadeMs);
  }
  if (Number.isFinite(scheduleCrossfadeMs) && scheduleCrossfadeMs > 0) {
    return Math.round(scheduleCrossfadeMs);
  }
  return DEFAULT_CIRCADIAN_CROSSFADE_MS;
}

export function sanitizeCircadianSchedule(raw?: unknown): CircadianScheduleConfig {
  if (Array.isArray(raw)) {
    return {
      enabled: true,
      slots: sanitizeCircadianSlots(normalizeSlotRecordsWithDaytimeAlias(raw)),
      crossfadeMs: DEFAULT_CIRCADIAN_CROSSFADE_MS,
    };
  }

  if (!raw || typeof raw !== 'object') {
    return {
      enabled: false,
      slots: sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS),
      crossfadeMs: DEFAULT_CIRCADIAN_CROSSFADE_MS,
    };
  }

  const record = raw as Record<string, unknown>;
  const enabled = typeof record.enabled === 'boolean' ? record.enabled : true;
  const rawCrossfade = record.crossfadeMs;
  const crossfadeMs =
    typeof rawCrossfade === 'number' && Number.isFinite(rawCrossfade) && rawCrossfade > 0
      ? Math.round(rawCrossfade)
      : DEFAULT_CIRCADIAN_CROSSFADE_MS;

  return {
    enabled,
    slots: sanitizeCircadianSlots(normalizeSlotRecordsWithDaytimeAlias(record.slots)),
    crossfadeMs,
  };
}

export function resolveActiveCircadianSlot(
  nowDate: Date,
  schedule: CircadianScheduleInput,
  options?: ResolveCircadianSlotOptions,
): CircadianSlotResolution {
  const normalizedSchedule = sanitizeCircadianSchedule(schedule);
  const crossfadeMs = resolveCrossfadeDurationMs(
    normalizedSchedule.crossfadeMs,
    options?.fallbackCrossfadeMs,
  );
  const lastAppliedSlotId = normalizeCircadianBlockOrSlotId(options?.lastAppliedSlotId);
  const pausedSlotId = normalizeCircadianBlockOrSlotId(options?.pausedSlotId);

  if (!(nowDate instanceof Date) || Number.isNaN(nowDate.getTime())) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      shouldTransition: false,
      isSuppressedByOverride: false,
      nextPausedSlotId: pausedSlotId,
      nextAppliedSlotId: lastAppliedSlotId,
      crossfadeMs,
      reason: 'invalid-date',
    };
  }

  if (!normalizedSchedule.enabled) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      shouldTransition: false,
      isSuppressedByOverride: false,
      nextPausedSlotId: null,
      nextAppliedSlotId: null,
      crossfadeMs,
      reason: 'schedule-disabled',
    };
  }

  const activeSlot = getActiveCircadianSlot(nowDate, normalizedSchedule.slots);
  if (!activeSlot) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      shouldTransition: false,
      isSuppressedByOverride: false,
      nextPausedSlotId: null,
      nextAppliedSlotId: null,
      crossfadeMs,
      reason: 'no-active-slot',
    };
  }

  const blockId = slotIdToScheduleBlockId(activeSlot.id);

  if (pausedSlotId !== null && pausedSlotId === activeSlot.id) {
    return {
      activeSlot,
      slotId: activeSlot.id,
      blockId,
      shouldTransition: false,
      isSuppressedByOverride: true,
      nextPausedSlotId: activeSlot.id,
      nextAppliedSlotId: lastAppliedSlotId,
      crossfadeMs,
      reason: 'suppressed-by-override',
    };
  }

  if (lastAppliedSlotId === activeSlot.id) {
    return {
      activeSlot,
      slotId: activeSlot.id,
      blockId,
      shouldTransition: false,
      isSuppressedByOverride: false,
      nextPausedSlotId: null,
      nextAppliedSlotId: activeSlot.id,
      crossfadeMs,
      reason: 'already-applied',
    };
  }

  return {
    activeSlot,
    slotId: activeSlot.id,
    blockId,
    shouldTransition: true,
    isSuppressedByOverride: false,
    nextPausedSlotId: null,
    nextAppliedSlotId: activeSlot.id,
    crossfadeMs,
    reason: 'transition',
  };
}

export function resolveCircadianManualOverride(
  nowDate: Date,
  schedule: CircadianScheduleInput,
  pickedStationId: string | null | undefined,
  options?: ResolveCircadianManualOverrideOptions,
): CircadianManualOverrideResult {
  const currentPausedSlotId = normalizeCircadianBlockOrSlotId(options?.currentPausedSlotId);
  const currentLastAppliedSlotId = normalizeCircadianBlockOrSlotId(
    options?.currentLastAppliedSlotId,
  );

  if (options?.isInternalApply) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      isOverride: false,
      matchesActiveSlotStation: false,
      nextPausedSlotId: currentPausedSlotId,
      nextLastAppliedSlotId: currentLastAppliedSlotId,
    };
  }

  const normalizedSchedule = sanitizeCircadianSchedule(schedule);
  if (!normalizedSchedule.enabled || !(nowDate instanceof Date) || Number.isNaN(nowDate.getTime())) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      isOverride: false,
      matchesActiveSlotStation: false,
      nextPausedSlotId: currentPausedSlotId,
      nextLastAppliedSlotId: currentLastAppliedSlotId,
    };
  }

  const activeSlot = getActiveCircadianSlot(nowDate, normalizedSchedule.slots);
  if (!activeSlot) {
    return {
      activeSlot: null,
      slotId: null,
      blockId: null,
      isOverride: false,
      matchesActiveSlotStation: false,
      nextPausedSlotId: currentPausedSlotId,
      nextLastAppliedSlotId: currentLastAppliedSlotId,
    };
  }

  const normalizedPicked = typeof pickedStationId === 'string' ? pickedStationId.trim().toLowerCase() : '';
  const normalizedTarget = activeSlot.stationId.trim().toLowerCase();
  const matchesActiveSlotStation = normalizedPicked.length > 0 && normalizedPicked === normalizedTarget;
  const blockId = slotIdToScheduleBlockId(activeSlot.id);

  if (matchesActiveSlotStation) {
    return {
      activeSlot,
      slotId: activeSlot.id,
      blockId,
      isOverride: false,
      matchesActiveSlotStation: true,
      nextPausedSlotId: null,
      nextLastAppliedSlotId: activeSlot.id,
    };
  }

  return {
    activeSlot,
    slotId: activeSlot.id,
    blockId,
    isOverride: true,
    matchesActiveSlotStation: false,
    nextPausedSlotId: activeSlot.id,
    nextLastAppliedSlotId: currentLastAppliedSlotId,
  };
}

export function parseCircadianDeepLink(raw: string | null | undefined): CircadianDeepLinkResult {
  if (typeof raw !== 'string') {
    return { enabled: false, openModal: false, mode: null };
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === '1' || normalized === 'auto' || normalized === 'on' || normalized === 'true') {
    return { enabled: true, openModal: true, mode: 'auto' };
  }
  return { enabled: false, openModal: false, mode: null };
}

export { CIRCADIAN_SLOT_IDS };
