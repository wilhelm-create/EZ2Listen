export const CROSSFEED_LPF_HZ = 700;
export const CROSSFEED_DELAY_SEC = 0.00025;
export const CROSSFEED_FEED_GAIN = 0.30;
export const CROSSFEED_DIRECT_GAIN = 0.78;
export const DEFAULT_TUBE_WARMTH_DRIVE = 0.35;

export interface CrossfeedGains {
  directGain: number;
  feedGain: number;
}

/**
 * Computes Bauer/Meier headphone crossfeed direct and cross-feed linear gains.
 * When disabled, returns unity direct gain (1) and zero feed gain (0) for bit-transparent bypass.
 */
export function computeCrossfeedGains(enabled: boolean): CrossfeedGains {
  if (!enabled) {
    return { directGain: 1, feedGain: 0 };
  }
  return {
    directGain: CROSSFEED_DIRECT_GAIN,
    feedGain: CROSSFEED_FEED_GAIN,
  };
}

/**
 * Builds a smooth, monotonic, zero-DC-offset soft-clipping transfer curve in [-1, 1]
 * for a Web Audio WaveShaperNode.
 *
 * - When `amount <= 0` (or non-finite), returns a linear identity curve `[-1, 1]`.
 * - When `amount > 0`, applies normalized hyperbolic tangent saturation (`tanh(k * x) / tanh(k)`),
 *   preserving odd symmetry (`f(-x) = -f(x)`), `f(0) = 0`, and `f(±1) = ±1`.
 */
export function buildTubeWarmthCurve(
  amount: number,
  samples = 1024,
): Float32Array<ArrayBuffer> {
  const count = Number.isFinite(samples) ? Math.max(3, Math.floor(samples)) : 1024;
  const buffer = new ArrayBuffer(count * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  const driveAmount = Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : 0;

  if (driveAmount === 0) {
    for (let i = 0; i < count; i += 1) {
      curve[i] = (2 * i) / (count - 1) - 1;
    }
    return curve;
  }

  const k = 1 + driveAmount * 3;
  const norm = Math.tanh(k);

  for (let i = 0; i < count; i += 1) {
    const x = (2 * i) / (count - 1) - 1;
    const y = Math.tanh(k * x) / norm;
    curve[i] = Math.max(-1, Math.min(1, y));
  }

  return curve;
}
