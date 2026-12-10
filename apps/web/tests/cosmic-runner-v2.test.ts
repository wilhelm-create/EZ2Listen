import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VisualizerPalette } from '@ez2listen/core';

import {
  BeatAnalyzer,
  createSyntheticBins,
  type AudioFeatures,
} from '../src/lib/game/beat-analyzer';
import {
  COSMIC_MAX_SCORE_PER_SECOND,
  COSMIC_PILOTS,
  COSMIC_RUNNER_PROGRESS_KEY,
  COSMIC_SHIPS,
  COSMIC_THEME_IDS,
  CosmicRunnerEngine,
  depositRunOrbs,
  getCosmicDailyChallenge,
  getUtcDateKey,
  loadCosmicProgress,
  previewDraw,
  saveCosmicProgress,
  selectCosmetic,
  themeForGenre,
  tryUnlock,
  type CosmicRunnerEvent,
} from '../src/lib/game/cosmic-runner-engine';
import { getDailyBossTriggerSec } from '../src/lib/game/cosmic-runner-daily';

function makeFeatures(overrides: Partial<AudioFeatures> = {}): AudioFeatures {
  return {
    bass: 0.25,
    mid: 0.25,
    treble: 0.2,
    energy: 0.24,
    flux: 0,
    isBeat: false,
    beatStrength: 0,
    isDrop: false,
    source: 'live',
    ...overrides,
  };
}

function createMockCanvasContext(): CanvasRenderingContext2D {
  const gradientStub = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => gradientStub),
    createRadialGradient: vi.fn(() => gradientStub),
    globalAlpha: 1,
    fillStyle: '#000000',
    strokeStyle: '#ffffff',
    lineWidth: 1,
    shadowBlur: 0,
    shadowColor: 'transparent',
    font: '10px monospace',
    textAlign: 'left',
  } as unknown as CanvasRenderingContext2D;
}

const DEFAULT_PALETTE: VisualizerPalette = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

describe('Daily Challenge & BeatAnalyzer synthetic daily mode', () => {
  it('generates UTC date keys and deterministic daily challenges', () => {
    expect(getUtcDateKey(new Date('2026-12-10T23:59:59Z'))).toBe('2026-12-10');
    expect(getUtcDateKey(new Date('2026-12-11T00:00:00Z'))).toBe('2026-12-11');

    const dayA1 = getCosmicDailyChallenge('2026-12-10');
    const dayA2 = getCosmicDailyChallenge('2026-12-10');
    const dayB = getCosmicDailyChallenge('2026-12-11');

    expect(dayA1).toEqual(dayA2);
    expect(dayA1.dateKey).toBe('2026-12-10');
    expect(dayA1.bpm).toBeGreaterThanOrEqual(100);
    expect(dayA1.bpm).toBeLessThanOrEqual(140);
    expect(COSMIC_THEME_IDS).toContain(dayA1.profile);
    expect(dayA1.durationHintSec).toBeGreaterThanOrEqual(60);

    expect(dayB.seed).not.toBe(dayA1.seed);
  });

  it('produces identical synthetic bins for identical seed/bpm/profile and ignores live audio in daily BeatAnalyzer', () => {
    const daily = getCosmicDailyChallenge('2026-12-10');
    const bins1 = createSyntheticBins(3.5, 128, {
      seed: daily.seed,
      bpm: daily.bpm,
      profile: daily.profile,
    });
    const bins2 = createSyntheticBins(3.5, 128, {
      seed: daily.seed,
      bpm: daily.bpm,
      profile: daily.profile,
    });
    const binsOther = createSyntheticBins(3.5, 128, {
      seed: daily.seed + 999,
      bpm: daily.bpm,
      profile: daily.profile,
    });

    expect(Array.from(bins1)).toEqual(Array.from(bins2));
    expect(Array.from(bins1)).not.toEqual(Array.from(binsOther));

    const loudLiveBins = new Uint8Array(128).fill(210);
    const analyzerDailyA = new BeatAnalyzer({
      forceSynthetic: true,
      synthetic: { seed: daily.seed, bpm: daily.bpm, profile: daily.profile },
    });
    const analyzerDailyB = new BeatAnalyzer();
    analyzerDailyB.setSyntheticSource({
      seed: daily.seed,
      bpm: daily.bpm,
      profile: daily.profile,
    });

    for (let i = 0; i < 60; i++) {
      const fA = analyzerDailyA.analyze(null, 1 / 60);
      const fB = analyzerDailyB.analyze(loudLiveBins, 1 / 60);
      expect(fA.source).toBe('daily');
      expect(fB.source).toBe('daily');
      expect(fA.energy).toBeCloseTo(fB.energy, 6);
      expect(fA.isBeat).toBe(fB.isBeat);
    }

    analyzerDailyB.setSyntheticSource(null);
    const liveAgain = analyzerDailyB.analyze(new Uint8Array(128).fill(110), 1 / 60);
    expect(liveAgain.source).toBe('live');
  });
});

