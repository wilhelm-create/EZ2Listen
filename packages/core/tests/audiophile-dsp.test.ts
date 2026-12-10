import { describe, expect, it } from 'vitest';
import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_DIRECT_GAIN,
  CROSSFEED_FEED_GAIN,
  CROSSFEED_LPF_HZ,
  CROSSFEED_PRESETS,
  DEFAULT_TUBE_WARMTH_DRIVE,
  MAX_CROSSFEED_DELAY_SEC,
  MAX_CROSSFEED_LPF_HZ,
  MAX_SHELF_GAIN_DB,
  MIN_CROSSFEED_DELAY_SEC,
  MIN_CROSSFEED_LPF_HZ,
  MIN_SHELF_GAIN_DB,
  STUDIO_CROSSFEED_DELAY_SEC,
  STUDIO_CROSSFEED_DIRECT_GAIN,
  STUDIO_CROSSFEED_FEED_GAIN,
  STUDIO_CROSSFEED_LPF_HZ,
  TAPE_AIR_WARMTH_DRIVE,
  WARMTH_MODES,
  buildWarmthTransferCurve,
  computeCrossfeedPresetParams,
  computeWarmthDspParams,
  crossfeedPresetFromLegacyBoolean,
  isCrossfeedPreset,
  isWarmthMode,
  normalizeCrossfeedGains,
  resolveAudiophileDspProfile,
  resolveCrossfeedPreset,
  resolveWarmthMode,
  warmthModeFromLegacyBoolean,
  type CrossfeedPreset,
  type WarmthMode,
} from '../src/index';

