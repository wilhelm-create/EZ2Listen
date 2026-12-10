import { describe, expect, it } from 'vitest';
import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_DIRECT_GAIN,
  CROSSFEED_FEED_GAIN,
  CROSSFEED_LPF_HZ,
  DEFAULT_TUBE_WARMTH_DRIVE,
  buildTubeWarmthCurve,
  computeCrossfeedGains,
} from '../src/index';

describe('dsp-curves', () => {
  it('exports Bauer/Meier headphone crossfeed constants and bit-transparent bypass helper', () => {
    expect(CROSSFEED_LPF_HZ).toBe(700);
    expect(CROSSFEED_DELAY_SEC).toBe(0.00025);
    expect(CROSSFEED_FEED_GAIN).toBe(0.30);
    expect(CROSSFEED_DIRECT_GAIN).toBe(0.78);
    expect(DEFAULT_TUBE_WARMTH_DRIVE).toBeGreaterThan(0);

    expect(computeCrossfeedGains(false)).toEqual({ directGain: 1, feedGain: 0 });
    expect(computeCrossfeedGains(true)).toEqual({
      directGain: CROSSFEED_DIRECT_GAIN,
      feedGain: CROSSFEED_FEED_GAIN,
    });
  });

  it('builds a linear identity curve with zero DC offset when amount is 0', () => {
    const curve = buildTubeWarmthCurve(0, 513);
    expect(curve).toBeInstanceOf(Float32Array);
    expect(curve.length).toBe(513);
    expect(curve[0]).toBeCloseTo(-1, 6);
    expect(curve[256]).toBe(0);
    expect(curve[512]).toBeCloseTo(1, 6);

    for (let i = 0; i < curve.length; i += 1) {
      const expected = (2 * i) / (curve.length - 1) - 1;
      expect(curve[i]).toBeCloseTo(expected, 6);
    }
  });

  it('builds a smooth, monotonic, odd-symmetric, clamped saturation curve when amount > 0', () => {
    const curve = buildTubeWarmthCurve(0.5);
    expect(curve.length).toBe(1024);
    expect(curve[0]).toBeCloseTo(-1, 6);
    expect(curve[curve.length - 1]).toBeCloseTo(1, 6);

    for (let i = 0; i < curve.length; i += 1) {
      const val = curve[i]!;
      expect(val).toBeGreaterThanOrEqual(-1);
      expect(val).toBeLessThanOrEqual(1);
      expect(val).toBeCloseTo(-curve[curve.length - 1 - i]!, 5);
      if (i > 0) {
        expect(val).toBeGreaterThan(curve[i - 1]!);
      }
    }

    // Mid-positive region should exhibit soft-clipping gain above linear y = x
    const oddCurve = buildTubeWarmthCurve(0.8, 1025);
    expect(oddCurve[512]).toBe(0);
    const threeQuarterIdx = Math.floor(1024 * 0.75); // x = 0.5
    expect(oddCurve[threeQuarterIdx]!).toBeGreaterThan(0.5);
    expect(oddCurve[threeQuarterIdx]!).toBeLessThan(1);
  });

  it('handles out-of-range and non-finite inputs safely', () => {
    const nanCurve = buildTubeWarmthCurve(Number.NaN, 128);
    expect(nanCurve.length).toBe(128);
    expect(nanCurve[0]).toBeCloseTo(-1, 6);
    expect(nanCurve[127]).toBeCloseTo(1, 6);

    const clampedHigh = buildTubeWarmthCurve(5, 65);
    const maxCurve = buildTubeWarmthCurve(1, 65);
    expect(Array.from(clampedHigh)).toEqual(Array.from(maxCurve));
  });
});
