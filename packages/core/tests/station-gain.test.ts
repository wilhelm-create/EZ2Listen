import { describe, expect, it } from 'vitest';
import {
  CROSSFADE_DURATION_OPTIONS_MS,
  CROSSFADE_DURATION_OPTIONS_SECONDS,
  DEFAULT_STATION_GAIN_DB,
  MAX_CROSSFADE_MS,
  MAX_STATION_GAIN_DB,
  MAX_STATION_GAIN_MEMORY_ENTRIES,
  MIN_STATION_GAIN_DB,
  STATION_GAIN_STEP_DB,
  clampCrossfadeMs,
  clampStationGainDb,
  computeCrossfadeEnvelope,
  crossfadeMsToSeconds,
  crossfadeSecondsToMs,
  gainDbToLinearMultiplier,
  getStationGainDb,
  interpolateCrossfadeStep,
  removeStationGainMemory,
  sanitizeStationGainMemoryMap,
  upsertStationGainMemory,
} from '../src/index';

describe('station-gain helpers', () => {
  it('exposes expected constants and crossfade duration presets', () => {
    expect(MIN_STATION_GAIN_DB).toBe(-12);
    expect(MAX_STATION_GAIN_DB).toBe(6);
    expect(DEFAULT_STATION_GAIN_DB).toBe(0);
    expect(STATION_GAIN_STEP_DB).toBe(0.5);
    expect(MAX_STATION_GAIN_MEMORY_ENTRIES).toBe(200);
    expect(MAX_CROSSFADE_MS).toBe(5000);
    expect(CROSSFADE_DURATION_OPTIONS_SECONDS).toEqual([0, 1.5, 3, 5]);
    expect(CROSSFADE_DURATION_OPTIONS_MS).toEqual([0, 1500, 3000, 5000]);
  });

  it('clamps per-station gain dB to [-12, +6], snaps to 0.5 dB steps, and normalizes -0', () => {
    expect(clampStationGainDb(-24)).toBe(-12);
    expect(clampStationGainDb(18)).toBe(6);
    expect(clampStationGainDb(2.26)).toBe(2.5);
    expect(clampStationGainDb(-3.74)).toBe(-3.5);
    expect(clampStationGainDb(Number.NaN)).toBe(0);
    expect(clampStationGainDb(Number.POSITIVE_INFINITY)).toBe(0);
    expect(Object.is(clampStationGainDb(-0.1), 0)).toBe(true);
    expect(Object.is(clampStationGainDb(-0), 0)).toBe(true);
  });

  it('converts clamped dB offsets to linear multipliers', () => {
    expect(gainDbToLinearMultiplier(0)).toBe(1);
    expect(gainDbToLinearMultiplier(-6)).toBeCloseTo(10 ** (-6 / 20), 6);
    expect(gainDbToLinearMultiplier(6)).toBeCloseTo(10 ** (6 / 20), 6);
    expect(gainDbToLinearMultiplier(-100)).toBeCloseTo(10 ** (-12 / 20), 6);
    expect(gainDbToLinearMultiplier(100)).toBeCloseTo(10 ** (6 / 20), 6);
    expect(gainDbToLinearMultiplier(Number.NaN)).toBe(1);
  });

  it('clamps and converts crossfade durations between seconds and milliseconds', () => {
    expect(clampCrossfadeMs(-500)).toBe(0);
    expect(clampCrossfadeMs(1500)).toBe(1500);
    expect(clampCrossfadeMs(9000)).toBe(5000);
    expect(clampCrossfadeMs(Number.NaN)).toBe(0);
    expect(Object.is(clampCrossfadeMs(-0), 0)).toBe(true);

    expect(crossfadeSecondsToMs(0)).toBe(0);
    expect(crossfadeSecondsToMs(1.5)).toBe(1500);
    expect(crossfadeSecondsToMs(3)).toBe(3000);
    expect(crossfadeSecondsToMs(5)).toBe(5000);
    expect(crossfadeSecondsToMs(10)).toBe(5000);
    expect(crossfadeSecondsToMs(Number.NaN)).toBe(0);

    expect(crossfadeMsToSeconds(1500)).toBe(1.5);
    expect(crossfadeMsToSeconds(3000)).toBe(3);
    expect(crossfadeMsToSeconds(9999)).toBe(5);
  });

  it('manages StationGainMemoryMap with LRU eviction, recency refresh, and removal', () => {
    let map = {};
    expect(getStationGainDb(map, 'missing')).toBe(0);

    for (let i = 0; i < 205; i += 1) {
      map = upsertStationGainMemory(map, `station-${i}`, -3);
    }

    const keys = Object.keys(map);
    expect(keys.length).toBe(200);
    expect(getStationGainDb(map, 'station-0')).toBe(0);
    expect(getStationGainDb(map, 'station-4')).toBe(0);
    expect(getStationGainDb(map, 'station-5')).toBe(-3);
    expect(getStationGainDb(map, 'station-204')).toBe(-3);

    // Updating station-5 refreshes its recency so station-6 is evicted next
    map = upsertStationGainMemory(map, 'station-5', 2.4);
    map = upsertStationGainMemory(map, 'station-205', -1.5);

    expect(Object.keys(map).length).toBe(200);
    expect(getStationGainDb(map, 'station-5')).toBe(2.5);
    expect(getStationGainDb(map, 'station-6')).toBe(0);
    expect(getStationGainDb(map, 'station-205')).toBe(-1.5);

    const afterRemove = removeStationGainMemory(map, 'station-5');
    expect(Object.keys(afterRemove).length).toBe(199);
    expect(getStationGainDb(afterRemove, 'station-5')).toBe(0);
    expect(removeStationGainMemory(afterRemove, 'nonexistent')).toBe(afterRemove);
  });

  it('sanitizes untrusted StationGainMemoryMap payloads and enforces bounds', () => {
    expect(sanitizeStationGainMemoryMap(null)).toEqual({});
    expect(sanitizeStationGainMemoryMap('bad')).toEqual({});
    expect(sanitizeStationGainMemoryMap([1, 2, 3])).toEqual({});

    const sanitized = sanitizeStationGainMemoryMap(
      {
        '': 3,
        a: -25,
        b: Number.NaN,
        c: 'loud',
        d: 4.2,
        e: 10,
      },
      2,
    );

    expect(sanitized).toEqual({
      d: 4,
      e: 6,
    });
  });

  it('computes equal-power and linear crossfade envelopes and step interpolation', () => {
    expect(computeCrossfadeEnvelope(0, 'equal-power')).toEqual({
      progress: 0,
      fadeOutGain: 1,
      fadeInGain: 0,
    });
    expect(computeCrossfadeEnvelope(1, 'equal-power')).toEqual({
      progress: 1,
      fadeOutGain: 0,
      fadeInGain: 1,
    });

    const eqMid = computeCrossfadeEnvelope(0.5, 'equal-power');
    expect(eqMid.progress).toBe(0.5);
    expect(eqMid.fadeOutGain).toBeCloseTo(Math.SQRT1_2, 6);
    expect(eqMid.fadeInGain).toBeCloseTo(Math.SQRT1_2, 6);
    expect(eqMid.fadeOutGain ** 2 + eqMid.fadeInGain ** 2).toBeCloseTo(1, 6);

    const linMid = computeCrossfadeEnvelope(0.25, 'linear');
    expect(linMid.progress).toBe(0.25);
    expect(linMid.fadeOutGain).toBe(0.75);
    expect(linMid.fadeInGain).toBe(0.25);

    expect(interpolateCrossfadeStep(500, 0)).toEqual({
      progress: 1,
      fadeOutGain: 0,
      fadeInGain: 1,
    });
    expect(interpolateCrossfadeStep(-100, 3000)).toEqual({
      progress: 0,
      fadeOutGain: 1,
      fadeInGain: 0,
    });
    const stepMid = interpolateCrossfadeStep(1500, 3000, 'equal-power');
    expect(stepMid.progress).toBe(0.5);
    expect(stepMid.fadeInGain).toBeCloseTo(Math.SQRT1_2, 6);
  });
});