describe('Zen Mode', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('never transitions to gameover after many hits, spawns no boss, and deposits orbs on finishRun', () => {
    const engine = new CosmicRunnerEngine(4242, { mode: 'zen' });
    engine.resize(960, 540);
    engine.start();

    const startSnap = engine.getSnapshot();
    expect(startSnap.mode).toBe('zen');
    expect(startSnap.zen).toBe(true);
    expect(startSnap.leaderboardEligible).toBe(false);

    // Free-fall into floor repeatedly and also feed drops past 80s
    const analyzer = new BeatAnalyzer();
    const dt = 1 / 30;
    for (let f = 0; f < 2600; f++) {
      const features = analyzer.analyze(null, dt);
      engine.update(dt, { thrust: false }, features);
      const snap = engine.getSnapshot();
      expect(snap.state).toBe('playing');
      expect(snap.boss).toBeNull();
    }

    // Collect an orb and verify finishRun deposits into progress wallet
    engine.reset(2026, { mode: 'zen' });
    engine.start();
    for (let f = 0; f < 360; f++) {
      const snap = engine.getSnapshot();
      const targetY = snap.nextOrbY ?? 270;
      engine.update(
        dt,
        { thrust: snap.shipY > targetY + 4 },
        makeFeatures({ isBeat: f % 20 === 0, beatStrength: f % 20 === 0 ? 0.5 : 0 }),
      );
      if (engine.getSnapshot().orbs >= 2) break;
    }

    const orbsCollected = engine.getSnapshot().orbs;
    expect(orbsCollected).toBeGreaterThanOrEqual(1);
    const updated = engine.finishRun();
    expect(updated.orbsBank).toBe(orbsCollected);
    expect(loadCosmicProgress().orbsBank).toBe(orbsCollected);
  });
});

