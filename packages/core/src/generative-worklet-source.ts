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
 * Runs 100% on the OS real-time audio rendering thread with zero main-thread
 * timers and zero per-quantum allocations, preventing dropouts and silence
 * cutoffs when mobile screens lock.
 */
export const GENERATIVE_WORKLET_MODULE_SOURCE = `
(function () {
  var TWO_PI = Math.PI * 2;
  var HALF_PI = Math.PI * 0.5;
  var INV_TWO_PI = 1 / TWO_PI;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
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

  function fastTri(phase) {
    var p = phase - Math.floor(phase);
    return p < 0.5 ? (4 * p - 1) : (3 - 4 * p);
  }

  function fastSaw(phase) {
    var p = phase - Math.floor(phase);
    return 2 * p - 1;
  }

  function softTanh(x) {
    if (typeof Math.tanh === 'function') {
      return Math.tanh(x);
    }
    var e = Math.exp(2 * clamp(x, -6, 6));
    return (e - 1) / (e + 1);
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
      step: function (out) {
        var transIdx = Math.floor(elapsed / 210) % transpositions.length;
        var trans = transpositions[transIdx];

        for (var v = 0; v < 5; v += 1) {
          if (elapsed >= loopNext[v]) {
            var baseFreq = pitchPool[loopNoteIdx[v] % pitchPool.length];
            var driftPan = clamp(loopPan[v] + (rand() * 0.3 - 0.15), -0.7, 0.7);
            triggerPad(baseFreq * trans, driftPan);
            loopNoteIdx[v] = (loopNoteIdx[v] + 2 + Math.floor(rand() * 3)) % pitchPool.length;
            loopNext[v] += loopPeriods[v];
          }
        }

        // Continuous breathing harmonic air bed (keeps signal smoothly above -50 dBFS)
        airPhaseA += airIncA;
        if (airPhaseA >= 1) airPhaseA -= 1;
        airPhaseB += airIncB;
        if (airPhaseB >= 1) airPhaseB -= 1;
        airLfoPhase += airLfoInc;
        if (airLfoPhase >= 1) airLfoPhase -= 1;
        var airEnv = 0.015 + 0.004 * Math.sin(airLfoPhase * TWO_PI);
        var airSample = (Math.sin(airPhaseA * TWO_PI) * 0.65 + Math.sin(airPhaseB * TWO_PI) * 0.35) * airEnv;

        var sumL = airSample * 0.92;
        var sumR = airSample * 1.04;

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

          var env = 0;
          var cut = vStartCut[i];
          if (age < atk) {
            var u = age / atk;
            env = 0.14 * u;
            cut = vStartCut[i] + (vPeakCut[i] - vStartCut[i]) * u;
          } else if (age < atk + hold) {
            env = 0.14;
            cut = vPeakCut[i];
          } else {
            var r = (age - atk - hold) / rel;
            env = 0.14 * Math.exp(-r * 6.5) * (1 - r * 0.15);
            cut = vPeakCut[i] + (vStartCut[i] * 0.85 - vPeakCut[i]) * ((age - atk) / (hold + rel));
          }

          vPhaseA[i] += vIncA[i];
          if (vPhaseA[i] >= 1) vPhaseA[i] -= 1;
          vPhaseB[i] += vIncB[i];
          if (vPhaseB[i] >= 1) vPhaseB[i] -= 1;

          var raw = (fastTri(vPhaseA[i]) * 0.55 + Math.sin(vPhaseB[i] * TWO_PI) * 0.45);
          var safeCut = clamp(cut, 120, sr * 0.22);
          var alpha = 1 - Math.exp((-TWO_PI * safeCut) / sr);
          var lp = vLpState[i] + alpha * (raw - vLpState[i]);
          vLpState[i] = lp;

          var sig = lp * env;
          sumL += sig * vPanL[i];
          sumR += sig * vPanR[i];
          vAge[i] = age + dt;
        }

        // Cross-fed stereo lowpassed feedback delay (0.43s, feedback 0.34, return 0.24)
        var dReadL = delayBufL[delayIdx];
        var dReadR = delayBufR[delayIdx];
        delayLpL += delayCoeff * (dReadL - delayLpL);
        delayLpR += delayCoeff * (dReadR - delayLpR);
        delayBufL[delayIdx] = clamp(sumL + delayLpR * 0.34, -2, 2);
        delayBufR[delayIdx] = clamp(sumR + delayLpL * 0.34, -2, 2);
        delayIdx += 1;
        if (delayIdx >= delayLen) delayIdx = 0;

        out[0] = (sumL + delayLpL * 0.24) * 1.15;
        out[1] = (sumR + delayLpR * 0.24) * 1.15;
        elapsed += dt;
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
    var vFreq = new Float64Array(VOICE_COUNT);
    var vCarPhase = new Float64Array(VOICE_COUNT);
    var vModPhase = new Float64Array(VOICE_COUNT);
    var vPanL = new Float64Array(VOICE_COUNT);
    var vPanR = new Float64Array(VOICE_COUNT);
    var vNextSlot = 0;

    var kickActive = 0;
    var kickAge = 0;
    var kickPhase = 0;
    var kickDur = 0.24;

    var snareActive = 0;
    var snareAge = 0;
    var snareVel = 1;
    var snareDur = 0.1;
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
    var dt = 1 / sr;
    var invSr = dt;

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
      vFreq[idx] = freq;
      vCarPhase[idx] = 0;
      vModPhase[idx] = 0;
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
      }
      if (stepInBar === 4 || stepInBar === 12) {
        snareActive = 1;
        snareAge = 0;
        snareVel = 1.0;
      } else if (stepInBar === 15 && rand() > 0.5) {
        snareActive = 1;
        snareAge = 0;
        snareVel = 0.45;
      }
      stepIndex += 1;
      nextStepTime += stepSeconds;
    }

    return {
      step: function (out) {
        if (elapsed >= nextStepTime) {
          triggerStep();
        }

        var rL = 0;
        var rR = 0;
        for (var i = 0; i < VOICE_COUNT; i += 1) {
          if (vActive[i] === 0) continue;
          if (vDelay[i] > 0) {
            vDelay[i] -= dt;
            continue;
          }
          var age = vAge[i];
          var dur = vDur[i];
          if (age >= dur) {
            vActive[i] = 0;
            continue;
          }
          var freq = vFreq[i];
          // 2-operator 7:1 FM Rhodes bell tine with fast exponential mod index decay
          var modIndex = 1.4 * Math.exp(-age * 11.1);
          vModPhase[i] += freq * 7 * invSr;
          if (vModPhase[i] >= 1) vModPhase[i] -= 1;
          var modSig = Math.sin(vModPhase[i] * TWO_PI) * modIndex;

          vCarPhase[i] += (freq * invSr) + modSig * freq * invSr;
          vCarPhase[i] -= Math.floor(vCarPhase[i]);

          var env = age < 0.015
            ? 0.14 * (age / 0.015)
            : 0.14 * Math.exp(-(age - 0.015) * (6.2 / Math.max(0.2, dur)));
          var s = Math.sin(vCarPhase[i] * TWO_PI) * env;
          rL += s * vPanL[i];
          rR += s * vPanR[i];
          vAge[i] = age + dt;
        }

        // Warm soft saturation -> 2.2 kHz LPF -> 3.5 Hz sine tremolo
        var satL = softTanh(rL * 1.15);
        var satR = softTanh(rR * 1.15);
        rhodesLpL += rhodesLpCoeff * (satL - rhodesLpL);
        rhodesLpR += rhodesLpCoeff * (satR - rhodesLpR);

        tremPhase += tremInc;
        if (tremPhase >= 1) tremPhase -= 1;
        var trem = 0.86 + 0.08 * Math.sin(tremPhase * TWO_PI);

        var outL = rhodesLpL * trem;
        var outR = rhodesLpR * trem;

        // Soft kick drum (108 Hz -> 44 Hz exponential pitch sweep)
        if (kickActive === 1) {
          if (kickAge >= kickDur) {
            kickActive = 0;
          } else {
            var kf = 44 + 64 * Math.exp(-kickAge * 8.1);
            kickPhase += kf * invSr;
            if (kickPhase >= 1) kickPhase -= 1;
            var kEnv = kickAge < 0.006
              ? 0.24 * (kickAge / 0.006)
              : 0.24 * Math.exp(-(kickAge - 0.006) * 28.0);
            var kSig = Math.sin(kickPhase * TWO_PI) * kEnv;
            outL += kSig;
            outR += kSig;
            kickAge += dt;
          }
        }

        // Soft SVF bandpass brush snare (1850 Hz, Q 1.1)
        if (snareActive === 1) {
          if (snareAge >= snareDur) {
            snareActive = 0;
          } else {
            var noise = rand() * 2 - 1;
            var high = noise - snareLow - snareQ * snareBand;
            snareBand = clamp(snareBand + snareF * high, -2, 2);
            snareLow = clamp(snareLow + snareF * snareBand, -2, 2);
            var sEnv = snareAge < 0.008
              ? 0.095 * snareVel * (snareAge / 0.008)
              : 0.095 * snareVel * Math.exp(-(snareAge - 0.008) * 58.0);
            var sSig = snareBand * sEnv;
            outL += sSig * 0.95;
            outR += sSig * 1.05;
            snareAge += dt;
          }
        }

        // Subtle highpassed vinyl dust + faint cozy warm room bed (prevents digital silence)
        var rawWhite = rand() * 2 - 1;
        var dustRaw = rand() > 0.999 ? (rawWhite * 0.7) : (rawWhite * 0.025);
        var dustHp = dustHpCoeff * (dustHpState + dustRaw - dustHpPrev);
        dustHpPrev = dustRaw;
        dustHpState = dustHp;

        roomBrown = (roomBrown + 0.025 * rawWhite) / 1.025;
        roomLp += roomLpCoeff * (roomBrown - roomLp);
        var roomFloor = roomLp * 0.042;

        out[0] = outL + dustHp * 0.055 + roomFloor;
        out[1] = outR + dustHp * 0.052 + roomFloor * 0.97;
        elapsed += dt;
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
      var freq = shimmerPitches[Math.floor(rand() * shimmerPitches.length)];
      var pan = clamp(rand() * 1.4 - 0.7, -0.75, 0.75);
      var angle = (pan + 1) * 0.5 * HALF_PI;
      sActive[idx] = 1;
      sAge[idx] = 0;
      sFundPhase[idx] = 0;
      sOctPhase[idx] = 0;
      sFundInc[idx] = freq * invSr;
      sPanL[idx] = Math.cos(angle);
      sPanR[idx] = Math.sin(angle);
      nextShimmer = elapsed + 8 + rand() * 7;
    }

    return {
      step: function (out) {
        if (elapsed >= nextShimmer) {
          triggerShimmer();
        }

        // Sub-bass drone (A1 55 Hz + fifth E2 82.41 Hz) -> LPF 240 Hz
        subPhase += subInc;
        if (subPhase >= 1) subPhase -= 1;
        fifthPhase += fifthInc;
        if (fifthPhase >= 1) fifthPhase -= 1;
        var subRaw = Math.sin(subPhase * TWO_PI) + Math.sin(fifthPhase * TWO_PI) * 0.11;
        subLp += subLpCoeff * (subRaw - subLp);
        var subSig = subLp * 0.24;

        var outL = subSig;
        var outR = subSig;

        // LFO-swept detuned stereo SVF pads (110 Hz triangle & 110.42 Hz saw)
        lfoPhaseA += lfoIncA;
        if (lfoPhaseA >= 1) lfoPhaseA -= 1;
        lfoPhaseB += lfoIncB;
        if (lfoPhaseB >= 1) lfoPhaseB -= 1;

        padPhaseA += padIncA;
        if (padPhaseA >= 1) padPhaseA -= 1;
        padPhaseB += padIncB;
        if (padPhaseB >= 1) padPhaseB -= 1;

        var cutA = clamp(420 + 240 * Math.sin(lfoPhaseA * TWO_PI), 120, maxPadCut);
        var fA = 2 * Math.sin(Math.PI * cutA * invSr);
        var triA = fastTri(padPhaseA);
        var highA = triA - padLowA - padQ * padBandA;
        padBandA = clamp(padBandA + fA * highA, -2, 2);
        padLowA = clamp(padLowA + fA * padBandA, -2, 2);
        var pSigA = padLowA * 0.095;

        var cutB = clamp(580 + 240 * Math.sin(lfoPhaseB * TWO_PI), 140, maxPadCut);
        var fB = 2 * Math.sin(Math.PI * cutB * invSr);
        var sawB = fastSaw(padPhaseB);
        var highB = sawB - padLowB - padQ * padBandB;
        padBandB = clamp(padBandB + fB * highB, -2, 2);
        padLowB = clamp(padLowB + fB * padBandB, -2, 2);
        var pSigB = padLowB * 0.095;

        outL += pSigA * panAL + pSigB * panBL;
        outR += pSigA * panAR + pSigB * panBR;

        // Sparse crystalline dual-octave shimmer voices (6.5s)
        for (var i = 0; i < SHIMMER_COUNT; i += 1) {
          if (sActive[i] === 0) continue;
          var age = sAge[i];
          if (age >= 6.5) {
            sActive[i] = 0;
            continue;
          }
          var sInc = sFundInc[i];
          sFundPhase[i] += sInc;
          if (sFundPhase[i] >= 1) sFundPhase[i] -= 1;
          sOctPhase[i] += sInc * 2;
          if (sOctPhase[i] >= 1) sOctPhase[i] -= 1;
          var env = age < 1.4
            ? 0.075 * (age / 1.4)
            : 0.075 * Math.exp(-(age - 1.4) * 1.28);
          var shSig = (Math.sin(sFundPhase[i] * TWO_PI) + Math.sin(sOctPhase[i] * TWO_PI) * 0.3) * env;
          outL += shSig * sPanL[i];
          outR += shSig * sPanR[i];
          sAge[i] = age + dt;
        }

        out[0] = outL * 1.15;
        out[1] = outR * 1.15;
        elapsed += dt;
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

    var bActive = new Uint8Array(BOWL_COUNT);
    var bAge = new Float64Array(BOWL_COUNT);
    var bBaseDecay = new Float64Array(BOWL_COUNT);
    var bPanL = new Float64Array(BOWL_COUNT);
    var bPanR = new Float64Array(BOWL_COUNT);
    var bMalletLp = new Float64Array(BOWL_COUNT);
    var bPhases = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bIncs = new Float64Array(BOWL_COUNT * PARTIAL_COUNT);
    var bNextSlot = 0;

    var malletLpCoeff = 1 - Math.exp((-TWO_PI * 920) / sr);
    var nextBowl = 0.06;

    // Gentle continuous breathing temple harmonic bed (keeps RMS above -50 dBFS between strikes)
    var bedPhaseA = 0;
    var bedPhaseB = 0;
    var bedLfoPhase = 0;
    var bedIncA = 110.0 / sr;
    var bedIncB = 164.81 / sr;
    var bedLfoInc = 0.07 / sr;

    var elapsed = 0;
    var dt = 1 / sr;
    var invSr = dt;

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

      var fund = fundamentals[Math.floor(rand() * fundamentals.length)];
      var baseDecay = 10 + rand() * 5;
      var pan = clamp(rand() * 1.1 - 0.55, -0.75, 0.75);
      var angle = (pan + 1) * 0.5 * HALF_PI;

      bActive[idx] = 1;
      bAge[idx] = 0;
      bBaseDecay[idx] = baseDecay;
      bPanL[idx] = Math.cos(angle);
      bPanR[idx] = Math.sin(angle);
      bMalletLp[idx] = 0;

      var baseOffset = idx * PARTIAL_COUNT;
      for (var p = 0; p < PARTIAL_COUNT; p += 1) {
        bPhases[baseOffset + p] = 0;
        bIncs[baseOffset + p] = fund * ratios[p] * invSr;
      }

      nextBowl = elapsed + 5.5 + rand() * 5.0;
    }

    return {
      step: function (out) {
        if (elapsed >= nextBowl) {
          triggerBowl();
        }

        bedPhaseA += bedIncA;
        if (bedPhaseA >= 1) bedPhaseA -= 1;
        bedPhaseB += bedIncB;
        if (bedPhaseB >= 1) bedPhaseB -= 1;
        bedLfoPhase += bedLfoInc;
        if (bedLfoPhase >= 1) bedLfoPhase -= 1;
        var bedEnv = 0.012 + 0.003 * Math.sin(bedLfoPhase * TWO_PI);
        var bedSig = (Math.sin(bedPhaseA * TWO_PI) * 0.65 + Math.sin(bedPhaseB * TWO_PI) * 0.35) * bedEnv;

        var outL = bedSig * 0.96;
        var outR = bedSig * 1.04;

        for (var i = 0; i < BOWL_COUNT; i += 1) {
          if (bActive[i] === 0) continue;
          var age = bAge[i];
          var baseDecay = bBaseDecay[i];
          if (age >= baseDecay + 0.1) {
            bActive[i] = 0;
            continue;
          }

          var bowlSig = 0;

          // Soft lowpassed mallet strike transient (0..60ms)
          if (age < 0.06) {
            var n = rand() * 2 - 1;
            var mlp = bMalletLp[i] + malletLpCoeff * (n - bMalletLp[i]);
            bMalletLp[i] = mlp;
            var mEnv = age < 0.004
              ? 0.14 * (age / 0.004)
              : 0.14 * Math.exp(-(age - 0.004) * 140.0);
            bowlSig += mlp * mEnv;
          }

          // 5 modal inharmonic bronze partials
          var baseOffset = i * PARTIAL_COUNT;
          for (var p = 0; p < PARTIAL_COUNT; p += 1) {
            var pDecay = baseDecay * decayScales[p];
            if (age >= pDecay) continue;
            var ph = bPhases[baseOffset + p] + bIncs[baseOffset + p];
            if (ph >= 1) ph -= 1;
            bPhases[baseOffset + p] = ph;
            var pEnv = age < 0.035
              ? amps[p] * (age / 0.035)
              : amps[p] * Math.exp(-(age - 0.035) * (6.2 / Math.max(0.4, pDecay)));
            bowlSig += Math.sin(ph * TWO_PI) * pEnv;
          }

          outL += bowlSig * bPanL[i];
          outR += bowlSig * bPanR[i];
          bAge[i] = age + dt;
        }

        out[0] = outL * 1.1;
        out[1] = outR * 1.1;
        elapsed += dt;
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
        this.frame = new Float32Array(2);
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
        var frame = this.frame;
        var kernel = this.kernel;

        for (var i = 0; i < frameCount; i += 1) {
          kernel.step(frame);
          var l = frame[0];
          var r = frame[1];
          if (!Number.isFinite(l)) l = 0;
          if (!Number.isFinite(r)) r = 0;
          if (l > 0.98) l = 0.98;
          else if (l < -0.98) l = -0.98;
          if (r > 0.98) r = 0.98;
          else if (r < -0.98) r = -0.98;

          if (right) {
            left[i] = l;
            right[i] = r;
          } else {
            left[i] = (l + r) * 0.5;
          }
        }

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
