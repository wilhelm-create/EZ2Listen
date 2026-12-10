import { describe, expect, it } from 'vitest';
import {
  CIRCADIAN_SCHEDULE_BLOCK_IDS,
  DEFAULT_CIRCADIAN_CROSSFADE_MS,
  DEFAULT_CIRCADIAN_SCHEDULE,
  DEFAULT_CIRCADIAN_SLOTS,
  VALID_SOUNDSCAPE_IDS,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  isCircadianScheduleBlockId,
  normalizeCircadianBlockOrSlotId,
  parseCircadianDeepLink,
  resolveActiveCircadianSlot,
  resolveCircadianManualOverride,
  sanitizeCircadianSchedule,
  scheduleBlockIdToSlotId,
  slotIdToScheduleBlockId,
  type CircadianScheduleConfig,
} from '../src';

describe('Circadian Schedule Resolver (@ez2listen/core/circadian-schedule)', () => {
  it('defines the 4 daily mood blocks and maps cleanly between daytime and focus', () => {
    expect(CIRCADIAN_SCHEDULE_BLOCK_IDS).toEqual(['morning', 'daytime', 'evening', 'night']);
    expect(isCircadianScheduleBlockId('daytime')).toBe(true);
    expect(isCircadianScheduleBlockId('focus')).toBe(false);

    expect(slotIdToScheduleBlockId('morning')).toBe('morning');
    expect(slotIdToScheduleBlockId('focus')).toBe('daytime');
    expect(slotIdToScheduleBlockId('evening')).toBe('evening');
    expect(slotIdToScheduleBlockId('night')).toBe('night');

    expect(scheduleBlockIdToSlotId('daytime')).toBe('focus');
    expect(scheduleBlockIdToSlotId('night')).toBe('night');

    expect(normalizeCircadianBlockOrSlotId('daytime')).toBe('focus');
    expect(normalizeCircadianBlockOrSlotId('focus')).toBe('focus');
    expect(normalizeCircadianBlockOrSlotId('morning')).toBe('morning');
    expect(normalizeCircadianBlockOrSlotId('invalid')).toBeNull();
  });

  it('has valid station IDs and soundscape overlay IDs in DEFAULT_CIRCADIAN_SCHEDULE', () => {
    const knownStationIds = new Set<string>([
      ...getCuratedZeroAdStations().map((s) => s.id),
      ...getRadioParadiseStations().map((s) => s.id),
      ...getSoundscapeStations().map((s) => s.id),
    ]);

    expect(DEFAULT_CIRCADIAN_SCHEDULE.enabled).toBe(false);
    expect(DEFAULT_CIRCADIAN_SCHEDULE.crossfadeMs).toBe(DEFAULT_CIRCADIAN_CROSSFADE_MS);
    expect(DEFAULT_CIRCADIAN_SCHEDULE.slots).toEqual(DEFAULT_CIRCADIAN_SLOTS);

    for (const slot of DEFAULT_CIRCADIAN_SCHEDULE.slots) {
      expect(knownStationIds.has(slot.stationId)).toBe(true);
      for (const layer of slot.overlayLayers ?? []) {
        expect(VALID_SOUNDSCAPE_IDS.has(layer.id)).toBe(true);
      }
    }
  });

  it('resolves all 4 daily mood blocks including 22:00-06:00 overnight wrap', () => {
    const schedule: CircadianScheduleConfig = {
      ...DEFAULT_CIRCADIAN_SCHEDULE,
      enabled: true,
    };

    const morningRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 7, 30, 0), schedule);
    expect(morningRes.slotId).toBe('morning');
    expect(morningRes.blockId).toBe('morning');
    expect(morningRes.shouldTransition).toBe(true);
    expect(morningRes.reason).toBe('transition');

    const daytimeRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 14, 0, 0), schedule);
    expect(daytimeRes.slotId).toBe('focus');
    expect(daytimeRes.blockId).toBe('daytime');
    expect(daytimeRes.shouldTransition).toBe(true);

    const eveningRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 19, 15, 0), schedule);
    expect(eveningRes.slotId).toBe('evening');
    expect(eveningRes.blockId).toBe('evening');
    expect(eveningRes.shouldTransition).toBe(true);

    const nightLateRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 23, 0, 0), schedule);
    expect(nightLateRes.slotId).toBe('night');
    expect(nightLateRes.blockId).toBe('night');
    expect(nightLateRes.shouldTransition).toBe(true);

    const nightEarlyRes = resolveActiveCircadianSlot(new Date(2026, 11, 11, 3, 45, 0), schedule);
    expect(nightEarlyRes.slotId).toBe('night');
    expect(nightEarlyRes.blockId).toBe('night');
    expect(nightEarlyRes.shouldTransition).toBe(true);
  });

  it('handles custom hour windows, overnight custom wrap, gap hours, disabled slots, enabled: false, and invalid Date', () => {
    const invalidRes = resolveActiveCircadianSlot(new Date('invalid'), {
      ...DEFAULT_CIRCADIAN_SCHEDULE,
      enabled: true,
    });
    expect(invalidRes.activeSlot).toBeNull();
    expect(invalidRes.shouldTransition).toBe(false);
    expect(invalidRes.reason).toBe('invalid-date');

    const disabledRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 8, 0, 0), {
      ...DEFAULT_CIRCADIAN_SCHEDULE,
      enabled: false,
    });
    expect(disabledRes.activeSlot).toBeNull();
    expect(disabledRes.shouldTransition).toBe(false);
    expect(disabledRes.reason).toBe('schedule-disabled');

    const customSchedule = sanitizeCircadianSchedule({
      enabled: true,
      crossfadeMs: 2500,
      slots: [
        { id: 'morning', startHour: 6, endHour: 9, stationId: 'swiss:jazz', enabled: true },
        { id: 'daytime', startHour: 11, endHour: 17, stationId: 'swiss:classic', enabled: true },
        { id: 'evening', startHour: 17, endHour: 21, stationId: 'fip:live', enabled: false },
        { id: 'night', startHour: 23, endHour: 5, stationId: 'radioparadise:serenity', enabled: true },
      ],
    });

    // Gap hour at 10:00 (between morning 06-09 and daytime 11-17)
    const gapRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 10, 0, 0), customSchedule);
    expect(gapRes.activeSlot).toBeNull();
    expect(gapRes.shouldTransition).toBe(false);
    expect(gapRes.reason).toBe('no-active-slot');

    // Disabled slot at 19:00
    const disabledSlotRes = resolveActiveCircadianSlot(
      new Date(2026, 11, 10, 19, 0, 0),
      customSchedule,
    );
    expect(disabledSlotRes.activeSlot).toBeNull();
    expect(disabledSlotRes.reason).toBe('no-active-slot');

    // Daytime alias mapped to focus
    const daytimeRes = resolveActiveCircadianSlot(new Date(2026, 11, 10, 13, 0, 0), customSchedule);
    expect(daytimeRes.slotId).toBe('focus');
    expect(daytimeRes.blockId).toBe('daytime');
    expect(daytimeRes.crossfadeMs).toBe(2500);

    // Custom overnight wrap 23:00-05:00
    const customNightRes = resolveActiveCircadianSlot(
      new Date(2026, 11, 11, 4, 30, 0),
      customSchedule,
    );
    expect(customNightRes.slotId).toBe('night');
    expect(customNightRes.activeSlot?.stationId).toBe('radioparadise:serenity');
  });

  it('prevents thrashing on repeated ticks inside the same slot', () => {
    const schedule: CircadianScheduleConfig = {
      ...DEFAULT_CIRCADIAN_SCHEDULE,
      enabled: true,
    };

    const firstTick = resolveActiveCircadianSlot(new Date(2026, 11, 10, 7, 0, 0), schedule, {
      lastAppliedSlotId: null,
      pausedSlotId: null,
      fallbackCrossfadeMs: 0,
    });
    expect(firstTick.shouldTransition).toBe(true);
    expect(firstTick.nextAppliedSlotId).toBe('morning');
    expect(firstTick.crossfadeMs).toBe(DEFAULT_CIRCADIAN_CROSSFADE_MS);

    const secondTick = resolveActiveCircadianSlot(new Date(2026, 11, 10, 8, 45, 0), schedule, {
      lastAppliedSlotId: firstTick.nextAppliedSlotId,
      pausedSlotId: firstTick.nextPausedSlotId,
      fallbackCrossfadeMs: 3000,
    });
    expect(secondTick.shouldTransition).toBe(false);
    expect(secondTick.reason).toBe('already-applied');
    expect(secondTick.nextAppliedSlotId).toBe('morning');
    expect(secondTick.crossfadeMs).toBe(3000);
  });

  it('suppresses transitions during manual override and automatically clears on next slot boundary', () => {
    const schedule: CircadianScheduleConfig = {
      ...DEFAULT_CIRCADIAN_SCHEDULE,
      enabled: true,
    };

    // User manually picks a different station during morning (08:00)
    const manualOverride = resolveCircadianManualOverride(
      new Date(2026, 11, 10, 8, 0, 0),
      schedule,
      'radioparadise:rock',
      { currentLastAppliedSlotId: 'morning' },
    );
    expect(manualOverride.isOverride).toBe(true);
    expect(manualOverride.matchesActiveSlotStation).toBe(false);
    expect(manualOverride.nextPausedSlotId).toBe('morning');
    expect(manualOverride.blockId).toBe('morning');

    // Subsequent tick at 09:30 (still morning) is suppressed
    const suppressedTick = resolveActiveCircadianSlot(new Date(2026, 11, 10, 9, 30, 0), schedule, {
      lastAppliedSlotId: manualOverride.nextLastAppliedSlotId,
      pausedSlotId: manualOverride.nextPausedSlotId,
    });
    expect(suppressedTick.shouldTransition).toBe(false);
    expect(suppressedTick.isSuppressedByOverride).toBe(true);
    expect(suppressedTick.nextPausedSlotId).toBe('morning');
    expect(suppressedTick.reason).toBe('suppressed-by-override');

    // Crossing into focus/daytime at 10:00 clears pause and transitions
    const boundaryTick = resolveActiveCircadianSlot(new Date(2026, 11, 10, 10, 0, 0), schedule, {
      lastAppliedSlotId: suppressedTick.nextAppliedSlotId,
      pausedSlotId: suppressedTick.nextPausedSlotId,
    });
    expect(boundaryTick.shouldTransition).toBe(true);
    expect(boundaryTick.isSuppressedByOverride).toBe(false);
    expect(boundaryTick.nextPausedSlotId).toBeNull();
    expect(boundaryTick.nextAppliedSlotId).toBe('focus');
    expect(boundaryTick.blockId).toBe('daytime');
    expect(boundaryTick.reason).toBe('transition');

    // Picking the active slot station manually resumes auto-mood without override
    const resumePick = resolveCircadianManualOverride(
      new Date(2026, 11, 10, 11, 0, 0),
      schedule,
      'swiss:classic',
      { currentPausedSlotId: 'focus' },
    );
    expect(resumePick.isOverride).toBe(false);
    expect(resumePick.matchesActiveSlotStation).toBe(true);
    expect(resumePick.nextPausedSlotId).toBeNull();
    expect(resumePick.nextLastAppliedSlotId).toBe('focus');
  });

  it('parses ?circadian=1, ?circadian=auto, ?circadian=on deep-links safely', () => {
    expect(parseCircadianDeepLink('1')).toEqual({ enabled: true, openModal: true, mode: 'auto' });
    expect(parseCircadianDeepLink('auto')).toEqual({ enabled: true, openModal: true, mode: 'auto' });
    expect(parseCircadianDeepLink('ON')).toEqual({ enabled: true, openModal: true, mode: 'auto' });
    expect(parseCircadianDeepLink('  true ')).toEqual({
      enabled: true,
      openModal: true,
      mode: 'auto',
    });

    expect(parseCircadianDeepLink('0')).toEqual({ enabled: false, openModal: false, mode: null });
    expect(parseCircadianDeepLink('off')).toEqual({ enabled: false, openModal: false, mode: null });
    expect(parseCircadianDeepLink('')).toEqual({ enabled: false, openModal: false, mode: null });
    expect(parseCircadianDeepLink(null)).toEqual({ enabled: false, openModal: false, mode: null });
    expect(parseCircadianDeepLink(undefined)).toEqual({
      enabled: false,
      openModal: false,
      mode: null,
    });
  });
});
