import { describe, expect, it } from 'vitest';
import {
  CIRCADIAN_SLOT_IDS,
  DEFAULT_CIRCADIAN_SLOTS,
  VALID_SOUNDSCAPE_IDS,
  formatCircadianHour,
  getActiveCircadianSlot,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  isCircadianSlotId,
  isHourInCircadianSlot,
  sanitizeCircadianSlots,
  type CircadianSlotConfig,
  type CircadianSlotId,
} from '../src';

describe('Circadian Auto-Mood Schedule (@ez2listen/core)', () => {
  it('references verified curated station IDs and valid soundscape overlay IDs in DEFAULT_CIRCADIAN_SLOTS', () => {
    const allKnownStationIds = new Set<string>([
      ...getCuratedZeroAdStations().map((s) => s.id),
      ...getRadioParadiseStations().map((s) => s.id),
      ...getSoundscapeStations().map((s) => s.id),
    ]);

    expect(DEFAULT_CIRCADIAN_SLOTS.map((s) => s.id)).toEqual(CIRCADIAN_SLOT_IDS);

    for (const slot of DEFAULT_CIRCADIAN_SLOTS) {
      expect(allKnownStationIds.has(slot.stationId), `Missing station ${slot.stationId}`).toBe(
        true,
      );
      expect(slot.startHour).toBeGreaterThanOrEqual(0);
      expect(slot.startHour).toBeLessThanOrEqual(23);
      expect(slot.endHour).toBeGreaterThanOrEqual(0);
      expect(slot.endHour).toBeLessThanOrEqual(23);
      expect(slot.enabled).toBe(true);

      for (const layer of slot.overlayLayers ?? []) {
        expect(VALID_SOUNDSCAPE_IDS.has(layer.id), `Invalid overlay ${layer.id}`).toBe(true);
        expect(layer.gain).toBeGreaterThanOrEqual(0);
        expect(layer.gain).toBeLessThanOrEqual(100);
      }
    }
  });

  it('resolves the active circadian slot across all 24 hours including the 22:00..06:00 overnight wrap', () => {
    const expectedByHour: Record<number, CircadianSlotId> = {
      0: 'night',
      1: 'night',
      2: 'night',
      3: 'night',
      4: 'night',
      5: 'night',
      6: 'morning',
      7: 'morning',
      8: 'morning',
      9: 'morning',
      10: 'focus',
      11: 'focus',
      12: 'focus',
      13: 'focus',
      14: 'focus',
      15: 'focus',
      16: 'focus',
      17: 'focus',
      18: 'evening',
      19: 'evening',
      20: 'evening',
      21: 'evening',
      22: 'night',
      23: 'night',
    };

    for (let hour = 0; hour < 24; hour += 1) {
      const startOfHour = new Date(2026, 11, 10, hour, 0, 0, 0);
      const endOfHour = new Date(2026, 11, 10, hour, 59, 59, 999);

      const activeStart = getActiveCircadianSlot(startOfHour, DEFAULT_CIRCADIAN_SLOTS);
      const activeEnd = getActiveCircadianSlot(endOfHour, DEFAULT_CIRCADIAN_SLOTS);

      expect(activeStart?.id, `hour ${hour}:00`).toBe(expectedByHour[hour]);
      expect(activeEnd?.id, `hour ${hour}:59`).toBe(expectedByHour[hour]);
    }
  });

  it('skips disabled slots cleanly and returns null when no enabled slot covers the hour or date is invalid', () => {
    const slots = sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS).map((slot) =>
      slot.id === 'morning' || slot.id === 'night' ? { ...slot, enabled: false } : slot,
    );

    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 7, 30, 0), slots)).toBeNull();
    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 23, 15, 0), slots)).toBeNull();
    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 2, 45, 0), slots)).toBeNull();

    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 14, 0, 0), slots)?.id).toBe('focus');
    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 19, 30, 0), slots)?.id).toBe('evening');

    // Overlapping fallback when earlier disabled slot is skipped
    const overlapping: CircadianSlotConfig[] = [
      {
        id: 'morning',
        label: 'Morning',
        startHour: 6,
        endHour: 12,
        stationId: 'swiss:jazz',
        enabled: false,
      },
      {
        id: 'focus',
        label: 'Focus',
        startHour: 8,
        endHour: 18,
        stationId: 'swiss:classic',
        enabled: true,
      },
    ];
    expect(getActiveCircadianSlot(new Date(2026, 11, 10, 9, 0, 0), overlapping)?.id).toBe('focus');

    // Invalid Date returns null safely
    expect(getActiveCircadianSlot(new Date('invalid-date'), DEFAULT_CIRCADIAN_SLOTS)).toBeNull();
    expect(isHourInCircadianSlot(8, 8, 8)).toBe(false);
  });

  it('sanitizes malformed, partial, or untrusted slot configurations via sanitizeCircadianSlots', () => {
    expect(sanitizeCircadianSlots(null)).toEqual(DEFAULT_CIRCADIAN_SLOTS);
    expect(sanitizeCircadianSlots(undefined)).toEqual(DEFAULT_CIRCADIAN_SLOTS);
    expect(sanitizeCircadianSlots('corrupted')).toEqual(DEFAULT_CIRCADIAN_SLOTS);

    const raw = [
      {
        id: 'night',
        label: '  Deep Sleep  ',
        startHour: 21.4,
        endHour: 5.2,
        stationId: 'radioparadise:serenity',
        overlayLayers: [
          { id: 'soft-rain', gain: 120 },
          { id: 'soft-rain', gain: 10 },
          { id: 'not-a-soundscape', gain: 50 },
          { id: 'brown-noise', gain: -15 },
        ],
        enabled: true,
      },
      {
        id: 'morning',
        label: '',
        startHour: -10,
        endHour: 99,
        stationId: 'javascript:alert(1)',
        overlayLayers: [],
        enabled: false,
      },
      {
        id: 'focus',
        stationId: 'soundscape:mix',
        overlayLayers: 'binaural-40hz:55,vinyl-crackle:25',
      },
      {
        id: 'unknown-slot',
        startHour: 0,
        endHour: 23,
      },
    ];

    const sanitized = sanitizeCircadianSlots(raw);
    expect(sanitized.map((s) => s.id)).toEqual(['morning', 'focus', 'evening', 'night']);

    // Morning clamped hours, rejected XSS stationId, kept explicit empty overlayLayers & enabled: false
    expect(sanitized[0]).toEqual({
      id: 'morning',
      label: 'Morning',
      startHour: 0,
      endHour: 23,
      stationId: 'swiss:jazz',
      overlayLayers: [],
      enabled: false,
    });

    // Focus rejected soundscape:mix, parsed string overlayLayers, defaulted hours & enabled
    expect(sanitized[1]).toEqual({
      id: 'focus',
      label: 'Focus',
      startHour: 10,
      endHour: 18,
      stationId: 'swiss:classic',
      overlayLayers: [
        { id: 'binaural-40hz', gain: 55 },
        { id: 'vinyl-crackle', gain: 25 },
      ],
      enabled: true,
    });

    // Evening missing from input -> restored from DEFAULT_CIRCADIAN_SLOTS
    expect(sanitized[2]).toEqual(DEFAULT_CIRCADIAN_SLOTS[2]);

    // Night rounded hours, deduped & clamped overlay gains
    expect(sanitized[3]).toEqual({
      id: 'night',
      label: 'Deep Sleep',
      startHour: 21,
      endHour: 5,
      stationId: 'radioparadise:serenity',
      overlayLayers: [
        { id: 'soft-rain', gain: 100 },
        { id: 'brown-noise', gain: 0 },
      ],
      enabled: true,
    });

    expect(isCircadianSlotId('morning')).toBe(true);
    expect(isCircadianSlotId('unknown')).toBe(false);
    expect(formatCircadianHour(6)).toBe('06:00');
    expect(formatCircadianHour(22)).toBe('22:00');
  });
});