describe('Weapons & On-Beat Perfect Timing', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('fires normal vs perfect shots within ±110ms of beat and supports held & edge-triggered fire', () => {
    const engine = new CosmicRunnerEngine(101);
    engine.resize(960, 540);
    engine.start();

    const dt = 1 / 60;
    // Establish beat tempo at t = 0.5s, 1.0s, 1.5s
    for (let f = 1; f <= 90; f++) {
      const isBeat = f === 30 || f === 60 || f === 90;
      engine.update(
        dt,
        { thrust: f % 2 === 0 },
        makeFeatures({ isBeat, beatStrength: isBeat ? 0.8 : 0 }),
      );
    }

    // Fire right on beat at f = 91 (~16.7ms after beat at f=90) -> PERFECT!
    engine.update(dt, { thrust: false, fire: true }, makeFeatures());
    const afterPerfect = engine.getSnapshot();
    expect(afterPerfect.shotsFired).toBe(1);
    expect(afterPerfect.perfectShots).toBe(1);
    expect(afterPerfect.lastShotPerfect).toBe(true);
    expect(afterPerfect.lastEvent).toBe('perfect');
    expect(afterPerfect.fireCooldown01).toBeGreaterThan(0.9);

    // Wait 0.25s (still off-beat: ~0.267s after beat at 1.5s, ~0.233s before predicted 2.0s)
    // Wait a couple more frames so cooldown expires (total > 0.28s) and fire off-beat
    for (let k = 0; k < 18; k++) {
      engine.update(dt, { thrust: true }, makeFeatures());
    }
    expect(engine.getSnapshot().fireCooldown01).toBe(0);

    // Fire off-beat (~0.317s after 1.5s beat, ~0.183s before 2.0s beat -> >110ms away)
    engine.update(dt, { thrust: false, fire: true }, makeFeatures());
    const afterOffBeat = engine.getSnapshot();
    expect(afterOffBeat.shotsFired).toBe(2);
    expect(afterOffBeat.perfectShots).toBe(1);
    expect(afterOffBeat.lastShotPerfect).toBe(false);

    // Held fire across 1.0s fires on ~0.28s cooldown (at least 3 additional shots)
    for (let k = 0; k < 60; k++) {
      engine.update(dt, { thrust: k % 3 === 0, fire: true }, makeFeatures());
    }
    expect(engine.getSnapshot().shotsFired).toBeGreaterThanOrEqual(5);
  });

  it('destroys UFOs with laser bolts (2 HP) and does NOT destroy spikes', () => {
    const analyzer = new BeatAnalyzer();
    const engine = new CosmicRunnerEngine(2026);
    engine.resize(1280, 720);
    engine.start();

    const dt = 1 / 30;
    let sawUfoDestroyed = false;
    let spikesSeen = 0;

    // Advance until UFO spawns, then hold fire while hovering near mid corridor
    for (let frame = 0; frame < 900; frame++) {
      const features = analyzer.analyze(null, dt);
      const snap = engine.getSnapshot();
      spikesSeen = Math.max(spikesSeen, snap.spikeCount);
      const shouldFire = snap.ufoCount > 0;
      engine.update(
        dt,
        { thrust: snap.shipY > 360, fire: shouldFire },
        features,
      );
      const after = engine.getSnapshot();
      if (after.ufosDestroyed >= 1) {
        sawUfoDestroyed = true;
        break;
      }
    }

    expect(spikesSeen).toBeGreaterThanOrEqual(2);
    expect(sawUfoDestroyed).toBe(true);
    expect(engine.getSnapshot().ufosDestroyed).toBeGreaterThanOrEqual(1);

    // Verify bolts do not destroy spikes even when firing continuously
    const spikeEngine = new CosmicRunnerEngine(777);
    spikeEngine.resize(960, 540);
    spikeEngine.start();
    for (let f = 0; f < 160; f++) {
      const snap = spikeEngine.getSnapshot();
      const isBeat = f % 15 === 0;
      spikeEngine.update(
        dt,
        { thrust: snap.shipY > 270, fire: true },
        makeFeatures({
          isBeat,
          beatStrength: isBeat ? 0.85 : 0,
          flux: isBeat ? 0.28 : 0,
          bass: 0.78,
          bassFlux: 0.3,
        }),
      );
    }
    expect(spikeEngine.getSnapshot().spikeCount).toBeGreaterThanOrEqual(2);
  });
});

