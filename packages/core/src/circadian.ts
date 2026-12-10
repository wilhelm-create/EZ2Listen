import {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  isSoundscapeId,
  parseSoundscapeMix,
} from './soundscapes';
import type { SoundscapeId, SoundscapeMixLayer } from './types';

export type CircadianSlotId = 'morning' | 'focus' | 'evening' | 'night';

export interface CircadianSlotConfig {
  id: CircadianSlotId;
  label: string;
  startHour: number;
  endHour: number;
  stationId: string;
  overlayLayers?: SoundscapeMixLayer[];
  enabled: boolean;
}

export const CIRCADIAN_SLOT_IDS: readonly CircadianSlotId[] = [
  'morning',
  'focus',
  'evening',
  'night',
] as const;

export const DEFAULT_CIRCADIAN_SLOTS: readonly CircadianSlotConfig[] = [
  {
    id: 'morning',
    label: 'Morning',
    startHour: 6,
    endHour: 10,
    stationId: 'swiss:jazz',
    overlayLayers: [{ id: 'cozy-bistro', gain: 35 }],
    enabled: true,
  },
  {
    id: 'focus',
    label: 'Focus',
    startHour: 10,
    endHour: 18,
    stationId: 'swiss:classic',
    overlayLayers: [{ id: 'binaural-40hz', gain: 40 }],
    enabled: true,
  },
  {
    id: 'evening',
    label: 'Evening',
    startHour: 18,
    endHour: 22,
    stationId: 'fip:live',
    overlayLayers: [],
    enabled: true,
  },
  {
    id: 'night',
    label: 'Night',
    startHour: 22,
    endHour: 6,
    stationId: 'soundscape:gen-eno-ambient',
    overlayLayers: [{ id: 'soft-rain', gain: 45 }],
    enabled: true,
  },
] as const;

const VALID_CIRCADIAN_SLOT_ID_SET: ReadonlySet<CircadianSlotId> = new Set<CircadianSlotId>(
  CIRCADIAN_SLOT_IDS,
);

const SAFE_CIRCADIAN_STATION_ID_REGEX = /^[A-Za-z0-9:._-]{1,120}$/;
const FORBIDDEN_CIRCADIAN_SCHEME_REGEX = /^(?:javascript|data|vbscript|file|https?|ftp):/i;

export function isCircadianSlotId(value: unknown): value is CircadianSlotId {
  return typeof value === 'string' && VALID_CIRCADIAN_SLOT_ID_SET.has(value as CircadianSlotId);
}

export function formatCircadianHour(hour: number): string {
  const safeHour = Number.isFinite(hour) ? Math.min(23, Math.max(0, Math.round(hour))) : 0;
  return `${safeHour.toString().padStart(2, '0')}:00`;
}

function clampHour(raw: unknown, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return fallback;
  }
  return Math.min(23, Math.max(0, Math.round(raw)));
}

function sanitizeCircadianStationId(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') {
    return fallback;
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'soundscape:mix') {
    return fallback;
  }
  if (!SAFE_CIRCADIAN_STATION_ID_REGEX.test(trimmed)) {
    return fallback;
  }
  if (FORBIDDEN_CIRCADIAN_SCHEME_REGEX.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function sanitizeCircadianOverlayLayers(
  raw: unknown,
  hasKey: boolean,
  fallback: readonly SoundscapeMixLayer[],
): SoundscapeMixLayer[] {
  if (!hasKey || raw === undefined) {
    return fallback.map((layer) => ({ ...layer }));
  }
  if (raw === null) {
    return [];
  }
  if (typeof raw === 'string') {
    return parseSoundscapeMix(raw);
  }
  if (!Array.isArray(raw)) {
    return fallback.map((layer) => ({ ...layer }));
  }

  const seen = new Set<SoundscapeId>();
  const normalized: SoundscapeMixLayer[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (typeof record.id !== 'string') continue;
    const candidateId = record.id
      .trim()
      .toLowerCase()
      .replace(/^(?:procedural:\/\/soundscape\/|soundscape:)/i, '');
    if (!isSoundscapeId(candidateId) || seen.has(candidateId)) continue;
    seen.add(candidateId);

    const rawGain = record.gain;
    const gain =
      typeof rawGain === 'number' && Number.isFinite(rawGain)
        ? Math.round(Math.min(100, Math.max(0, rawGain)))
        : 50;

    normalized.push({ id: candidateId, gain });
    if (normalized.length >= MAX_SOUNDSCAPE_MIX_LAYERS) {
      break;
    }
  }

  return normalized;
}

export function isHourInCircadianSlot(hour: number, startHour: number, endHour: number): boolean {
  if (
    !Number.isFinite(hour) ||
    !Number.isFinite(startHour) ||
    !Number.isFinite(endHour)
  ) {
    return false;
  }
  const h = Math.min(23, Math.max(0, Math.trunc(hour)));
  const start = Math.min(23, Math.max(0, Math.round(startHour)));
  const end = Math.min(23, Math.max(0, Math.round(endHour)));

  if (start === end) {
    return false;
  }
  if (start < end) {
    return h >= start && h < end;
  }
  // Overnight wrap-around window (e.g. 22:00..06:00)
  return h >= start || h < end;
}

export function getActiveCircadianSlot(
  date: Date,
  slots: readonly CircadianSlotConfig[],
): CircadianSlotConfig | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime()) || !Array.isArray(slots)) {
    return null;
  }
  const hour = date.getHours();

  for (const slot of slots) {
    if (!slot || slot.enabled !== true) {
      continue;
    }
    if (isHourInCircadianSlot(hour, slot.startHour, slot.endHour)) {
      return slot;
    }
  }

  return null;
}

export function sanitizeCircadianSlots(raw?: unknown): CircadianSlotConfig[] {
  const byId = new Map<CircadianSlotId, Record<string, unknown>>();

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const record = item as Record<string, unknown>;
      if (isCircadianSlotId(record.id) && !byId.has(record.id)) {
        byId.set(record.id, record);
      }
    }
  }

  return DEFAULT_CIRCADIAN_SLOTS.map((defaultSlot) => {
    const record = byId.get(defaultSlot.id);
    if (!record) {
      return {
        ...defaultSlot,
        overlayLayers: (defaultSlot.overlayLayers ?? []).map((layer) => ({ ...layer })),
      };
    }

    const rawLabel = typeof record.label === 'string' ? record.label.trim() : '';
    const label = rawLabel.length > 0 ? rawLabel.slice(0, 60) : defaultSlot.label;

    return {
      id: defaultSlot.id,
      label,
      startHour: clampHour(record.startHour, defaultSlot.startHour),
      endHour: clampHour(record.endHour, defaultSlot.endHour),
      stationId: sanitizeCircadianStationId(record.stationId, defaultSlot.stationId),
      overlayLayers: sanitizeCircadianOverlayLayers(
        record.overlayLayers,
        'overlayLayers' in record,
        defaultSlot.overlayLayers ?? [],
      ),
      enabled: typeof record.enabled === 'boolean' ? record.enabled : defaultSlot.enabled,
    };
  });
}
