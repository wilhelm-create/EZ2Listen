export const GENERATIVE_WORKLET_PROCESSOR_NAME = 'ez2listen-generative-synth';

/**
 * Self-contained ES2020 AudioWorkletProcessor source string for all four 0-MB
 * generative music engines (`gen-eno-ambient`, `gen-lofi-rhodes`,
 * `gen-deep-space`, `gen-singing-bowls`).
 *
 * Intentionally kept as a raw JS string (never `fn.toString()`) so bundlers
 * (SWC/Next.js/esbuild/Electron) cannot inject helper references that do not
 * exist inside `AudioWorkletGlobalScope`.
 *
 * Designed for ultra-low CPU on throttled mobile LITTLE cores (zero per-sample
 * transcendentals, zero per-quantum allocations, built-in zero-thread stereo
 * Freeverb/Schroeder reverb, denormal flushing, and smooth soft limiting).
 */
export const GENERATIVE_WORKLET_MODULE_SOURCE = `
(function () {
  var TWO_PI = Math.PI * 2;
  var HALF_PI = Math.PI * 0.5;
  var SINE_SIZE = 4096;
  var SINE_TABLE = new Float64Array(SINE_SIZE + 1);
  for (var si = 0; si < SINE_SIZE; si += 1) {
    SINE_TABLE[si] = Math.sin((si / SINE_SIZE) * TWO_PI);
  }
  SINE_TABLE[SINE_SIZE] = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function flushDenormal(v) {
    return v > -1e-20 && v < 1e-20 ? 0 : v;
  }

  // Linear-interpolated sine LUT for normalized phase p in [0, 1)
  function fastSin01(p) {
    if (p < 0 || p >= 1) {
      p -= Math.floor(p);
      if (p >= 1) p = 0;
    }
    var x = p * SINE_SIZE;
    var idx = x | 0;
    var frac = x - idx;
    var s0 = SINE_TABLE[idx];
    return s0 + frac * (SINE_TABLE[idx + 1] - s0);
  }

  // Triangle & sawtooth for normalized phase p already maintained in [0, 1)
  function fastTri01(p) {
    return p < 0.5 ? (4 * p - 1) : (3 - 4 * p);
  }

  function fastSaw01(p) {
    return 2 * p - 1;
  }

  // Fast clamped Pade approximation of tanh(x)
  function fastTanh(x) {
    if (x > 3) return 1;
    if (x < -3) return -1;
    var x2 = x * x;
    return (x * (27 + x2)) / (27 + 9 * x2);
  }

  // Gentle transparent soft limiter: linear for |x| <= 0.65, smoothly bounded < 0.95
  var LIMIT_KNEE = 0.65;
  var LIMIT_HEAD = 0.29;
  var INV_LIMIT_HEAD = 1 / LIMIT_HEAD;
  function softLimit(x) {
    if (x > LIMIT_KNEE) {
      return LIMIT_KNEE + LIMIT_HEAD * fastTanh((x - LIMIT_KNEE) * INV_LIMIT_HEAD);
    }
    if (x < -LIMIT_KNEE) {
      return -LIMIT_KNEE + LIMIT_HEAD * fastTanh((x + LIMIT_KNEE) * INV_LIMIT_HEAD);
    }
    return x;
  }

  function makeRng(seed) {
    var s = (seed >>> 0) || 0x9e3779b9;
    return function nextRand() {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) / 4294967296);
    };
  }

  function makeSeedForEngine(engineId) {
    var h = 2166136261;
    for (var i = 0; i < engineId.length; i += 1) {
      h ^= engineId.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    var jitter = (typeof currentFrame === 'number' ? currentFrame : 1) & 0xffff;
    return ((h ^ (jitter * 2654435761)) >>> 0) || 0x12345678;
  }

  // Lightweight zero-thread stereo Freeverb/Schroeder reverb
  // 4 parallel LP-damped combs + 2 series allpass diffusers per channel
  function createStereoReverb(sr, dryLevel, wetLevel, feedback, damp) {
    var scale = sr / 44100;
    var spread = Math.max(1, Math.round(23 * scale));

    var cLenL0 = Math.max(16, Math.round(1116 * scale));
    var cLenL1 = Math.max(16, Math.round(1277 * scale));
    var cLenL2 = Math.max(16, Math.round(1422 * scale));
    var cLenL3 = Math.max(16, Math.round(1617 * scale));

    var cLenR0 = cLenL0 + spread;
    var cLenR1 = cLenL1 + spread;
    var cLenR2 = cLenL2 + spread;
    var cLenR3 = cLenL3 + spread;

    var aLenL0 = Math.max(8, Math.round(225 * scale));
    var aLenL1 = Math.max(8, Math.round(556 * scale));
    var aLenR0 = aLenL0 + spread;
    var aLenR1 = aLenL1 + spread;

    var cBufL0 = new Float32Array(cLenL0);
    var cBufL1 = new Float32Array(cLenL1);
    var cBufL2 = new Float32Array(cLenL2);
    var cBufL3 = new Float32Array(cLenL3);

    var cBufR0 = new Float32Array(cLenR0);
    var cBufR1 = new Float32Array(cLenR1);
    var cBufR2 = new Float32Array(cLenR2);
    var cBufR3 = new Float32Array(cLenR3);

    var aBufL0 = new Float32Array(aLenL0);
    var aBufL1 = new Float32Array(aLenL1);
    var aBufR0 = new Float32Array(aLenR0);
    var aBufR1 = new Float32Array(aLenR1);

    var cIdxL0 = 0, cIdxL1 = 0, cIdxL2 = 0, cIdxL3 = 0;
    var cIdxR0 = 0, cIdxR1 = 0, cIdxR2 = 0, cIdxR3 = 0;
    var aIdxL0 = 0, aIdxL1 = 0, aIdxR0 = 0, aIdxR1 = 0;

    var cStoreL0 = 0, cStoreL1 = 0, cStoreL2 = 0, cStoreL3 = 0;
    var cStoreR0 = 0, cStoreR1 = 0, cStoreR2 = 0, cStoreR3 = 0;

    var damp1 = clamp(damp, 0.05, 0.85);
    var damp2 = 1 - damp1;
    var fb = clamp(feedback, 0.2, 0.94);

    return {
      process: function (inL, inR, outL, outR, frameCount) {
        var idxL0 = cIdxL0, idxL1 = cIdxL1, idxL2 = cIdxL2, idxL3 = cIdxL3;
        var idxR0 = cIdxR0, idxR1 = cIdxR1, idxR2 = cIdxR2, idxR3 = cIdxR3;
        var apL0 = aIdxL0, apL1 = aIdxL1, apR0 = aIdxR0, apR1 = aIdxR1;
        var stL0 = cStoreL0, stL1 = cStoreL1, stL2 = cStoreL2, stL3 = cStoreL3;
        var stR0 = cStoreR0, stR1 = cStoreR1, stR2 = cStoreR2, stR3 = cStoreR3;

        for (var i = 0; i < frameCount; i += 1) {
          var dryL = inL[i];
          var dryR = inR[i];
          var revInL = dryL * 0.12 + dryR * 0.05;
          var revInR = dryR * 0.12 + dryL * 0.05;

          // 4 parallel LP-damped combs (Left)
          var o0 = cBufL0[idxL0];
          stL0 = o0 * damp2 + stL0 * damp1;
          cBufL0[idxL0] = revInL + stL0 * fb;
          if (++idxL0 >= cLenL0) idxL0 = 0;

          var o1 = cBufL1[idxL1];
          stL1 = o1 * damp2 + stL1 * damp1;
          cBufL1[idxL1] = revInL + stL1 * fb;
          if (++idxL1 >= cLenL1) idxL1 = 0;

          var o2 = cBufL2[idxL2];
          stL2 = o2 * damp2 + stL2 * damp1;
          cBufL2[idxL2] = revInL + stL2 * fb;
          if (++idxL2 >= cLenL2) idxL2 = 0;

          var o3 = cBufL3[idxL3];
          stL3 = o3 * damp2 + stL3 * damp1;
          cBufL3[idxL3] = revInL + stL3 * fb;
          if (++idxL3 >= cLenL3) idxL3 = 0;

          var wetL = o0 + o1 + o2 + o3;

          // 2 series allpass diffusers (Left)
          var b0 = aBufL0[apL0];
          aBufL0[apL0] = wetL + b0 * 0.5;
          wetL = b0 - wetL;
          if (++apL0 >= aLenL0) apL0 = 0;

          var b1 = aBufL1[apL1];
          aBufL1[apL1] = wetL + b1 * 0.5;
          wetL = b1 - wetL;
          if (++apL1 >= aLenL1) apL1 = 0;

          // 4 parallel LP-damped combs (Right)
          var r0 = cBufR0[idxR0];
          stR0 = r0 * damp2 + stR0 * damp1;
          cBufR0[idxR0] = revInR + stR0 * fb;
          if (++idxR0 >= cLenR0) idxR0 = 0;

          var r1 = cBufR1[idxR1];
          stR1 = r1 * damp2 + stR1 * damp1;
          cBufR1[idxR1] = revInR + stR1 * fb;
          if (++idxR1 >= cLenR1) idxR1 = 0;

          var r2 = cBufR2[idxR2];
          stR2 = r2 * damp2 + stR2 * damp1;
          cBufR2[idxR2] = revInR + stR2 * fb;
          if (++idxR2 >= cLenR2) idxR2 = 0;

          var r3 = cBufR3[idxR3];
          stR3 = r3 * damp2 + stR3 * damp1;
          cBufR3[idxR3] = revInR + stR3 * fb;
          if (++idxR3 >= cLenR3) idxR3 = 0;

          var wetR = r0 + r1 + r2 + r3;

          // 2 series allpass diffusers (Right)
          var rb0 = aBufR0[apR0];
          aBufR0[apR0] = wetR + rb0 * 0.5;
          wetR = rb0 - wetR;
          if (++apR0 >= aLenR0) apR0 = 0;

          var rb1 = aBufR1[apR1];
          aBufR1[apR1] = wetR + rb1 * 0.5;
          wetR = rb1 - wetR;
          if (++apR1 >= aLenR1) apR1 = 0;

          var mixL = softLimit(dryL * dryLevel + wetL * wetLevel);
          var mixR = softLimit(dryR * dryLevel + wetR * wetLevel);
          if (!(mixL === mixL)) mixL = 0;
          if (!(mixR === mixR)) mixR = 0;

          if (outR) {
            outL[i] = mixL;
            outR[i] = mixR;
          } else {
            outL[i] = (mixL + mixR) * 0.5;
          }
        }

        cIdxL0 = idxL0; cIdxL1 = idxL1; cIdxL2 = idxL2; cIdxL3 = idxL3;
        cIdxR0 = idxR0; cIdxR1 = idxR1; cIdxR2 = idxR2; cIdxR3 = idxR3;
        aIdxL0 = apL0; aIdxL1 = apL1; aIdxR0 = apR0; aIdxR1 = apR1;
        cStoreL0 = flushDenormal(stL0);
        cStoreL1 = flushDenormal(stL1);
        cStoreL2 = flushDenormal(stL2);
        cStoreL3 = flushDenormal(stL3);
        cStoreR0 = flushDenormal(stR0);
        cStoreR1 = flushDenormal(stR1);
        cStoreR2 = flushDenormal(stR2);
        cStoreR3 = flushDenormal(stR3);
      }
    };
  }

  function createEnoAmbientKernel(sr, rand) {
    var pitchPool = [
      138.59, 174.61, 207.65, 220.0, 261.63, 277.18, 311.13, 349.23, 415.3, 523.25
    ];
    var transpositions = [1.0, 1.12246, 0.8909, 0.94387];
    var loopPeriods = [17, 23, 29, 37, 43];
    var loopNext = [0.04, 0.16, 2.4, 5.1, 8.3];
    var loopPan = [-0.55, 0.45, -0.25, 0.6, 0.0];
    var loopNoteIdx = [0, 3, 5, 7, 2];

    var VOICE_COUNT = 8;
    var vActive = new Uint8Array(VOICE_COUNT);
    var vAge = new Float64Array(VOICE_COUNT);
    var vAttack = new Float64Array(VOICE_COUNT);
    var vHold = new Float64Array(VOICE_COUNT);
    var vRelease = new Float64Array(VOICE_COUNT);
    var vTotal = new Float64Array(VOICE_COUNT);
    var vEnv = new Float64Array(VOICE_COUNT);
    var vAtkInc = new Float64Array(VOICE_COUNT);
    var vRelMul = new Float64Array(VOICE_COUNT);
    var vPhaseA = new Float64Array(VOICE_COUNT);
    var vPhaseB = new Float64Array(VOICE_COUNT);
    var vIncA = new Float64Array(VOICE_COUNT);
    var vIncB = new Float64Array(VOICE_COUNT);
    var vStartCut = new Float64Array(VOICE_COUNT);
    var vPeakCut = new Float64Array(VOICE_COUNT);
    var vLpState = new Float64Array(VOICE_COUNT);
    var vPanL = new Float64Array(VOICE_COUNT);
    var vPanR = new Float64Array(VOICE_COUNT);
    var vNextSlot = 0;

    var delayLen = Math.max(64, Math.floor(sr * 0.43));
    var delayBufL = new Float32Array(delayLen);
    var delayBufR = new Float32Array(delayLen);
    var delayIdx = 0;
    var delayLpL = 0;
    var delayLpR = 0;
    var delayCoeff = 1 - Math.exp((-TWO_PI * 1500) / sr);

    var airPhaseA = 0;
    var airPhaseB = 0;
    var airLfoPhase = 0;
    var airIncA = 69.3 / sr;     // Db2
    var airIncB = 103.83 / sr;   // Ab2
    var airLfoInc = 0.055 / sr;

    var elapsed = 0;
    var dt = 1 / sr;
    var invSr = dt;
    var maxCut = sr * 0.22;

    var mixL = new Float64Array(128);
    var mixR = new Float64Array(128);
    var reverb = createStereoReverb(sr, 0.56, 0.48, 0.89, 0.34);

    function triggerPad(freq, pan) {
      var idx = -1;
      for (var i = 0; i < VOICE_COUNT; i += 1) {
        if (vActive[i] === 0) {
          idx = i;
          break;
        }
      }
      if (idx === -1) {
        idx = vNextSlot;
        vNextSlot = (vNextSlot + 1) % VOICE_COUNT;
      }

      var atk = 3.2 + rand() * 2.2;
      var hold = 1.8 + rand() * 2.0;
      var rel = 5.0 + rand() * 2.6;
      var detune = 1 + (rand() * 0.004 + 0.0015);
      var p = clamp(pan, -0.75, 0.75);
      var angle = (p + 1) * 0.5 * HALF_PI;

      vActive[idx] = 1;
      vAge[idx] = 0;
      vAttack[idx] = atk;
      vHold[idx] = hold;
      vRelease[idx] = rel;
      vTotal[idx] = atk + hold + rel;
      vEnv[idx] = 0;
      vAtkInc[idx] = 0.14 / (atk * sr);
      vRelMul[idx] = Math.exp((-6.8 * dt) / rel);
      vPhaseA[idx] = 0;
      vPhaseB[idx] = 0;
      vIncA[idx] = freq * invSr;
      vIncB[idx] = freq * detune * invSr;
      vStartCut[idx] = 380 + rand() * 260;
      vPeakCut[idx] = 850 + rand() * 420;
      vLpState[idx] = 0;
      vPanL[idx] = Math.cos(angle);
      vPanR[idx] = Math.sin(angle);
    }

    return {
      processBlock: function (outL, outR, frameCount) {
        if (mixL.length < frameCount) {
          mixL = new Float64Array(frameCount);
          mixR = new Float64Array(frameCount);
        }

        var transIdx = ((elapsed / 210) | 0) % transpositions.length;
        var trans = transpositions[transIdx];
        for (var v = 0; v < 5; v += 1) {
          if (elapsed >= loopNext[v]) {
            var baseFreq = pitchPool[loopNoteIdx[v] % pitchPool.length];
            var driftPan = clamp(loopPan[v] + (rand() * 0.3 - 0.15), -0.7, 0.7);
            triggerPad(baseFreq * trans, driftPan);
            loopNoteIdx[v] = (loopNoteIdx[v] + 2 + ((rand() * 3) | 0)) % pitchPool.length;
            loopNext[v] += loopPeriods[v];
          }
        }

        // Continuous breathing harmonic air bed (block-rate LFO interpolated across block)
        var airEnv0 = 0.015 + 0.004 * fastSin01(airLfoPhase);
        airLfoPhase += airLfoInc * frameCount;
        if (airLfoPhase >= 1) airLfoPhase -= 1;
        var airEnv1 = 0.015 + 0.004 * fastSin01(airLfoPhase);
        var dAirEnv = (airEnv1 - airEnv0) / frameCount;
        var curAirEnv = airEnv0;
        var apA = airPhaseA;
        var apB = airPhaseB;

        for (var k = 0; k < frameCount; k += 1) {
          apA += airIncA;
          if (apA >= 1) apA -= 1;
          apB += airIncB;
          if (apB >= 1) apB -= 1;
          var airSample = (fastSin01(apA) * 0.65 + fastSin01(apB) * 0.35) * curAirEnv;
          mixL[k] = airSample * 0.92;
          mixR[k] = airSample * 1.04;
          curAirEnv += dAirEnv;
        }
        airPhaseA = apA;
        airPhaseB = apB;

        // Voice-outer / sample-inner loop (block-rate filter alpha, multiplicative release)
        for (var i = 0; i < VOICE_COUNT; i += 1) {
          if (vActive[i] === 0) continue;
          var age = vAge[i];
          var atk = vAttack[i];
          var hold = vHold[i];
          var rel = vRelease[i];
          var total = vTotal[i];
          if (age >= total) {
            vActive[i] = 0;
            continue;
          }

          var cut;
          if (age < atk) {
            cut = vStartCut[i] + (vPeakCut[i] - vStartCut[i]) * (age / atk);
          } else if (age < atk + hold) {
            cut = vPeakCut[i];
          } else {
            cut = vPeakCut[i] + (vStartCut[i] * 0.85 - vPeakCut[i]) * ((age - atk) / (hold + rel));
          }
          var safeCut = clamp(cut, 120, maxCut);
          // 1-pole LPF coeff computed once per block (375 Hz control rate)
          var alpha = 1 - Math.exp((-TWO_PI * safeCut) / sr);

          var pA = vPhaseA[i];
          var pB = vPhaseB[i];
          var incA = vIncA[i];
          var incB = vIncB[i];
          var lp = vLpState[i];
          var env = vEnv[i];
          var atkInc = vAtkInc[i];
          var relMul = vRelMul[i];
          var panL = vPanL[i];
          var panR = vPanR[i];
          var atkEnd = atk;
          var holdEnd = atk + hold;

          for (var s = 0; s < frameCount; s += 1) {
            if (age >= total) {
              vActive[i] = 0;
              break;
            }
            if (age < atkEnd) {
              env += atkInc;
              if (env > 0.14) env = 0.14;
            } else if (age < holdEnd) {
              env = 0.14;
            } else {
              env *= relMul;
            }

            pA += incA;
            if (pA >= 1) pA -= 1;
            pB += incB;
            if (pB >= 1) pB -= 1;

            var raw = fastTri01(pA) * 0.55 + fastSin01(pB) * 0.45;
            lp += alpha * (raw - lp);

            var sig = lp * env;
            mixL[s] += sig * panL;
            mixR[s] += sig * panR;
            age += dt;
          }

          vAge[i] = age;
          vPhaseA[i] = pA;
          vPhaseB[i] = pB;
          vLpState[i] = flushDenormal(lp);
          vEnv[i] = flushDenormal(env);
        }

        // Cross-fed stereo lowpassed feedback delay (0.43s, feedback 0.34, return 0.24)
        var dIdx = delayIdx;
        var dLpL = delayLpL;
        var dLpR = delayLpR;
        for (var j = 0; j < frameCount; j += 1) {
          var sL = mixL[j];
          var sR = mixR[j];
          var dReadL = delayBufL[dIdx];
          var dReadR = delayBufR[dIdx];
          dLpL += delayCoeff * (dReadL - dLpL);
          dLpR += delayCoeff * (dReadR - dLpR);
          delayBufL[dIdx] = clamp(sL + dLpR * 0.34, -2, 2);
          delayBufR[dIdx] = clamp(sR + dLpL * 0.34, -2, 2);
          if (++dIdx >= delayLen) dIdx = 0;

          mixL[j] = (sL + dLpL * 0.24) * 1.15;
          mixR[j] = (sR + dLpR * 0.24) * 1.15;
        }
        delayIdx = dIdx;
        delayLpL = flushDenormal(dLpL);
        delayLpR = flushDenormal(dLpR);

        reverb.process(mixL, mixR, outL, outR, frameCount);
        elapsed += dt * frameCount;
      }
    };
  }

  function createLofiRhodesKernel(sr, rand) {
    var chordVoicings = [
      [146.83, 261.63, 329.63, 349.23], // Dm9
      [196.0, 246.94, 329.63, 349.23],  // G13
      [130.81, 246.94, 293.66, 329.63], // Cmaj9
      [110.0, 220.0, 246.94, 261.63]    // Am9
    ];
    var markov = [
      [0.0, 0.75, 0.1, 0.15],
      [0.1, 0.0, 0.7, 0.2],
      [0.4, 0.15, 0.0, 0.45],
      [0.65, 0.2, 0.15, 0.0]
    ];

    var bpm = 76;
    var stepSeconds = 60 / bpm / 4;
    var stepIndex = 0;
    var chordState = 0;
    var nextStepTime = 0.03;

    var VOICE_COUNT = 8;
    var vActive = new Uint8Array(VOICE_COUNT);
    var vAge = new Float64Array(VOICE_COUNT);
    var vDelay = new Float64Array(VOICE_COUNT);
    var vDur = new Float64Array(VOICE_COUNT);
    var vCarInc = new Float64Array(VOICE_COUNT);
    var vModInc = new Float64Array(VOICE_COUNT);
    var vCarPhase = new Float64Array(VOICE_COUNT);
    var vModPhase = new Float64Array(VOICE_COUNT);
    var vEnv = new Float64Array(VOICE_COUNT);
    var vAtkInc = new Float64Array(VOICE_COUNT);
    var vDecayMul = new Float64Array(VOICE_COUNT);
    var vModIndex = new Float64Array(VOICE_COUNT);
    var vPanL = new Float64Array(VOICE_COUNT);
    var vPanR = new Float64Array(VOICE_COUNT);
    var vNextSlot = 0;

    var dt = 1 / sr;
    var invSr = dt;
    var modDecayMul = Math.exp(-11.1 * dt);
    var rhodesAtkInc = 0.14 / (0.015 * sr);

    var kickActive = 0;
    var kickAge = 0;
    var kickPhase = 0;
    var kickDur = 0.24;
    var kickSweep = 0;
    var kickEnv = 0;
    var kickPitchMul = Math.exp(-8.1 * dt);
    var kickEnvMul = Math.exp(-28.0 * dt);
    var kickAtkInc = 0.24 / (0.006 * sr);

    var snareActive = 0;
    var snareAge = 0;
    var snareVel = 1;
    var snareDur = 0.1;
    var snareEnv = 0;
    var snareEnvMul = Math.exp(-58.0 * dt);
    var snareLow = 0;
    var snareBand = 0;
    var snareF = 2 * Math.sin(Math.PI * Math.min(1850, sr * 0.14) / sr);
    var snareQ = 1 / 1.1;

    var rhodesLpL = 0;
    var rhodesLpR = 0;
    var rhodesLpCoeff = 1 - Math.exp((-TWO_PI * 2200) / sr);
    var tremPhase = 0;
    var tremInc = 3.5 / sr;

    // Subtle vinyl dust + warm room floor (keeps RMS > -44 dBFS even between chords)
    var dustHpState = 0;
    var dustHpPrev = 0;
    var dustHpCoeff = Math.exp((-TWO_PI * 2400) / sr);
    var roomBrown = 0;
    var roomLp = 0;
    var roomLpCoeff = 1 - Math.exp((-TWO_PI * 620) / sr);

    var elapsed = 0;
    var rBufL = new Float64Array(128);
    var rBufR = new Float64Array(128);
    var reverb = createStereoReverb(sr, 0.78, 0.24, 0.81, 0.42);

    function nextMarkov(cur) {
      var row = markov[cur] || markov[0];
      var r = rand();
      var acc = 0;
      for (var i = 0; i < row.length; i += 1) {
        acc += row[i];
        if (r <= acc) return i;
      }
      return (cur + 1) % chordVoicings.length;
    }

    function triggerNote(freq, pan, duration, delaySec) {
      var idx = -1;
      for (var i = 0; i < VOICE_COUNT; i += 1) {
        if (vActive[i] === 0) {
          idx = i;
          break;
        }
      }
      if (idx === -1) {
        idx = vNextSlot;
        vNextSlot = (vNextSlot + 1) % VOICE_COUNT;
      }
      var angle = (clamp(pan, -0.75, 0.75) + 1) * 0.5 * HALF_PI;
      vActive[idx] = 1;
      vAge[idx] = 0;
      vDelay[idx] = delaySec;
      vDur[idx] = duration;
      vCarInc[idx] = freq * invSr;
      vModInc[idx] = freq * 7 * invSr;
      vCarPhase[idx] = 0;
      vModPhase[idx] = 0;
      vEnv[idx] = 0;
      vAtkInc[idx] = rhodesAtkInc;
      vDecayMul[idx] = Math.exp((-6.2 * dt) / Math.max(0.2, duration));
      vModIndex[idx] = 1.4;
      vPanL[idx] = Math.cos(angle);
      vPanR[idx] = Math.sin(angle);
    }

    function triggerStep() {
      var stepInBar = stepIndex % 16;
      if (stepInBar === 0) {
        var chord = chordVoicings[chordState] || chordVoicings[0];
        var invertTop = rand() > 0.65;
        for (var i = 0; i < chord.length; i += 1) {
          var baseFreq = chord[i];
          var freq = invertTop && i === chord.length - 1 ? baseFreq * 0.5 : baseFreq;
          var strumOffset = i * 0.014 + rand() * 0.012;
          var pan = -0.35 + (i / 3) * 0.7;
          triggerNote(freq, pan, stepSeconds * 14.5, strumOffset);
        }
        chordState = nextMarkov(chordState);
      }
      if (stepInBar === 0 || stepInBar === 10 || (stepInBar === 6 && rand() > 0.55)) {
        kickActive = 1;
        kickAge = 0;
        kickPhase = 0;
        kickSweep = 64;
        kickEnv = 0;
      }
      if (stepInBar === 4 || stepInBar === 12) {
        snareActive = 1;
        snareAge = 0;
        snareVel = 1.0;
        snareEnv = 0;
      } else if (stepInBar === 15 && rand() > 0.5) {
        snareActive = 1;
        snareAge = 0;
        snareVel = 0.45;
        snareEnv = 0;
      }
      stepIndex += 1;
      nextStepTime += stepSeconds;
    }

    return {
      processBlock: function (outL, outR, frameCount) {
        if (rBufL.length < frameCount) {
          rBufL = new Float64Array(frameCount);
          rBufR = new Float64Array(frameCount);
        }

        if (elapsed >= nextStepTime) {
          triggerStep();
        }

        for (var z = 0; z < frameCount; z += 1) {
          rBufL[z] = 0;
          rBufR[z] = 0;
        }

        // Voice-outer / sample-inner FM Rhodes synthesis (0 transcendentals per sample)
        for (var i = 0; i < VOICE_COUNT; i += 1) {
          if (vActive[i] === 0) continue;
          var delay = vDelay[i];
          var age = vAge[i];
          var dur = vDur[i];
          var carInc = vCarInc[i];
          var modInc = vModInc[i];
          var carPhase = vCarPhase[i];
          var modPhase = vModPhase[i];
          var env = vEnv[i];
          var atkInc = vAtkInc[i];
          var decayMul = vDecayMul[i];
          var modIdx = vModIndex[i];
          var panL = vPanL[i];
          var panR = vPanR[i];

          for (var s = 0; s < frameCount; s += 1) {
            if (delay > 0) {
              delay -= dt;
              continue;
            }
            if (age >= dur) {
              vActive[i] = 0;
              break;
            }
            modPhase += modInc;
            if (modPhase >= 1) modPhase -= 1;
            var modSig = fastSin01(modPhase) * modIdx;
            modIdx *= modDecayMul;

            carPhase += carInc + modSig * carInc;
            if (carPhase >= 1) carPhase -= 1;
            else if (carPhase < 0) carPhase += 1;

            if (age < 0.015) {
              env += atkInc;
              if (env > 0.14) env = 0.14;
            } else {
              env *= decayMul;
            }

            var sig = fastSin01(carPhase) * env;
            rBufL[s] += sig * panL;
            rBufR[s] += sig * panR;
            age += dt;
          }

          vDelay[i] = delay;
          vAge[i] = age;
          vCarPhase[i] = carPhase;
          vModPhase[i] = modPhase;
          vEnv[i] = flushDenormal(env);
          vModIndex[i] = flushDenormal(modIdx);
        }

        // Saturation -> 2.2 kHz LPF -> 3.5 Hz tremolo -> drums + vinyl dust + room bed
        var lpL = rhodesLpL;
        var lpR = rhodesLpR;
        var tPhase = tremPhase;
        var dHpState = dustHpState;
        var dHpPrev = dustHpPrev;
        var rBrown = roomBrown;
        var rLp = roomLp;

        var kActive = kickActive;
        var kAge = kickAge;
        var kPhase = kickPhase;
        var kSweep = kickSweep;
        var kEnv = kickEnv;

        var sActive = snareActive;
        var sAge = snareAge;
        var sEnv = snareEnv;
        var sLow = snareLow;
        var sBand = snareBand;
        var sAtkInc = (0.095 * snareVel) / (0.008 * sr);
        var sPeak = 0.095 * snareVel;

        for (var k = 0; k < frameCount; k += 1) {
          var satL = fastTanh(rBufL[k] * 1.15);
          var satR = fastTanh(rBufR[k] * 1.15);
          lpL += rhodesLpCoeff * (satL - lpL);
          lpR += rhodesLpCoeff * (satR - lpR);

          tPhase += tremInc;
          if (tPhase >= 1) tPhase -= 1;
          var trem = 0.86 + 0.08 * fastSin01(tPhase);

          var oL = lpL * trem;
          var oR = lpR * trem;

          if (kActive === 1) {
            if (kAge >= kickDur) {
              kActive = 0;
            } else {
              var kf = 44 + kSweep;
              kSweep *= kickPitchMul;
              kPhase += kf * invSr;
              if (kPhase >= 1) kPhase -= 1;
              if (kAge < 0.006) {
                kEnv += kickAtkInc;
                if (kEnv > 0.24) kEnv = 0.24;
              } else {
                kEnv *= kickEnvMul;
              }
              var kSig = fastSin01(kPhase) * kEnv;
              oL += kSig;
              oR += kSig;
              kAge += dt;
            }
          }

          if (sActive === 1) {
            if (sAge >= snareDur) {
              sActive = 0;
            } else {
              var noise = rand() * 2 - 1;
              var high = noise - sLow - snareQ * sBand;
              sBand = clamp(sBand + snareF * high, -2, 2);
              sLow = clamp(sLow + snareF * sBand, -2, 2);
              if (sAge < 0.008) {
                sEnv += sAtkInc;
                if (sEnv > sPeak) sEnv = sPeak;
              } else {
                sEnv *= snareEnvMul;
              }
              var sSig = sBand * sEnv;
              oL += sSig * 0.95;
              oR += sSig * 1.05;
              sAge += dt;
            }
          }

          var rawWhite = rand() * 2 - 1;
          var dustRaw = rand() > 0.999 ? (rawWhite * 0.7) : (rawWhite * 0.025);
          var dustHp = dustHpCoeff * (dHpState + dustRaw - dHpPrev);
          dHpPrev = dustRaw;
          dHpState = dustHp;

          rBrown = (rBrown + 0.025 * rawWhite) / 1.025;
          rLp += roomLpCoeff * (rBrown - rLp);
          var roomFloor = rLp * 0.042;

          rBufL[k] = oL + dustHp * 0.055 + roomFloor;
          rBufR[k] = oR + dustHp * 0.052 + roomFloor * 0.97;
        }

        rhodesLpL = flushDenormal(lpL);
        rhodesLpR = flushDenormal(lpR);
        tremPhase = tPhase;
        dustHpState = flushDenormal(dHpState);
        dustHpPrev = flushDenormal(dHpPrev);
        roomBrown = flushDenormal(rBrown);
        roomLp = flushDenormal(rLp);

        kickActive = kActive;
        kickAge = kAge;
        kickPhase = kPhase;
        kickSweep = flushDenormal(kSweep);
        kickEnv = flushDenormal(kEnv);

        snareActive = sActive;
        snareAge = sAge;
        snareEnv = flushDenormal(sEnv);
        snareLow = flushDenormal(sLow);
        snareBand = flushDenormal(sBand);

        reverb.process(rBufL, rBufR, outL, outR, frameCount);
        elapsed += dt * frameCount;
      }
    };
  }

  function createDeepSpaceKernel(sr, rand) {
    var subPhase = 0;
    var fifthPhase = 0;
    var subInc = 55 / sr;
    var fifthInc = 82.41 / sr;
    var subLp = 0;
    var subLpCoeff = 1 - Math.exp((-TWO_PI * 240) / sr);

    var padPhaseA = 0;
    var padPhaseB = 0;
    var padIncA = 110.0 / sr;
    var padIncB = 110.42 / sr;
    var lfoPhaseA = 0;
    var lfoPhaseB = 0;
    var lfoIncA = 0.031 / sr;
    var lfoIncB = 0.047 / sr;
    var padLowA = 0;
    var padBandA = 0;
    var padLowB = 0;
    var padBandB = 0;
    var padQ = 1 / 2.2;
    var maxPadCut = Math.min(1400, sr * 0.14);

    var angleA = (-0.45 + 1) * 0.5 * HALF_PI;
    var panAL = Math.cos(angleA);
    var panAR = Math.sin(angleA);
    var angleB = (0.45 + 1) * 0.5 * HALF_PI;
    var panBL = Math.cos(angleB);
    var panBR = Math.sin(angleB);

    var shimmerPitches = [440, 523.25, 659.25, 783.99, 880, 987.77, 1318.51];
    var SHIMMER_COUNT = 4;
    var sActive = new Uint8Array(SHIMMER_COUNT);
    var sAge = new Float64Array(SHIMMER_COUNT);
    var sEnv = new Float64Array(SHIMMER_COUNT);
    var sFundPhase = new Float64Array(SHIMMER_COUNT);
    var sOctPhase = new Float64Array(SHIMMER_COUNT);
    var sFundInc = new Float64Array(SHIMMER_COUNT);
    var sPanL = new Float64Array(SHIMMER_COUNT);
    var sPanR = new Float64Array(SHIMMER_COUNT);
    var sNextSlot = 0;
    var nextShimmer = 0.08;

    var elapsed = 0;
    var dt = 1 / sr;
    var invSr = dt;
    var shimmerAtkInc = 0.075 / (1.4 * sr);
    var shimmerDecayMul = Math.exp(-1.28 * dt);

    var mixL = new Float64Array(128);
    var mixR = new Float64Array(128);
    var reverb = createStereoReverb(sr, 0.58, 0.50, 0.90, 0.30);

    function triggerShimmer() {
      var idx = -1;
      for (var i = 0; i < SHIMMER_COUNT; i += 1) {
        if (sActive[i] === 0) {
          idx = i;
          break;
        }
      }
      if (idx === -1) {
        idx = sNextSlot;
        sNextSlot = (sNextSlot + 1) % SHIMMER_COUNT;
      }
      var freq = shimmerPitches[(rand() * shimmerPitches.length) | 0];
      var pan = clamp(rand() * 1.4 - 0.7, -0.75, 0.75);
      var angle = (pan + 1) * 0.5 * HALF_PI;
      sActive[idx] = 1;
      sAge[idx] = 0;
      sEnv[idx] = 0;
      sFundPhase[idx] = 0;
      sOctPhase[idx] = 0;
      sFundInc[idx] = freq * invSr;
      sPanL[idx] = Math.cos(angle);
      sPanR[idx] = Math.sin(angle);
      nextShimmer = elapsed + 8 + rand() * 7;
    }

    return {
      processBlock: function (outL, outR, frameCount) {
        if (mixL.length < frameCount) {
          mixL = new Float64Array(frameCount);
          mixR = new Float64Array(frameCount);
        }

        if (elapsed >= nextShimmer) {
          triggerShimmer();
        }

        // Block-rate LFO & SVF coefficients with linear interpolation across the block
        var cutA0 = clamp(420 + 240 * fastSin01(lfoPhaseA), 120, maxPadCut);
        var fA0 = 2 * fastSin01(cutA0 * 0.5 * invSr);
        lfoPhaseA += lfoIncA * frameCount;
        if (lfoPhaseA >= 1) lfoPhaseA -= 1;
        var cutA1 = clamp(420 + 240 * fastSin01(lfoPhaseA), 120, maxPadCut);
        var fA1 = 2 * fastSin01(cutA1 * 0.5 * invSr);
        var dfA = (fA1 - fA0) / frameCount;

        var cutB0 = clamp(580 + 240 * fastSin01(lfoPhaseB), 140, maxPadCut);
        var fB0 = 2 * fastSin01(cutB0 * 0.5 * invSr);
        lfoPhaseB += lfoIncB * frameCount;
        if (lfoPhaseB >= 1) lfoPhaseB -= 1;
        var cutB1 = clamp(580 + 240 * fastSin01(lfoPhaseB), 140, maxPadCut);
        var fB1 = 2 * fastSin01(cutB1 * 0.5 * invSr);
        var dfB = (fB1 - fB0) / frameCount;

        var sp = subPhase;
        var fp = fifthPhase;
        var sLp = subLp;
        var pA = padPhaseA;
        var pB = padPhaseB;
        var lowA = padLowA;
        var bandA = padBandA;
        var lowB = padLowB;
        var bandB = padBandB;
        var fA = fA0;
        var fB = fB0;

        for (var k = 0; k < frameCount; k += 1) {
          sp += subInc;
          if (sp >= 1) sp -= 1;
          fp += fifthInc;
          if (fp >= 1) fp -= 1;
          var subRaw = fastSin01(sp) + fastSin01(fp) * 0.11;
          sLp += subLpCoeff * (subRaw - sLp);
          var subSig = sLp * 0.24;

          pA += padIncA;
          if (pA >= 1) pA -= 1;
          pB += padIncB;
          if (pB >= 1) pB -= 1;

          var highA = fastTri01(pA) - lowA - padQ * bandA;
          bandA = clamp(bandA + fA * highA, -2, 2);
          lowA = clamp(lowA + fA * bandA, -2, 2);
          var pSigA = lowA * 0.095;

          var highB = fastSaw01(pB) - lowB - padQ * bandB;
          bandB = clamp(bandB + fB * highB, -2, 2);
          lowB = clamp(lowB + fB * bandB, -2, 2);
          var pSigB = lowB * 0.095;

          mixL[k] = subSig + pSigA * panAL + pSigB * panBL;
          mixR[k] = subSig + pSigA * panAR + pSigB * panBR;
          fA += dfA;
          fB += dfB;
        }

        subPhase = sp;
        fifthPhase = fp;
        subLp = flushDenormal(sLp);
        padPhaseA = pA;
        padPhaseB = pB;
        padLowA = flushDenormal(lowA);
        padBandA = flushDenormal(bandA);
        padLowB = flushDenormal(lowB);
        padBandB = flushDenormal(bandB);

        // Sparse crystalline dual-octave shimmer voices (6.5s)
        for (var i = 0; i < SHIMMER_COUNT; i += 1) {
          if (sActive[i] === 0) continue;
          var age = sAge[i];
          if (age >= 6.5) {
            sActive[i] = 0;
            continue;
          }
          var sInc = sFundInc[i];
          var octInc = sInc * 2;
          var fundP = sFundPhase[i];
          var octP = sOctPhase[i];
          var env = sEnv[i];
          var panL = sPanL[i];
          var panR = sPanR[i];

          for (var s = 0; s < frameCount; s += 1) {
            if (age >= 6.5) {
              sActive[i] = 0;
              break;
            }
            fundP += sInc;
            if (fundP >= 1) fundP -= 1;
            octP += octInc;
            if (octP >= 1) octP -= 1;
            if (age < 1.4) {
              env += shimmerAtkInc;
              if (env > 0.075) env = 0.075;
            } else {
              env *= shimmerDecayMul;
            }
            var shSig = (fastSin01(fundP) + fastSin01(octP) * 0.3) * env;
            mixL[s] += shSig * panL;
            mixR[s] += shSig * panR;
            age += dt;
          }

          sAge[i] = age;
          sFundPhase[i] = fundP;
          sOctPhase[i] = octP;
          sEnv[i] = flushDenormal(env);
        }

        for (var j = 0; j < frameCount; j += 1) {
          mixL[j] *= 1.15;
          mixR[j] *= 1.15;
        }

        reverb.process(mixL, mixR, outL, outR, frameCount);
        elapsed += dt * frameCount;
      }
    };
  }

  function createSingingBowlsKernel(sr, rand) {
    var fundamentals = [174.61, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0];
    var ratios = [1.0, 1.004, 2.76, 5.4, 8.93];
    var amps = [0.16, 0.12, 0.075, 0.032, 0.014];
    var decayScales = [1.0, 0.96, 0.65, 0.42, 0.25];
    var PARTIAL_COUNT = 5;
    var BOWL_COUNT = 4;

    var dt = 1 / sr;
    var invSr = dt;

    var bActive = new Uint8Array(BOWL_COUNT);
    var bAge = new Float64Array(BOWL_COUNT);
    var bBaseDecay = new Float64Array(BOWL_COUNT);
    var bPanL = new Float64Array(BOWL_COUNT);
    var bPanR = new Float64Array(BOWL_COUNT);
    var bMalletLp = new Float64Array(BOWL_COUNT);
    var bMalletEnv = new Float64Array(BOWL_COUNT);
    var bPhases = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bIncs = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bPartEnvs = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bPartAtkInc = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bPartDecayMul = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bPartDecayTime = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bNextSlot = 0;

    var malletLpCoeff = 1 - Math.exp((-TWO_PI * 920) / sr);
    var malletAtkInc = 0.14 / (0.004 * sr);
    var malletDecayMul = Math.exp(-140.0 * dt);
    var nextBowl = 0.06;

    // Gentle continuous breathing temple harmonic bed
    var bedPhaseA = 0;
    var bedPhaseB = 0;
    var bedLfoPhase = 0;
    var bedIncA = 110.0 / sr;
    var bedIncB = 164.81 / sr;
    var bedLfoInc = 0.07 / sr;

    var elapsed = 0;
    var mixL = new Float64Array(128);
    var mixR = new Float64Array(128);
    var reverb = createStereoReverb(sr, 0.60, 0.46, 0.89, 0.28);

    function triggerBowl() {
      var idx = -1;
      for (var i = 0; i < BOWL_COUNT; i += 1) {
        if (bActive[i] === 0) {
          idx = i;
          break;
        }
      }
      if (idx === -1) {
        idx = bNextSlot;
        bNextSlot = (bNextSlot + 1) % BOWL_COUNT;
      }

      var fund = fundamentals[(rand() * fundamentals.length) | 0];
      var baseDecay = 10 + rand() * 5;
      var pan = clamp(rand() * 1.1 - 0.55, -0.75, 0.75);
      var angle = (pan + 1) * 0.5 * HALF_PI;

      bActive[idx] = 1;
      bAge[idx] = 0;
      bBaseDecay[idx] = baseDecay;
      bPanL[idx] = Math.cos(angle);
      bPanR[idx] = Math.sin(angle);
      bMalletLp[idx] = 0;
      bMalletEnv[idx] = 0;

      var baseOffset = idx * PARTIAL_COUNT;
      for (var p = 0; p < PARTIAL_COUNT; p += 1) {
        var pDecay = baseDecay * decayScales[p];
        bPhases[baseOffset + p] = 0;
        bIncs[baseOffset + p] = fund * ratios[p] * invSr;
        bPartEnvs[baseOffset + p] = 0;
        bPartAtkInc[baseOffset + p] = amps[p] / (0.035 * sr);
        bPartDecayMul[baseOffset + p] = Math.exp((-6.2 * dt) / Math.max(0.4, pDecay));
        bPartDecayTime[baseOffset + p] = pDecay;
      }

      nextBowl = elapsed + 5.5 + rand() * 5.0;
    }

    return {
      processBlock: function (outL, outR, frameCount) {
        if (mixL.length < frameCount) {
          mixL = new Float64Array(frameCount);
          mixR = new Float64Array(frameCount);
        }

        if (elapsed >= nextBowl) {
          triggerBowl();
        }

        var bedEnv0 = 0.012 + 0.003 * fastSin01(bedLfoPhase);
        bedLfoPhase += bedLfoInc * frameCount;
        if (bedLfoPhase >= 1) bedLfoPhase -= 1;
        var bedEnv1 = 0.012 + 0.003 * fastSin01(bedLfoPhase);
        var dBedEnv = (bedEnv1 - bedEnv0) / frameCount;
        var curBedEnv = bedEnv0;
        var bpA = bedPhaseA;
        var bpB = bedPhaseB;

        for (var k = 0; k < frameCount; k += 1) {
          bpA += bedIncA;
          if (bpA >= 1) bpA -= 1;
          bpB += bedIncB;
          if (bpB >= 1) bpB -= 1;
          var bedSig = (fastSin01(bpA) * 0.65 + fastSin01(bpB) * 0.35) * curBedEnv;
          mixL[k] = bedSig * 0.96;
          mixR[k] = bedSig * 1.04;
          curBedEnv += dBedEnv;
        }
        bedPhaseA = bpA;
        bedPhaseB = bpB;

        for (var i = 0; i < BOWL_COUNT; i += 1) {
          if (bActive[i] === 0) continue;
          var startAge = bAge[i];
          var baseDecay = bBaseDecay[i];
          if (startAge >= baseDecay + 0.1) {
            bActive[i] = 0;
            continue;
          }

          var panL = bPanL[i];
          var panR = bPanR[i];

          // Soft lowpassed mallet strike transient (0..60ms)
          if (startAge < 0.06) {
            var mAge = startAge;
            var mlp = bMalletLp[i];
            var mEnv = bMalletEnv[i];
            for (var ms = 0; ms < frameCount; ms += 1) {
              if (mAge >= 0.06) break;
              var n = rand() * 2 - 1;
              mlp += malletLpCoeff * (n - mlp);
              if (mAge < 0.004) {
                mEnv += malletAtkInc;
                if (mEnv > 0.14) mEnv = 0.14;
              } else {
                mEnv *= malletDecayMul;
              }
              var mSig = mlp * mEnv;
              mixL[ms] += mSig * panL;
              mixR[ms] += mSig * panR;
              mAge += dt;
            }
            bMalletLp[i] = flushDenormal(mlp);
            bMalletEnv[i] = flushDenormal(mEnv);
          }

          // 5 modal inharmonic bronze partials (partial-outer / sample-inner)
          var baseOffset = i * PARTIAL_COUNT;
          for (var p = 0; p < PARTIAL_COUNT; p += 1) {
            var slot = baseOffset + p;
            var pDecay = bPartDecayTime[slot];
            if (startAge >= pDecay) continue;

            var ph = bPhases[slot];
            var inc = bIncs[slot];
            var pEnv = bPartEnvs[slot];
            var pAtkInc = bPartAtkInc[slot];
            var pDecayMul = bPartDecayMul[slot];
            var pAmp = amps[p];
            var pAge = startAge;

            for (var s = 0; s < frameCount; s += 1) {
              if (pAge >= pDecay) break;
              ph += inc;
              if (ph >= 1) ph -= 1;
              if (pAge < 0.035) {
                pEnv += pAtkInc;
                if (pEnv > pAmp) pEnv = pAmp;
              } else {
                pEnv *= pDecayMul;
              }
              var sig = fastSin01(ph) * pEnv;
              mixL[s] += sig * panL;
              mixR[s] += sig * panR;
              pAge += dt;
            }

            bPhases[slot] = ph;
            bPartEnvs[slot] = flushDenormal(pEnv);
          }

          bAge[i] = startAge + dt * frameCount;
        }

        for (var j = 0; j < frameCount; j += 1) {
          mixL[j] *= 1.1;
          mixR[j] *= 1.1;
        }

        reverb.process(mixL, mixR, outL, outR, frameCount);
        elapsed += dt * frameCount;
      }
    };
  }

  function createGenerativeKernel(engineId, sr) {
    var safeSr = typeof sr === 'number' && Number.isFinite(sr) && sr >= 8000 ? sr : 44100;
    var rand = makeRng(makeSeedForEngine(String(engineId || 'gen-eno-ambient')));
    switch (engineId) {
      case 'gen-lofi-rhodes':
        return createLofiRhodesKernel(safeSr, rand);
      case 'gen-deep-space':
        return createDeepSpaceKernel(safeSr, rand);
      case 'gen-singing-bowls':
        return createSingingBowlsKernel(safeSr, rand);
      case 'gen-eno-ambient':
      default:
        return createEnoAmbientKernel(safeSr, rand);
    }
  }

  if (typeof AudioWorkletProcessor === 'function') {
    class Ez2ListenGenerativeSynthProcessor extends AudioWorkletProcessor {
      constructor(options) {
        super();
        var engineId =
          options && options.processorOptions && options.processorOptions.engineId
            ? options.processorOptions.engineId
            : 'gen-eno-ambient';
        this.kernel = createGenerativeKernel(engineId, sampleRate);
        this.stopped = false;
        var self = this;
        if (this.port) {
          this.port.onmessage = function (ev) {
            var data = ev && ev.data;
            if (data && data.type === 'stop') {
              self.stopped = true;
            }
          };
        }
      }

      process(_inputs, outputs) {
        if (this.stopped) {
          return false;
        }
        var out = outputs && outputs[0];
        if (!out || out.length === 0) {
          return true;
        }
        var left = out[0];
        var right = out.length > 1 ? out[1] : null;
        var frameCount = left.length;

        this.kernel.processBlock(left, right, frameCount);

        if (out.length > 2) {
          for (var ch = 2; ch < out.length; ch += 1) {
            out[ch].fill(0);
          }
        }
        return true;
      }
    }

    if (typeof registerProcessor === 'function') {
      registerProcessor('${GENERATIVE_WORKLET_PROCESSOR_NAME}', Ez2ListenGenerativeSynthProcessor);
    }
  }
})();
`;