describe('Boss – Mothership', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('spawns in daily mode by its trigger time, takes damage, and fires boss_defeated on defeat', () => {
    const daily = getCosmicDailyChallenge('2026-12-10');
    const triggerSec = getDailyBossTriggerSec(daily.seed);
    const engine = new CosmicRunnerEngine(daily.seed, { mode: 'daily', dateKey: daily.dateKey });
    engine.resize(1280, 720);
    engine.start();

    const analyzer = new BeatAnalyzer({
      forceSynthetic: true,
      synthetic: { seed: daily.seed, bpm: daily.bpm, profile: daily.profile },
    });

    const dt = 1 / 30;
    let sawIncoming = false;
    let sawBossActive = false;
    let sawDamage = false;
    let sawDefeated = false;
    let maxScoreBeforeDefeat = 0;

    // Run up to triggerSec + 45s while steering smoothly with PD damping and firing
    let prevShipY = engine.getSnapshot().shipY;
    const maxFrames = Math.ceil((triggerSec + 45) / dt);
    for (let f = 0; f < maxFrames; f++) {
      const features = analyzer.analyze(null, dt);
      const snap = engine.getSnapshot();
      if (snap.state === 'gameover') {
        throw new Error(`Unexpected gameover at ${snap.elapsedSec}s`);
      }

      const estVy = (snap.shipY - prevShipY) / dt;
      prevShipY = snap.shipY;
      const safeTargetY = engine.getSafeNavigationY(240, false);
      const predictedY = snap.shipY + estVy * 0.16;
      const fire = snap.ufoCount > 0 || Boolean(snap.boss?.active);
      engine.update(dt, { thrust: predictedY > safeTargetY, fire }, features);
      const after = engine.getSnapshot();

      if (after.lastEvent === 'boss_incoming' || after.bossIncoming) {
        sawIncoming = true;
      }
      if (after.boss?.active) {
        sawBossActive = true;
        expect(after.ufoCount).toBe(0);
        if (after.boss.hp01 < 1) {
          sawDamage = true;
        }
      }
      if (after.lastEvent === 'boss_defeated') {
        sawDefeated = true;
        expect(after.bossesDefeated).toBeGreaterThanOrEqual(1);
        expect(after.score).toBeGreaterThanOrEqual(maxScoreBeforeDefeat + 5000);
        break;
      }
      maxScoreBeforeDefeat = after.score;
    }

    expect(sawIncoming).toBe(true);
    expect(sawBossActive).toBe(true);
    expect(sawDamage).toBe(true);
    expect(sawDefeated).toBe(true);
    expect(engine.getSnapshot().boss).toBeNull();
  });

  it('escapes after 50s timeout when not defeated and emits boss_escaped', () => {
    const daily = getCosmicDailyChallenge('2026-12-15');
    const triggerSec = getDailyBossTriggerSec(daily.seed);
    const engine = new CosmicRunnerEngine(daily.seed, { mode: 'daily', dateKey: daily.dateKey });
    engine.resize(1280, 720);
    engine.start();

    const analyzer = new BeatAnalyzer({
      forceSynthetic: true,
      synthetic: { seed: daily.seed, bpm: daily.bpm, profile: daily.profile },
    });

    const dt = 1 / 30;
    let sawActive = false;
    let sawEscaped = false;
    let prevShipY = engine.getSnapshot().shipY;
    // Run past triggerSec + 55s without firing at boss; steer smoothly to dodge shots
    const maxFrames = Math.ceil((triggerSec + 58) / dt);
    for (let f = 0; f < maxFrames; f++) {
      const features = analyzer.analyze(null, dt);
      const snap = engine.getSnapshot();
      const estVy = (snap.shipY - prevShipY) / dt;
      prevShipY = snap.shipY;
      const safeTargetY = engine.getSafeNavigationY(240, false);
      const predictedY = snap.shipY + estVy * 0.16;
      const shouldFire = snap.ufoCount > 0 && !snap.boss?.active;
      engine.update(dt, { thrust: predictedY > safeTargetY, fire: shouldFire }, features);
      const after = engine.getSnapshot();

      if (after.state === 'gameover') {
        throw new Error(`Unexpected gameover at ${after.elapsedSec}s`);
      }
      if (after.boss?.active) {
        sawActive = true;
      }
      if (after.lastEvent === 'boss_escaped') {
        sawEscaped = true;
        expect(after.boss).toBeNull();
        break;
      }
    }

    expect(sawActive).toBe(true);
    expect(sawEscaped).toBe(true);
  });
});