describe('audiophile-dsp pure calculators', () => {
  it('validates crossfeed presets and warmth modes strictly', () => {
    expect(CROSSFEED_PRESETS).toEqual(['off', 'natural', 'studio']);
    expect(WARMTH_MODES).toEqual(['off', 'tube-warmth', 'tape-air']);

    for (const preset of CROSSFEED_PRESETS) {
      expect(isCrossfeedPreset(preset)).toBe(true);
    }
    expect(isCrossfeedPreset('wide')).toBe(false);
    expect(isCrossfeedPreset(null)).toBe(false);
    expect(isCrossfeedPreset(123)).toBe(false);

    for (const mode of WARMTH_MODES) {
      expect(isWarmthMode(mode)).toBe(true);
    }
    expect(isWarmthMode('vinyl')).toBe(false);
    expect(isWarmthMode(undefined)).toBe(false);
    expect(isWarmthMode(true)).toBe(false);
  });

  it('normalizes crossfeed gains to guarantee zero-clipping RMS <= 1 and clamps bad inputs', () => {
    const safe = normalizeCrossfeedGains(0.78, 0.30);
    expect(safe.directGain).toBeCloseTo(0.78, 6);
    expect(safe.feedGain).toBeCloseTo(0.30, 6);
    expect(safe.rmsGain).toBeLessThanOrEqual(1);

    // Over-unity combination must be scaled down so Math.hypot(direct, feed) <= 1
    const hot = normalizeCrossfeedGains(0.95, 0.75);
    expect(hot.rmsGain).toBeLessThanOrEqual(1 + 1e-12);
    expect(Math.hypot(hot.directGain, hot.feedGain)).toBeLessThanOrEqual(1 + 1e-12);
    expect(hot.directGain).toBeGreaterThan(hot.feedGain);

    // NaN / Infinity / negative clamping
    const nanInput = normalizeCrossfeedGains(Number.NaN, Number.POSITIVE_INFINITY);
    expect(nanInput.directGain).toBe(1);
    expect(nanInput.feedGain).toBe(0);
    expect(nanInput.rmsGain).toBe(1);

    const negInput = normalizeCrossfeedGains(-0.5, -0.2);
    expect(negInput.directGain).toBe(0);
    expect(negInput.feedGain).toBe(0);
    expect(negInput.rmsGain).toBe(0);
  });

  it('computes exact preset parameters for off, natural, and studio crossfeed', () => {
    const off = computeCrossfeedPresetParams('off');
    expect(off).toEqual({
      preset: 'off',
      enabled: false,
      delaySec: 0,
      lpfHz: CROSSFEED_LPF_HZ,
      directGain: 1,
      feedGain: 0,
      rmsGain: 1,
    });

    const natural = computeCrossfeedPresetParams('natural');
    expect(natural.enabled).toBe(true);
    expect(natural.delaySec).toBe(CROSSFEED_DELAY_SEC);
    expect(natural.lpfHz).toBe(CROSSFEED_LPF_HZ);
    expect(natural.directGain).toBeCloseTo(CROSSFEED_DIRECT_GAIN, 6);
    expect(natural.feedGain).toBeCloseTo(CROSSFEED_FEED_GAIN, 6);
    expect(natural.rmsGain).toBeLessThanOrEqual(1);

    const studio = computeCrossfeedPresetParams('studio');
    expect(studio.enabled).toBe(true);
    expect(studio.delaySec).toBe(STUDIO_CROSSFEED_DELAY_SEC);
    expect(studio.lpfHz).toBe(STUDIO_CROSSFEED_LPF_HZ);
    expect(studio.directGain).toBeCloseTo(STUDIO_CROSSFEED_DIRECT_GAIN, 6);
    expect(studio.feedGain).toBeCloseTo(STUDIO_CROSSFEED_FEED_GAIN, 6);
    expect(studio.rmsGain).toBeLessThanOrEqual(1);
    expect(studio.delaySec).toBeLessThan(natural.delaySec);
    expect(studio.lpfHz).toBeGreaterThan(natural.lpfHz);
    expect(studio.feedGain).toBeLessThan(natural.feedGain);

    // Bounds verification across all presets
    for (const preset of CROSSFEED_PRESETS) {
      const p = computeCrossfeedPresetParams(preset);
      expect(p.delaySec).toBeGreaterThanOrEqual(MIN_CROSSFEED_DELAY_SEC);
      expect(p.delaySec).toBeLessThanOrEqual(MAX_CROSSFEED_DELAY_SEC);
      expect(p.lpfHz).toBeGreaterThanOrEqual(MIN_CROSSFEED_LPF_HZ);
      expect(p.lpfHz).toBeLessThanOrEqual(MAX_CROSSFEED_LPF_HZ);
      expect(Math.hypot(p.directGain, p.feedGain)).toBeLessThanOrEqual(1 + 1e-12);
    }
  });

  it('handles intensityOverride and invalid preset names safely', () => {
    const halfNatural = computeCrossfeedPresetParams('natural', 0.5);
    expect(halfNatural.enabled).toBe(true);
    expect(halfNatural.delaySec).toBeCloseTo(CROSSFEED_DELAY_SEC * 0.5, 8);
    expect(halfNatural.feedGain).toBeCloseTo(CROSSFEED_FEED_GAIN * 0.5, 6);
    expect(halfNatural.rmsGain).toBeLessThanOrEqual(1);

    const zeroNatural = computeCrossfeedPresetParams('natural', 0);
    expect(zeroNatural.enabled).toBe(false);
    expect(zeroNatural.directGain).toBe(1);
    expect(zeroNatural.feedGain).toBe(0);
    expect(zeroNatural.delaySec).toBe(0);

    // Out-of-range intensity clamps to [0, 1]
    const overClamped = computeCrossfeedPresetParams('studio', 5);
    expect(overClamped).toEqual(computeCrossfeedPresetParams('studio', 1));

    const underClamped = computeCrossfeedPresetParams('studio', -2);
    expect(underClamped.enabled).toBe(false);
    expect(underClamped.feedGain).toBe(0);

    // NaN intensity falls back to full preset (1)
    const nanIntensity = computeCrossfeedPresetParams('natural', Number.NaN);
    expect(nanIntensity).toEqual(computeCrossfeedPresetParams('natural'));

    // Invalid preset falls back to 'off'
    const invalid = computeCrossfeedPresetParams('unknown' as CrossfeedPreset);
    expect(invalid.preset).toBe('off');
    expect(invalid.enabled).toBe(false);
  });

  it('computes warmth DSP parameters and shelving EQ targets within safe bounds', () => {
    const off = computeWarmthDspParams('off');
    expect(off.enabled).toBe(false);
    expect(off.drive).toBe(0);
    expect(off.oversample).toBe('none');
    expect(off.lowShelf.gainDb).toBe(0);
    expect(off.highShelf.gainDb).toBe(0);

    const tube = computeWarmthDspParams('tube-warmth');
    expect(tube.enabled).toBe(true);
    expect(tube.drive).toBe(DEFAULT_TUBE_WARMTH_DRIVE);
    expect(tube.oversample).toBe('2x');
    expect(tube.lowShelf).toEqual({ type: 'lowshelf', frequencyHz: 110, gainDb: 1.5 });
    expect(tube.highShelf).toEqual({ type: 'highshelf', frequencyHz: 9500, gainDb: -0.8 });

    const tape = computeWarmthDspParams('tape-air');
    expect(tape.enabled).toBe(true);
    expect(tape.drive).toBe(TAPE_AIR_WARMTH_DRIVE);
    expect(tape.oversample).toBe('2x');
    expect(tape.lowShelf).toEqual({ type: 'lowshelf', frequencyHz: 95, gainDb: 1.0 });
    expect(tape.highShelf).toEqual({ type: 'highshelf', frequencyHz: 11500, gainDb: 1.8 });

    for (const mode of WARMTH_MODES) {
      const w = computeWarmthDspParams(mode);
      expect(w.drive).toBeGreaterThanOrEqual(0);
      expect(w.drive).toBeLessThanOrEqual(1);
      expect(w.lowShelf.gainDb).toBeGreaterThanOrEqual(MIN_SHELF_GAIN_DB);
      expect(w.lowShelf.gainDb).toBeLessThanOrEqual(MAX_SHELF_GAIN_DB);
      expect(w.highShelf.gainDb).toBeGreaterThanOrEqual(MIN_SHELF_GAIN_DB);
      expect(w.highShelf.gainDb).toBeLessThanOrEqual(MAX_SHELF_GAIN_DB);
    }

    const invalid = computeWarmthDspParams('invalid' as WarmthMode);
    expect(invalid.mode).toBe('off');
    expect(invalid.enabled).toBe(false);
  });

  it('builds odd-symmetric bounded warmth transfer curves and returns null when off', () => {
    expect(buildWarmthTransferCurve('off')).toBeNull();

    for (const mode of ['tube-warmth', 'tape-air'] as const) {
      const curve = buildWarmthTransferCurve(mode, 1025);
      expect(curve).toBeInstanceOf(Float32Array);
      expect(curve?.length).toBe(1025);
      if (!curve) continue;

      // Zero DC offset at midpoint
      expect(curve[512]).toBeCloseTo(0, 6);
      // Endpoints normalized to [-1, 1]
      expect(curve[0]).toBeCloseTo(-1, 6);
      expect(curve[1024]).toBeCloseTo(1, 6);

      // Odd symmetry & monotonic non-decreasing within [-1, 1]
      for (let i = 0; i < 512; i += 1) {
        const left = curve[i]!;
        const right = curve[1024 - i]!;
        expect(left).toBeCloseTo(-right, 5);
        expect(left).toBeGreaterThanOrEqual(-1);
        expect(right).toBeLessThanOrEqual(1);
      }
      for (let i = 1; i < curve.length; i += 1) {
        expect(curve[i]!).toBeGreaterThanOrEqual(curve[i - 1]! - 1e-6);
      }
    }
  });

  it('resolves combined audiophile profiles and migrates legacy boolean flags', () => {
    const idle = resolveAudiophileDspProfile('off', 'off');
    expect(idle.anyActive).toBe(false);

    const active = resolveAudiophileDspProfile('studio', 'tape-air');
    expect(active.anyActive).toBe(true);
    expect(active.crossfeed.preset).toBe('studio');
    expect(active.warmth.mode).toBe('tape-air');

    expect(crossfeedPresetFromLegacyBoolean(true)).toBe('natural');
    expect(crossfeedPresetFromLegacyBoolean(false)).toBe('off');
    expect(crossfeedPresetFromLegacyBoolean(undefined)).toBe('off');

    expect(warmthModeFromLegacyBoolean(true)).toBe('tube-warmth');
    expect(warmthModeFromLegacyBoolean(false)).toBe('off');
    expect(warmthModeFromLegacyBoolean(null)).toBe('off');

    expect(resolveCrossfeedPreset('studio', false)).toBe('studio');
    expect(resolveCrossfeedPreset(undefined, true)).toBe('natural');
    expect(resolveCrossfeedPreset('invalid', true)).toBe('natural');
    expect(resolveCrossfeedPreset(undefined, false)).toBe('off');

    expect(resolveWarmthMode('tape-air', false)).toBe('tape-air');
    expect(resolveWarmthMode(undefined, true)).toBe('tube-warmth');
    expect(resolveWarmthMode('invalid', true)).toBe('tube-warmth');
    expect(resolveWarmthMode(undefined, false)).toBe('off');
  });
});