describe('Cosmetics, Themes & Progress Persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('maps genres to themes accurately and renders all ships/pilots/themes cleanly', () => {
    expect(themeForGenre('Synthwave / 80s')).toBe('synthwave');
    expect(themeForGenre('DarkSynth Retro')).toBe('synthwave');
    expect(themeForGenre('Lo-Fi Hip Hop')).toBe('lofi');
    expect(themeForGenre('Chill Jazz Study')).toBe('lofi');
    expect(themeForGenre('Hard Techno / House')).toBe('techno');
    expect(themeForGenre('EDM Dance Trance Drum')).toBe('techno');
    expect(themeForGenre('Deep Ambient Sleep')).toBe('ambient');
    expect(themeForGenre('Nature Classical Meditation')).toBe('ambient');
    expect(themeForGenre(null)).toBe('synthwave');
    expect(themeForGenre('')).toBe('synthwave');

    const ctx = createMockCanvasContext();
    expect(COSMIC_SHIPS.length).toBeGreaterThanOrEqual(5);
    expect(COSMIC_PILOTS.length).toBeGreaterThanOrEqual(4);

    for (const ship of COSMIC_SHIPS) {
      expect(() => previewDraw(ctx, 'ship', ship.id, 60, 40, 1.2, 2.5, DEFAULT_PALETTE)).not.toThrow();
    }
    for (const pilot of COSMIC_PILOTS) {
      expect(() => previewDraw(ctx, 'pilot', pilot.id, 40, 40, 1.0, 1.8, DEFAULT_PALETTE)).not.toThrow();
    }

    const engine = new CosmicRunnerEngine(55);
    engine.resize(800, 500);
    engine.start();
    for (const themeId of COSMIC_THEME_IDS) {
      engine.configure({
        themeId,
        shipId: 'crystal-wing',
        pilotId: 'robo-x',
      });
      expect(() =>
        engine.render(ctx, 800, 500, 3.2, { palette: DEFAULT_PALETTE }),
      ).not.toThrow();
    }
  });

  it('handles progress persistence, corrupted JSON, unlocking, selecting, and gameover orb deposit', () => {
    // Corrupted JSON safety
    window.localStorage.setItem(COSMIC_RUNNER_PROGRESS_KEY, '{not-valid-json');
    const fallback = loadCosmicProgress();
    expect(fallback.orbsBank).toBe(0);
    expect(fallback.unlockedShips).toEqual(['nova-dart']);
    expect(fallback.unlockedPilots).toEqual(['zib']);

    // Malicious / malformed shape safety
    window.localStorage.setItem(
      COSMIC_RUNNER_PROGRESS_KEY,
      JSON.stringify({
        orbsBank: -99,
        unlockedShips: ['invalid-ship'],
        selectedShip: 'crystal-wing',
        stats: { runs: 'nope', bestCombo: -1 },
      }),
    );
    const sanitized = loadCosmicProgress();
    expect(sanitized.orbsBank).toBe(0);
    expect(sanitized.unlockedShips).toEqual(['nova-dart']);
    expect(sanitized.selectedShip).toBe('nova-dart');
    expect(sanitized.stats.bestCombo).toBe(1);

    // Deposit, unlock, select
    const deposited = depositRunOrbs(sanitized, 200, {
      runs: 1,
      bestCombo: 5,
      ufosDestroyed: 2,
      perfectShots: 4,
    });
    expect(deposited.orbsBank).toBe(200);
    expect(deposited.stats.runs).toBe(1);
    expect(deposited.stats.bestCombo).toBe(5);

    const failExpensive = tryUnlock(deposited, 'ship', 'crystal-wing');
    expect(failExpensive.ok).toBe(false);
    expect(failExpensive.reason).toBe('insufficient_orbs');

    const failLockedSelect = selectCosmetic(deposited, 'ship', 'saucer-x');
    expect(failLockedSelect.ok).toBe(false);
    expect(failLockedSelect.reason).toBe('locked');

    const unlocked = tryUnlock(deposited, 'ship', 'saucer-x');
    expect(unlocked.ok).toBe(true);
    expect(unlocked.progress.orbsBank).toBe(50);
    expect(unlocked.progress.unlockedShips).toContain('saucer-x');

    const already = tryUnlock(unlocked.progress, 'ship', 'saucer-x');
    expect(already.ok).toBe(false);
    expect(already.reason).toBe('already_unlocked');

    const selected = selectCosmetic(unlocked.progress, 'ship', 'saucer-x');
    expect(selected.ok).toBe(true);
    expect(selected.progress.selectedShip).toBe('saucer-x');

    saveCosmicProgress(selected.progress);
    const reloaded = loadCosmicProgress();
    expect(reloaded.selectedShip).toBe('saucer-x');
    expect(reloaded.orbsBank).toBe(50);
  });

  it('automatically deposits orbs at gameover in classic mode', () => {
    const engine = new CosmicRunnerEngine(2026);
    engine.resize(960, 540);
    engine.start();

    const dt = 1 / 30;
    // Collect at least 1 orb first
    for (let f = 0; f < 300; f++) {
      const snap = engine.getSnapshot();
      const targetY = snap.nextOrbY ?? 270;
      engine.update(
        dt,
        { thrust: snap.shipY > targetY + 4 },
        makeFeatures({ isBeat: f % 20 === 0, beatStrength: f % 20 === 0 ? 0.45 : 0 }),
      );
      if (engine.getSnapshot().orbs >= 2) break;
    }
    expect(engine.getSnapshot().orbs).toBeGreaterThanOrEqual(1);

    // Crash into floor until gameover
    for (let f = 0; f < 400; f++) {
      engine.update(dt, { thrust: false }, makeFeatures());
      if (engine.getSnapshot().state === 'gameover') break;
    }
    const finalOrbs = engine.getSnapshot().orbs;
    expect(engine.getSnapshot().state).toBe('gameover');
    expect(loadCosmicProgress().orbsBank).toBe(finalOrbs);
  });
});

describe('Scoring ceiling (COSMIC_MAX_SCORE_PER_SECOND)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stays well below COSMIC_MAX_SCORE_PER_SECOND in a long autopilot run with firing', () => {
    const engine = new CosmicRunnerEngine(2026, { mode: 'classic' });
    engine.resize(1280, 720);
    engine.start();

    const analyzer = new BeatAnalyzer();
    const dt = 1 / 30;
    let prevShipY = engine.getSnapshot().shipY;
    // Simulate 110 seconds of high-action autopilot play
    for (let f = 0; f < 3300; f++) {
      const features = analyzer.analyze(null, dt);
      const snap = engine.getSnapshot();
      if (snap.state === 'gameover') break;

      const estVy = (snap.shipY - prevShipY) / dt;
      prevShipY = snap.shipY;
      const safeTargetY = engine.getSafeNavigationY(240, true);
      const predictedY = snap.shipY + estVy * 0.16;
      engine.update(
        dt,
        { thrust: predictedY > safeTargetY, fire: true },
        features,
      );
    }

    const finalSnap = engine.getSnapshot();
    expect(finalSnap.elapsedSec).toBeGreaterThan(25);
    const serverLimit = COSMIC_MAX_SCORE_PER_SECOND * finalSnap.elapsedSec + 10000;
    expect(finalSnap.score).toBeLessThanOrEqual(serverLimit);
    expect(finalSnap.score / Math.max(1, finalSnap.elapsedSec)).toBeLessThan(
      COSMIC_MAX_SCORE_PER_SECOND,
    );
  });
});
