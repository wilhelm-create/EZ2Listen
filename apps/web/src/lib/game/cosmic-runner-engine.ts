import type { VisualizerPalette } from '@ez2listen/core';
import type { AudioFeatures } from './beat-analyzer';
import {
  BOSS_DEFEAT_SCORE,
  CosmicMothershipController,
  type CosmicBossPhase,
  type CosmicBossSnapshot,
} from './cosmic-runner-boss';
import {
  COSMIC_PILOTS,
  COSMIC_RUNNER_PROGRESS_KEY,
  COSMIC_SHIPS,
  depositRunOrbs,
  getShipDef,
  loadCosmicProgress,
  previewDraw,
  saveCosmicProgress,
  selectCosmetic,
  tryUnlock,
  type CosmicPilotDef,
  type CosmicPilotId,
  type CosmicProgress,
  type CosmicProgressStats,
  type CosmicShipDef,
  type CosmicShipId,
  type SelectCosmeticResult,
  type UnlockCosmeticResult,
} from './cosmic-runner-cosmetics';
import {
  getCosmicDailyChallenge,
  getUtcDateKey,
  type CosmicDailyChallenge,
} from './cosmic-runner-daily';
import { renderShipAndPilot } from './cosmic-runner-render-ship';
import {
  renderBackdropAndStars,
  renderChartGridAndTerrain,
  renderEntitiesAndParticles,
  renderPopups,
  type FloatingPopup,
  type NebulaBlob,
  type OrbEntity,
  type ParallaxStar,
  type Particle,
  type PlayerBolt,
  type PowerupEntity,
  type ShootingStar,
  type SpikeEntity,
  type TerrainColumn,
  type UfoEntity,
  type WorldRenderState,
} from './cosmic-runner-render-world';
import {
  COSMIC_THEMES,
  COSMIC_THEME_IDS,
  themeForGenre,
  type CosmicThemeConfig,
  type CosmicThemeId,
} from './cosmic-runner-themes';

export {
  COSMIC_PILOTS,
  COSMIC_RUNNER_PROGRESS_KEY,
  COSMIC_SHIPS,
  COSMIC_THEMES,
  COSMIC_THEME_IDS,
  depositRunOrbs,
  getCosmicDailyChallenge,
  getUtcDateKey,
  loadCosmicProgress,
  previewDraw,
  saveCosmicProgress,
  selectCosmetic,
  themeForGenre,
  tryUnlock,
  type CosmicBossPhase,
  type CosmicBossSnapshot,
  type CosmicDailyChallenge,
  type CosmicPilotDef,
  type CosmicPilotId,
  type CosmicProgress,
  type CosmicProgressStats,
  type CosmicShipDef,
  type CosmicShipId,
  type CosmicThemeConfig,
  type CosmicThemeId,
  type SelectCosmeticResult,
  type UnlockCosmeticResult,
};

export const COSMIC_RUNNER_BEST_KEY = 'ez2listen-cosmic-runner-best';

/**
 * Generous upper bound of achievable score per second (including hyperdrive,
 * 8x combo orbs, on-beat perfect shots, UFOs, and boss defeats).
 */
export const COSMIC_MAX_SCORE_PER_SECOND = 10000;

export type CosmicRunnerMode = 'classic' | 'daily' | 'zen';
export type CosmicRunnerState = 'ready' | 'playing' | 'gameover';

export type CosmicRunnerEvent =
  | 'hit'
  | 'orb'
  | 'shield'
  | 'slowmo'
  | 'shield_break'
  | 'hyperdrive'
  | 'gameover'
  | 'perfect'
  | 'ufo_destroyed'
  | 'boss_incoming'
  | 'boss_defeated'
  | 'boss_escaped';

export interface CosmicRunnerInput {
  thrust: boolean;
  fire?: boolean;
}

export interface CosmicRunnerResetOptions {
  mode?: CosmicRunnerMode;
  shipId?: CosmicShipId | string;
  pilotId?: CosmicPilotId | string;
  themeId?: CosmicThemeId;
  dateKey?: string;
}

export interface CosmicRunnerConfigureOptions {
  mode?: CosmicRunnerMode;
  shipId?: CosmicShipId | string;
  pilotId?: CosmicPilotId | string;
  themeId?: CosmicThemeId;
  dateKey?: string;
}

export interface CosmicRunnerSnapshot {
  state: CosmicRunnerState;
  mode: CosmicRunnerMode;
  zen: boolean;
  leaderboardEligible: boolean;
  elapsedSec: number;
  score: number;
  best?: number;
  lives: number;
  combo: number;
  maxCombo: number;
  distance: number;
  orbs: number;
  hyperdrive: boolean;
  shield: boolean;
  slowmo: boolean;
  slowmoRemainingSec: number;
  isNewRecord: boolean;
  shipY: number;
  spikeCount: number;
  ufoCount: number;
  orbCount: number;
  nextOrbY: number | null;
  lastEvent?: CosmicRunnerEvent | null;
  shotsFired: number;
  perfectShots: number;
  ufosDestroyed: number;
  lastShotPerfect: boolean;
  fireCooldown01: number;
  boss: CosmicBossSnapshot | null;
  bossesDefeated: number;
  bossIncoming: boolean;
  shipId: string;
  pilotId: string;
  themeId: CosmicThemeId;
}

export interface CosmicRunnerRenderOptions {
  reducedMotion?: boolean;
  palette?: VisualizerPalette;
  themeId?: CosmicThemeId;
  shipId?: CosmicShipId | string;
  pilotId?: CosmicPilotId | string;
}

const DEFAULT_SEED = 0x51a7c0de;
const MAX_DT_SEC = 1 / 20;
const COLUMN_STEP_PX = 12;
const MAX_LIVES = 3;
const MAX_COMBO = 8;
const ORB_BASE_POINTS = 50;
const UFO_DESTROY_POINTS = 250;
const PERFECT_SHOT_BASE_POINTS = 100;
const ZEN_HIT_PENALTY = 50;
const SLOWMO_DURATION_SEC = 4.0;
const FIRE_COOLDOWN_SEC = 0.28;
const PERFECT_BEAT_WINDOW_SEC = 0.11;
const PARTICLE_POOL_SIZE = 160;
const POPUP_POOL_SIZE = 18;
const STAR_COUNT = 84;
const SHOOTING_STAR_POOL_SIZE = 3;
const MAX_PLAYER_BOLTS = 24;

const DEFAULT_PALETTE: Required<VisualizerPalette> = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  if (value <= min) return min;
  if (value >= max) return max;
  return value;
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function readStoredBestScore(): number {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(COSMIC_RUNNER_BEST_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredBestScore(score: number): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(COSMIC_RUNNER_BEST_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore quota or restricted storage errors
  }
}

function distToSegmentSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 0.0001) {
    const dx = px - ax;
    const dy = py - ay;
    return dx * dx + dy * dy;
  }
  const t = clamp01(((px - ax) * abx + (py - ay) * aby) / lenSq);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy;
}

function circleIntersectsTriangle(
  cx: number,
  cy: number,
  r: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  tx: number,
  ty: number,
): boolean {
  const rSq = r * r;
  if (distToSegmentSq(cx, cy, ax, ay, tx, ty) <= rSq) return true;
  if (distToSegmentSq(cx, cy, bx, by, tx, ty) <= rSq) return true;
  if (distToSegmentSq(cx, cy, ax, ay, bx, by) <= rSq) return true;

  const d1 = (cx - bx) * (ay - by) - (ax - bx) * (cy - by);
  const d2 = (cx - tx) * (by - ty) - (bx - tx) * (cy - ty);
  const d3 = (cx - ax) * (ty - ay) - (tx - ax) * (cy - ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

const EVENT_PRIORITY: Record<CosmicRunnerEvent, number> = {
  gameover: 100,
  boss_defeated: 90,
  boss_escaped: 85,
  boss_incoming: 80,
  hit: 70,
  shield_break: 65,
  ufo_destroyed: 60,
  perfect: 50,
  hyperdrive: 40,
  shield: 30,
  slowmo: 25,
  orb: 10,
};

/**
 * Pure simulation + Canvas 2D renderer for Cosmic Beat Runner.
 */
export class CosmicRunnerEngine {
  private seed: number;
  private rng: () => number;
  private width = 1024;
  private height = 600;
  private palette: Required<VisualizerPalette> = { ...DEFAULT_PALETTE };
  private reducedMotion = false;

  private mode: CosmicRunnerMode = 'classic';
  private shipId: string = 'nova-dart';
  private pilotId: string = 'zib';
  private themeId: CosmicThemeId = 'synthwave';

  private state: CosmicRunnerState = 'ready';
  private score = 0;
  private best = 0;
  private bestAtStart = 0;
  private lives = MAX_LIVES;
  private combo = 1;
  private maxCombo = 1;
  private distance = 0;
  private distanceScore = 0;
  private orbScore = 0;
  private weaponScore = 0;
  private penaltyScore = 0;
  private orbs = 0;
  private hyperdrive = false;
  private shield = false;
  private slowmo = false;
  private slowmoRemainingSec = 0;
  private lastEvent: CosmicRunnerEvent | null = null;
  private progressDepositedThisRun = false;

  private shotsFired = 0;
  private perfectShots = 0;
  private ufosDestroyed = 0;
  private bossesDefeated = 0;
  private lastShotPerfect = false;
  private fireCooldownSec = 0;
  private muzzleFlash = 0;
  private lastBeatTimeSec = Number.NEGATIVE_INFINITY;
  private predictedNextBeatSec = Number.POSITIVE_INFINITY;
  private estimatedBeatIntervalSec = 60 / 118;
  private beatIntervals: number[] = [];

  private shipY = 300;
  private shipVy = 0;
  private shipTilt = 0;
  private invulnTimer = 0;
  private runTimeSec = 0;
  private bgClockSec = 0;
  private gridScrollPx = 0;

  private smoothBass = 0.25;
  private smoothMid = 0.25;
  private smoothTreble = 0.2;
  private smoothEnergy = 0.25;
  private bassBeatPulse = 0;
  private highBeatPulse = 0;

  private shakeTimer = 0;
  private shakeMaxSec = 0.34;
  private shakeMagPx = 9;
  private flashAlpha = 0;
  private flashColor = '#F43F5E';

  private pxSinceLastSpike = 0;
  private pxSinceLastOrb = 0;
  private lastSpikeSide: 'floor' | 'ceiling' = 'ceiling';
  private sameSideStreak = 0;
  private ufoCooldownSec = 14.0;
  private ufosSpawned = 0;
  private powerupCooldownSec = 9.0;
  private shootingStarTimer = 3.5;
  private columnCounter = 0;
  private thrustEmitAccum = 0;

  private columns: TerrainColumn[] = [];
  private spikes: SpikeEntity[] = [];
  private ufos: UfoEntity[] = [];
  private orbList: OrbEntity[] = [];
  private powerups: PowerupEntity[] = [];
  private bolts: PlayerBolt[] = [];
  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private stars: ParallaxStar[] = [];
  private nebulae: NebulaBlob[] = [];
  private shootingStars: ShootingStar[] = [];
  private boss = new CosmicMothershipController();

  constructor(seed = DEFAULT_SEED, options?: CosmicRunnerResetOptions) {
    const storedProgress = loadCosmicProgress();
    this.shipId = storedProgress.selectedShip;
    this.pilotId = storedProgress.selectedPilot;
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed);
    this.best = readStoredBestScore();
    this.bestAtStart = this.best;
    this.initPools();
    this.reset(seed, options);
  }

  private initPools(): void {
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.4,
      size: 2,
      color: '#22D3EE',
    }));

    this.popups = Array.from({ length: POPUP_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -36,
      age: 0,
      life: 0.85,
      text: '',
      color: '#22D3EE',
    }));

    this.shootingStars = Array.from({ length: SHOOTING_STAR_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.8,
    }));
  }

  private buildBackground(): void {
    const tints = ['#E2E8F0', '#C4B5FD', '#A5F3FC', '#FBCFE8'];
    this.stars = Array.from({ length: STAR_COUNT }, (_, idx) => ({
      x: this.rng() * this.width,
      y: this.rng() * this.height,
      layer: (idx % 3) as 0 | 1 | 2,
      size: 0.9 + (idx % 3) * 0.75 + this.rng() * 0.6,
      phase: this.rng() * Math.PI * 2,
      twinkleSpeed: 1.4 + this.rng() * 2.6,
      tint: tints[idx % tints.length] ?? '#E2E8F0',
    }));

    this.nebulae = [
      { xFrac: 0.22, yFrac: 0.28, rFrac: 0.34, driftSpeed: 0.08, phase: 0.2, slot: 0 },
      { xFrac: 0.68, yFrac: 0.65, rFrac: 0.38, driftSpeed: 0.06, phase: 1.9, slot: 1 },
      { xFrac: 0.48, yFrac: 0.2, rFrac: 0.28, driftSpeed: 0.07, phase: 3.4, slot: 2 },
      { xFrac: 0.85, yFrac: 0.32, rFrac: 0.26, driftSpeed: 0.05, phase: 4.8, slot: 0 },
    ];
  }

  private getShipDimensions(): { shipX: number; shipW: number; shipH: number; hitR: number } {
    const shipH = clamp(this.height * 0.073, 26, 50);
    const shipW = shipH * 1.48;
    const shipX = clamp(this.width * 0.22, 68, 240);
    const hitR = shipH * 0.36;
    return { shipX, shipW, shipH, hitR };
  }

  private getMinCorridorGap(): number {
    const { shipH } = this.getShipDimensions();
    const diff = clamp(this.distance / 4200, 0, 1);
    let gap = Math.max(shipH * 2.65, this.height * (0.36 - diff * 0.08));
    if (this.mode === 'zen') {
      gap = Math.min(this.height * 0.64, gap * 1.15);
    }
    if (this.boss.isActiveOrEntering()) {
      gap = Math.min(this.height * 0.68, gap * 1.24);
    }
    return gap;
  }

  private buildInitialTerrain(): void {
    this.columns = [];
    this.columnCounter = 0;
    const totalCols = Math.ceil((this.width + 120) / COLUMN_STEP_PX) + 2;
    for (let i = 0; i < totalCols; i++) {
      const x = -COLUMN_STEP_PX + i * COLUMN_STEP_PX;
      const prev = this.columns[this.columns.length - 1] ?? null;
      this.columns.push(this.createTerrainColumn(x, prev, 0.22, 0.2, 0.18));
    }
  }

  private createTerrainColumn(
    x: number,
    prev: TerrainColumn | null,
    bass: number,
    mid: number,
    treble: number,
  ): TerrainColumn {
    this.columnCounter += 1;
    const diff = clamp(this.distance / 4200, 0, 1);
    const minGap = this.getMinCorridorGap();
    const bossEase = this.boss.isActiveOrEntering() ? 0.78 : 1.0;

    const effectiveBass = clamp01(bass + this.bassBeatPulse * 0.45);
    const highBand = clamp01(mid * 0.56 + treble * 0.44);
    const effectiveHigh = clamp01(highBand + this.highBeatPulse * 0.45);

    const jaggedBass =
      (Math.sin(this.columnCounter * 1.45) * 0.6 + Math.cos(this.columnCounter * 2.35) * 0.4) *
      this.height *
      (0.013 + effectiveBass * 0.017) *
      bossEase;
    const jaggedHigh =
      (Math.cos(this.columnCounter * 1.55) * 0.6 + Math.sin(this.columnCounter * 2.65) * 0.4) *
      this.height *
      (0.013 + effectiveHigh * 0.017) *
      bossEase;

    const floorDepth =
      (this.height * (0.075 + diff * 0.04) +
        Math.pow(effectiveBass, 0.9) * this.height * (0.28 + diff * 0.05) +
        jaggedBass) *
      bossEase;
    const ceilingDepth =
      (this.height * (0.075 + diff * 0.04) +
        Math.pow(effectiveHigh, 0.9) * this.height * (0.27 + diff * 0.05) +
        jaggedHigh) *
      bossEase;

    let floorY = this.height - floorDepth;
    let ceilingY = ceilingDepth;

    if (prev) {
      const maxSlope = COLUMN_STEP_PX * 1.85;
      floorY = clamp(floorY, prev.floorY - maxSlope, prev.floorY + maxSlope);
      ceilingY = clamp(ceilingY, prev.ceilingY - maxSlope, prev.ceilingY + maxSlope);
    }

    ceilingY = clamp(ceilingY, 20, this.height - minGap - 20);
    floorY = clamp(floorY, ceilingY + minGap, this.height - 20);

    if (floorY - ceilingY < minGap) {
      const midY = (floorY + ceilingY) * 0.5;
      ceilingY = clamp(midY - minGap * 0.5, 20, this.height - minGap - 20);
      floorY = ceilingY + minGap;
    }

    return {
      x,
      ceilingY,
      floorY,
      bassSample: effectiveBass,
      trebleSample: effectiveHigh,
    };
  }

  private sampleCorridorAt(x: number): { ceilingY: number; floorY: number } {
    if (this.columns.length === 0) {
      return { ceilingY: this.height * 0.16, floorY: this.height * 0.84 };
    }
    const first = this.columns[0]!;
    if (x <= first.x) {
      return { ceilingY: first.ceilingY, floorY: first.floorY };
    }
    for (let i = 1; i < this.columns.length; i++) {
      const cur = this.columns[i]!;
      if (x <= cur.x) {
        const prev = this.columns[i - 1]!;
        const span = Math.max(0.001, cur.x - prev.x);
        const t = clamp01((x - prev.x) / span);
        return {
          ceilingY: prev.ceilingY + (cur.ceilingY - prev.ceilingY) * t,
          floorY: prev.floorY + (cur.floorY - prev.floorY) * t,
        };
      }
    }
    const last = this.columns[this.columns.length - 1]!;
    return { ceilingY: last.ceilingY, floorY: last.floorY };
  }

  setPalette(palette?: VisualizerPalette): void {
    if (!palette) {
      this.palette = { ...DEFAULT_PALETTE };
      return;
    }
    this.palette = {
      primary: palette.primary?.trim() || DEFAULT_PALETTE.primary,
      secondary: palette.secondary?.trim() || DEFAULT_PALETTE.secondary,
      tertiary: palette.tertiary?.trim() || DEFAULT_PALETTE.tertiary,
    };
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = Boolean(reduced);
  }

  setTheme(themeId: CosmicThemeId): void {
    this.themeId = themeId;
  }

  setCosmetics(cosmetics: { shipId?: string; pilotId?: string }): void {
    if (cosmetics.shipId) {
      this.shipId = cosmetics.shipId;
    }
    if (cosmetics.pilotId) {
      this.pilotId = cosmetics.pilotId;
    }
  }

  configure(options: CosmicRunnerConfigureOptions): void {
    if (options.shipId) {
      this.shipId = options.shipId;
    }
    if (options.pilotId) {
      this.pilotId = options.pilotId;
    }
    if (options.themeId) {
      this.themeId = options.themeId;
    }
    if (options.mode) {
      this.mode = options.mode;
      if (this.mode === 'daily') {
        const daily = getCosmicDailyChallenge(options.dateKey ?? getUtcDateKey());
        if (!options.themeId) {
          this.themeId = daily.profile;
        }
        this.estimatedBeatIntervalSec = 60 / daily.bpm;
        if (this.state === 'ready') {
          this.seed = daily.seed;
          this.rng = mulberry32(this.seed);
          this.boss.reset(this.seed, this.mode, this.height, this.width);
        }
      } else if (this.mode === 'zen' && this.state === 'ready') {
        this.boss.reset(this.seed, this.mode, this.height, this.width);
      }
    }
  }

  reset(seed?: number, options?: CosmicRunnerResetOptions): void {
    if (options?.mode) {
      this.mode = options.mode;
    }
    if (options?.shipId) {
      this.shipId = options.shipId;
    }
    if (options?.pilotId) {
      this.pilotId = options.pilotId;
    }
    if (options?.themeId) {
      this.themeId = options.themeId;
    }

    if (this.mode === 'daily') {
      const daily = getCosmicDailyChallenge(options?.dateKey ?? getUtcDateKey());
      if (typeof seed === 'number' && Number.isFinite(seed)) {
        this.seed = seed >>> 0;
      } else {
        this.seed = daily.seed;
      }
      if (!options?.themeId) {
        this.themeId = daily.profile;
      }
      this.estimatedBeatIntervalSec = 60 / daily.bpm;
    } else {
      if (typeof seed === 'number' && Number.isFinite(seed)) {
        this.seed = seed >>> 0;
      }
      this.estimatedBeatIntervalSec = 60 / 118;
    }

    this.rng = mulberry32(this.seed);

    this.best = Math.max(this.best, readStoredBestScore());
    this.bestAtStart = this.best;

    this.state = 'ready';
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 1;
    this.maxCombo = 1;
    this.distance = 0;
    this.distanceScore = 0;
    this.orbScore = 0;
    this.weaponScore = 0;
    this.penaltyScore = 0;
    this.orbs = 0;
    this.hyperdrive = false;
    this.shield = false;
    this.slowmo = false;
    this.slowmoRemainingSec = 0;
    this.lastEvent = null;
    this.progressDepositedThisRun = false;

    this.shotsFired = 0;
    this.perfectShots = 0;
    this.ufosDestroyed = 0;
    this.bossesDefeated = 0;
    this.lastShotPerfect = false;
    this.fireCooldownSec = 0;
    this.muzzleFlash = 0;
    this.lastBeatTimeSec = Number.NEGATIVE_INFINITY;
    this.predictedNextBeatSec = Number.POSITIVE_INFINITY;
    this.beatIntervals = [];

    this.shipY = this.height * 0.5;
    this.shipVy = 0;
    this.shipTilt = 0;
    this.invulnTimer = 0;
    this.runTimeSec = 0;
    this.gridScrollPx = 0;

    this.smoothBass = 0.22;
    this.smoothMid = 0.22;
    this.smoothTreble = 0.18;
    this.smoothEnergy = 0.22;
    this.bassBeatPulse = 0;
    this.highBeatPulse = 0;

    this.shakeTimer = 0;
    this.shakeMaxSec = 0.34;
    this.shakeMagPx = 9;
    this.flashAlpha = 0;
    this.pxSinceLastSpike = 240;
    this.pxSinceLastOrb = 120;
    this.lastSpikeSide = 'ceiling';
    this.sameSideStreak = 0;
    this.ufoCooldownSec = 14.0;
    this.ufosSpawned = 0;
    this.powerupCooldownSec = 8.0;
    this.shootingStarTimer = 2.8;
    this.thrustEmitAccum = 0;

    this.spikes = [];
    this.ufos = [];
    this.orbList = [];
    this.powerups = [];
    this.bolts = [];
    for (const p of this.particles) p.active = false;
    for (const pop of this.popups) pop.active = false;
    for (const ss of this.shootingStars) ss.active = false;

    this.boss.reset(this.seed, this.mode, this.height, this.width);
    this.buildBackground();
    this.buildInitialTerrain();
  }

  start(): void {
    if (this.state === 'gameover') {
      this.reset();
    }
    this.bestAtStart = Math.max(this.best, readStoredBestScore());
    this.best = this.bestAtStart;
    this.progressDepositedThisRun = false;
    this.state = 'playing';
  }

  /**
   * Deposits orbs and run statistics collected during this run into the
   * persistent localStorage progress wallet (safe to call multiple times;
   * deposits at most once per run). Useful for ending Zen runs cleanly.
   */
  finishRun(): CosmicProgress {
    return this.depositProgressIfNeeded();
  }

  private depositProgressIfNeeded(): CosmicProgress {
    const current = loadCosmicProgress();
    if (this.progressDepositedThisRun) {
      return current;
    }
    this.progressDepositedThisRun = true;
    const updated = depositRunOrbs(current, this.orbs, {
      runs: 1,
      bestCombo: this.maxCombo,
      bossesDefeated: this.bossesDefeated,
      ufosDestroyed: this.ufosDestroyed,
      perfectShots: this.perfectShots,
    });
    saveCosmicProgress(updated);
    return updated;
  }

  resize(w: number, h: number): void {
    const nextW = Math.max(120, Math.round(Number.isFinite(w) ? w : this.width));
    const nextH = Math.max(120, Math.round(Number.isFinite(h) ? h : this.height));
    if (nextW === this.width && nextH === this.height) return;

    const prevH = this.height;
    const ratioY = nextH / Math.max(1, prevH);
    const ratioX = nextW / Math.max(1, this.width);

    this.width = nextW;
    this.height = nextH;
    this.shipY = clamp(this.shipY * ratioY, 24, this.height - 24);
    this.shipVy *= ratioY;

    for (const col of this.columns) {
      col.ceilingY *= ratioY;
      col.floorY *= ratioY;
    }
    for (const s of this.stars) {
      s.x = (s.x * ratioX) % this.width;
      s.y = (s.y * ratioY) % this.height;
    }
    for (const orb of this.orbList) {
      orb.y *= ratioY;
    }
    for (const ufo of this.ufos) {
      ufo.baseY *= ratioY;
      ufo.y *= ratioY;
    }
    for (const pu of this.powerups) {
      pu.y *= ratioY;
    }
    for (const bolt of this.bolts) {
      bolt.x *= ratioX;
      bolt.y *= ratioY;
    }
    this.boss.resize(ratioX, ratioY);

    let lastX = this.columns.length > 0 ? this.columns[this.columns.length - 1]!.x : -COLUMN_STEP_PX;
    while (lastX < this.width + 120) {
      lastX += COLUMN_STEP_PX;
      const prev = this.columns[this.columns.length - 1] ?? null;
      this.columns.push(
        this.createTerrainColumn(
          lastX,
          prev,
          this.smoothBass,
          this.smoothMid,
          this.smoothTreble,
        ),
      );
    }
  }

  /**
   * Returns a safe Y coordinate inside the upcoming corridor (avoiding spikes,
   * UFOs, boss projectiles, and boss sweeping lasers) for autopilot/testing helpers.
   */
  getSafeNavigationY(lookaheadPx = 240, preferOrbs = false): number {
    const { shipX, hitR } = this.getShipDimensions();
    let safeMin = 32 + hitR;
    let safeMax = this.height - 32 - hitR;

    for (let dx = -24; dx <= lookaheadPx; dx += 20) {
      const c = this.sampleCorridorAt(shipX + dx);
      safeMin = Math.max(safeMin, c.ceilingY + hitR + 22);
      safeMax = Math.min(safeMax, c.floorY - hitR - 22);
    }

    for (let i = 0; i < this.spikes.length; i++) {
      const spike = this.spikes[i]!;
      if (spike.x < shipX - 32 || spike.x > shipX + lookaheadPx) continue;
      const local = this.sampleCorridorAt(spike.x);
      if (spike.side === 'floor') {
        safeMax = Math.min(safeMax, local.floorY - spike.height - hitR - 24);
      } else {
        safeMin = Math.max(safeMin, local.ceilingY + spike.height + hitR + 24);
      }
    }

    if (safeMin > safeMax) {
      const mid = (safeMin + safeMax) * 0.5;
      safeMin = mid - 4;
      safeMax = mid + 4;
    }

    let desiredY = (safeMin + safeMax) * 0.5;
    if (preferOrbs && safeMax - safeMin > 28) {
      const snapOrbY = this.getSnapshot().nextOrbY;
      if (snapOrbY !== null) {
        desiredY = clamp(snapOrbY, safeMin + 12, safeMax - 12);
      }
    }

    const projLookahead = Math.max(lookaheadPx * 1.8, 480);
    const laserInfo = this.boss.getLaserDangerInfoAt(shipX);
    const hasProjectileHazard = this.boss.projectiles.some(
      (p) => p.x >= shipX - 24 && p.x <= shipX + projLookahead,
    );
    const hasUfoHazard = this.ufos.some(
      (u) => u.x >= shipX - 24 && u.x <= shipX + lookaheadPx,
    );

    if (!hasProjectileHazard && !hasUfoHazard && laserInfo === null) {
      return clamp(desiredY, safeMin, safeMax);
    }

    // Score candidate heights to find the cleanest gap across spread fans, lasers, and UFOs
    const steps = 11;
    let bestY = desiredY;
    let bestScore = Number.NEGATIVE_INFINITY;
    const span = Math.max(1, safeMax - safeMin);

    for (let s = 0; s <= steps; s++) {
      const candY = safeMin + (span * s) / steps;
      let minClearance = 999;

      for (let i = 0; i < this.boss.projectiles.length; i++) {
        const p = this.boss.projectiles[i]!;
        if (p.x < shipX - 24 || p.x > shipX + projLookahead) continue;
        const tCross = p.vx < -20 ? clamp((shipX - p.x) / p.vx, 0, 1.5) : 0;
        const projY = p.y + p.vy * tCross;
        const clear = Math.abs(candY - projY) - (hitR + p.radius);
        minClearance = Math.min(minClearance, clear);
      }

      for (let i = 0; i < this.ufos.length; i++) {
        const ufo = this.ufos[i]!;
        if (ufo.x < shipX - 24 || ufo.x > shipX + lookaheadPx) continue;
        const clear = Math.abs(candY - ufo.y) - (hitR + ufo.ry);
        minClearance = Math.min(minClearance, clear);
      }

      if (laserInfo !== null) {
        const clear = Math.abs(candY - laserInfo.beamY) - (hitR + 24);
        minClearance = Math.min(minClearance, clear);
        // Prefer staying behind the sweep direction so the beam doesn't chase us into a wall
        const behindSweep = laserInfo.sweepingDown
          ? candY < laserInfo.beamY
          : candY > laserInfo.beamY;
        if (behindSweep && clear > 12) {
          minClearance += 35;
        }
      }

      const score =
        minClearance -
        Math.abs(candY - this.shipY) * 0.18 -
        Math.abs(candY - desiredY) * 0.06;
      if (score > bestScore) {
        bestScore = score;
        bestY = candY;
      }
    }

    return clamp(bestY, safeMin, safeMax);
  }

  getSnapshot(): CosmicRunnerSnapshot {
    const { shipX } = this.getShipDimensions();
    let nearestOrbX = Number.POSITIVE_INFINITY;
    let nextOrbY: number | null = null;
    for (let i = 0; i < this.orbList.length; i++) {
      const orb = this.orbList[i]!;
      if (!orb.collected && orb.x >= shipX - 18 && orb.x < nearestOrbX) {
        nearestOrbX = orb.x;
        nextOrbY = orb.y;
      }
    }

    return {
      state: this.state,
      mode: this.mode,
      zen: this.mode === 'zen',
      leaderboardEligible: this.mode !== 'zen',
      elapsedSec: Math.round(this.runTimeSec * 1000) / 1000,
      score: Math.floor(this.score),
      best: Math.floor(this.best),
      lives: this.lives,
      combo: this.combo,
      maxCombo: this.maxCombo,
      distance: Math.floor(this.distance),
      orbs: this.orbs,
      hyperdrive: this.hyperdrive,
      shield: this.shield,
      slowmo: this.slowmo,
      slowmoRemainingSec: Number(this.slowmoRemainingSec.toFixed(1)),
      isNewRecord: this.mode !== 'zen' && this.score > this.bestAtStart && this.score > 0,
      shipY: Math.round(this.shipY * 100) / 100,
      spikeCount: this.spikes.length,
      ufoCount: this.ufos.length,
      orbCount: this.orbList.length,
      nextOrbY,
      lastEvent: this.lastEvent,
      shotsFired: this.shotsFired,
      perfectShots: this.perfectShots,
      ufosDestroyed: this.ufosDestroyed,
      lastShotPerfect: this.lastShotPerfect,
      fireCooldown01: clamp01(this.fireCooldownSec / FIRE_COOLDOWN_SEC),
      boss: this.boss.getSnapshot(),
      bossesDefeated: this.bossesDefeated,
      bossIncoming: this.boss.isWarning(),
      shipId: this.shipId,
      pilotId: this.pilotId,
      themeId: this.themeId,
    };
  }

  private spawnParticle = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    color: string,
  ): void => {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]!;
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.age = 0;
        p.life = life;
        p.size = size;
        p.color = color;
        return;
      }
    }
  };

  private spawnBurst = (
    x: number,
    y: number,
    count: number,
    color: string,
    speed = 220,
  ): void => {
    const actualCount = this.reducedMotion ? Math.max(4, Math.floor(count * 0.4)) : count;
    for (let i = 0; i < actualCount; i++) {
      const angle = this.rng() * Math.PI * 2;
      const mag = speed * (0.35 + this.rng() * 0.75);
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * mag,
        Math.sin(angle) * mag,
        0.35 + this.rng() * 0.4,
        2 + this.rng() * 3.5,
        color,
      );
    }
  };

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i]!;
      if (!pop.active) {
        pop.active = true;
        pop.x = x;
        pop.y = y;
        pop.vy = -42;
        pop.age = 0;
        pop.life = 0.88;
        pop.text = text;
        pop.color = color;
        return;
      }
    }
  }

  private emitShipTrail(
    shipX: number,
    shipW: number,
    shipH: number,
    thrusting: boolean,
  ): void {
    const shipDef = getShipDef(this.shipId);
    const tailX = shipX - shipW * 0.48;
    const tailY = this.shipY + (this.rng() - 0.5) * shipH * 0.24;

    if (shipDef.trailStyle === 'comet') {
      this.spawnParticle(
        tailX,
        tailY,
        -(150 + this.rng() * 160),
        (this.rng() - 0.5) * 65,
        thrusting ? 0.42 : 0.28,
        thrusting ? 3.0 + this.rng() * 2.4 : 2.1,
        this.rng() < 0.5 ? '#FDE047' : '#F472B6',
      );
      return;
    }

    if (shipDef.trailStyle === 'shards') {
      this.spawnParticle(
        tailX,
        tailY,
        -(135 + this.rng() * 140),
        (this.rng() - 0.5) * 55,
        0.3,
        thrusting ? 2.6 + this.rng() * 2 : 1.9,
        this.rng() < 0.5 ? '#BAE6FD' : '#38BDF8',
      );
      return;
    }

    if (shipDef.trailStyle === 'ribbon') {
      const sign = this.rng() < 0.5 ? -1 : 1;
      this.spawnParticle(
        tailX,
        this.shipY + sign * shipH * 0.36,
        -(115 + this.rng() * 110),
        sign * 14,
        0.34,
        thrusting ? 2.5 : 1.8,
        '#5EEAD4',
      );
      return;
    }

    if (shipDef.trailStyle === 'rings') {
      this.spawnParticle(
        tailX,
        tailY,
        -(110 + this.rng() * 90),
        (this.rng() - 0.5) * 28,
        0.28,
        thrusting ? 2.8 : 2.0,
        this.rng() < 0.5 ? '#4ADE80' : '#22D3EE',
      );
      return;
    }

    this.spawnParticle(
      tailX,
      tailY,
      -(120 + this.rng() * 140),
      (this.rng() - 0.5) * 45,
      thrusting ? 0.34 : 0.22,
      thrusting ? 2.4 + this.rng() * 2.2 : 1.8,
      thrusting ? this.palette.secondary : this.palette.primary,
    );
  }

  private updateParticlesAndPopups(dt: number): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]!;
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }

    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i]!;
      if (!pop.active) continue;
      pop.age += dt;
      if (pop.age >= pop.life) {
        pop.active = false;
        continue;
      }
      pop.y += pop.vy * dt;
    }
  }

  private updateBackground(dt: number, scrollFactor: number): void {
    this.bgClockSec += dt;
    const layerSpeeds = [18, 42, 82];
    const warpMult = this.hyperdrive ? 3.2 : 1.0;

    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i]!;
      star.x -= layerSpeeds[star.layer]! * scrollFactor * warpMult * dt;
      if (star.x < -20) {
        star.x = this.width + 10;
        star.y = this.rng() * this.height;
      }
    }

    if (!this.reducedMotion) {
      this.shootingStarTimer -= dt;
      if (this.shootingStarTimer <= 0) {
        this.shootingStarTimer = 3.5 + this.rng() * 5.0;
        for (let i = 0; i < this.shootingStars.length; i++) {
          const ss = this.shootingStars[i]!;
          if (!ss.active) {
            ss.active = true;
            ss.x = this.width * (0.45 + this.rng() * 0.5);
            ss.y = this.height * (0.08 + this.rng() * 0.35);
            ss.vx = -(460 + this.rng() * 240);
            ss.vy = 160 + this.rng() * 140;
            ss.age = 0;
            ss.life = 0.65;
            break;
          }
        }
      }
    }

    for (let i = 0; i < this.shootingStars.length; i++) {
      const ss = this.shootingStars[i]!;
      if (!ss.active) continue;
      ss.age += dt;
      if (ss.age >= ss.life) {
        ss.active = false;
        continue;
      }
      ss.x += ss.vx * dt;
      ss.y += ss.vy * dt;
    }
  }

  private recordScoreUpdate(): void {
    const rawTotal = this.distanceScore + this.orbScore + this.weaponScore - this.penaltyScore;
    this.score = Math.max(0, Math.floor(rawTotal));
    if (this.mode !== 'zen' && this.score > this.best) {
      this.best = this.score;
      writeStoredBestScore(this.best);
    }
  }

  private handleCollisionHit(
    fromBoundary: boolean,
    pushDir: -1 | 0 | 1,
    pickEvent: (candidate: CosmicRunnerEvent) => void,
  ): void {
    if (this.invulnTimer > 0) return;

    const { shipX, hitR } = this.getShipDimensions();

    if (this.shield) {
      this.shield = false;
      this.invulnTimer = 0.9;
      pickEvent('shield_break');
      this.spawnBurst(shipX, this.shipY, 18, '#22D3EE', 240);
      this.spawnPopup(shipX + 18, this.shipY - 22, 'SHIELD!', '#22D3EE');
      if (fromBoundary) {
        const corridor = this.sampleCorridorAt(shipX);
        this.shipY = clamp(
          this.shipY + pushDir * 16,
          corridor.ceilingY + hitR + 6,
          corridor.floorY - hitR - 6,
        );
        this.shipVy = pushDir * 140;
      }
      return;
    }

    if (this.mode === 'zen') {
      // Zen mode: never loses lives or game-overs; loses combo + small score penalty + brief blink
      this.combo = 1;
      this.invulnTimer = 0.85;
      const rawBeforePenalty = Math.max(
        0,
        Math.floor(this.distanceScore + this.orbScore + this.weaponScore - this.penaltyScore),
      );
      const actualPenalty = Math.min(rawBeforePenalty, ZEN_HIT_PENALTY);
      this.penaltyScore += actualPenalty;
      if (!this.reducedMotion) {
        this.shakeTimer = 0.18;
        this.shakeMaxSec = 0.18;
        this.shakeMagPx = 5;
        this.flashAlpha = 0.2;
        this.flashColor = '#F472B6';
      }
      this.spawnBurst(shipX, this.shipY, 12, '#F472B6', 180);
      if (actualPenalty > 0) {
        this.spawnPopup(shipX + 18, this.shipY - 20, `-${actualPenalty}`, '#FDA4AF');
      }
      if (fromBoundary) {
        const corridor = this.sampleCorridorAt(shipX);
        this.shipY = clamp(
          this.shipY + pushDir * 16,
          corridor.ceilingY + hitR + 8,
          corridor.floorY - hitR - 8,
        );
        this.shipVy = pushDir * 150;
      }
      pickEvent('hit');
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.combo = 1;
    this.invulnTimer = 1.35;
    if (!this.reducedMotion) {
      this.shakeTimer = 0.34;
      this.shakeMaxSec = 0.34;
      this.shakeMagPx = 9;
      this.flashAlpha = 0.42;
      this.flashColor = '#FB7185';
    }
    this.spawnBurst(shipX, this.shipY, 24, '#FB7185', 260);
    this.spawnBurst(shipX, this.shipY, 12, '#FBBF24', 180);

    if (fromBoundary) {
      const corridor = this.sampleCorridorAt(shipX);
      this.shipY = clamp(
        this.shipY + pushDir * 18,
        corridor.ceilingY + hitR + 8,
        corridor.floorY - hitR - 8,
      );
      this.shipVy = pushDir * 175;
    }

    if (this.lives <= 0) {
      this.state = 'gameover';
      pickEvent('gameover');
      this.recordScoreUpdate();
      this.depositProgressIfNeeded();
    } else {
      pickEvent('hit');
    }
  }

  private updateBeatTracker(features: AudioFeatures): void {
    if (features.isBeat) {
      if (Number.isFinite(this.lastBeatTimeSec)) {
        const interval = this.runTimeSec - this.lastBeatTimeSec;
        if (interval >= 0.22 && interval <= 1.5) {
          this.beatIntervals.push(interval);
          if (this.beatIntervals.length > 6) {
            this.beatIntervals.shift();
          }
          let sum = 0;
          for (let i = 0; i < this.beatIntervals.length; i++) {
            sum += this.beatIntervals[i]!;
          }
          this.estimatedBeatIntervalSec = sum / this.beatIntervals.length;
        }
      }
      this.lastBeatTimeSec = this.runTimeSec;
      this.predictedNextBeatSec = this.lastBeatTimeSec + this.estimatedBeatIntervalSec;
    } else if (Number.isFinite(this.lastBeatTimeSec)) {
      const maxHorizon = Math.max(1.8, this.estimatedBeatIntervalSec * 2.5);
      if (this.runTimeSec - this.lastBeatTimeSec > maxHorizon) {
        this.predictedNextBeatSec = Number.POSITIVE_INFINITY;
      } else {
        while (this.runTimeSec > this.predictedNextBeatSec + PERFECT_BEAT_WINDOW_SEC) {
          this.predictedNextBeatSec += this.estimatedBeatIntervalSec;
        }
      }
    }
  }

  update(dtSec: number, input: CosmicRunnerInput, features: AudioFeatures): void {
    const dt = Number.isFinite(dtSec) ? clamp(dtSec, 0.0001, MAX_DT_SEC) : 1 / 60;

    const attackRate = 1 - Math.exp(-dt * 28);
    const releaseRate = 1 - Math.exp(-dt * 4.5);
    const targetBass = clamp01(features.bass);
    const targetMid = clamp01(features.mid);
    const targetTreble = clamp01(features.treble);
    const targetEnergy = clamp01(features.energy);

    this.smoothBass +=
      (targetBass - this.smoothBass) * (targetBass > this.smoothBass ? attackRate : releaseRate);
    this.smoothMid +=
      (targetMid - this.smoothMid) * (targetMid > this.smoothMid ? attackRate : releaseRate);
    this.smoothTreble +=
      (targetTreble - this.smoothTreble) *
      (targetTreble > this.smoothTreble ? attackRate : releaseRate);
    this.smoothEnergy +=
      (targetEnergy - this.smoothEnergy) *
      (targetEnergy > this.smoothEnergy ? attackRate : releaseRate);

    const pulseDecay = Math.exp(-dt * 5.2);
    this.bassBeatPulse *= pulseDecay;
    this.highBeatPulse *= pulseDecay;
    if (features.isBeat) {
      const strength = clamp01(features.beatStrength);
      const bBoost = clamp01(strength * (0.55 + targetBass * 0.55));
      const hBoost = clamp01(strength * (0.45 + (targetMid * 0.55 + targetTreble * 0.45) * 0.65));
      this.bassBeatPulse = Math.max(this.bassBeatPulse, bBoost);
      this.highBeatPulse = Math.max(this.highBeatPulse, hBoost);
    }

    if (this.state === 'ready') {
      this.updateBackground(dt, 0.45);
      this.shipY = this.height * 0.5 + Math.sin(this.bgClockSec * 2.1) * 7;
      this.shipTilt = Math.cos(this.bgClockSec * 2.1) * 0.04;
      return;
    }

    if (this.state === 'gameover') {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
      this.boss.updateEffectsOnly(dt, { rng: this.rng, spawnBurst: this.spawnBurst });
      this.updateParticlesAndPopups(dt);
      this.updateBackground(dt, 0.25);
      return;
    }

    // Playing state
    let frameEvent: CosmicRunnerEvent | null = null;
    const pickEvent = (candidate: CosmicRunnerEvent): void => {
      if (!frameEvent || EVENT_PRIORITY[candidate] > EVENT_PRIORITY[frameEvent]) {
        frameEvent = candidate;
      }
    };

    this.runTimeSec += dt;
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.fireCooldownSec = Math.max(0, this.fireCooldownSec - dt);
    this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 8);
    this.ufoCooldownSec = Math.max(0, this.ufoCooldownSec - dt);
    this.powerupCooldownSec = Math.max(0, this.powerupCooldownSec - dt);
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.6);

    if (this.slowmoRemainingSec > 0) {
      this.slowmoRemainingSec = Math.max(0, this.slowmoRemainingSec - dt);
      this.slowmo = this.slowmoRemainingSec > 0;
    } else {
      this.slowmo = false;
    }

    const prevHyper = this.hyperdrive;
    this.hyperdrive = Boolean(features.isDrop);
    if (this.hyperdrive && !prevHyper) {
      pickEvent('hyperdrive');
      const { shipX } = this.getShipDimensions();
      this.spawnPopup(shipX + 24, this.shipY - 26, 'HYPERDRIVE x2!', '#F472B6');
    }

    this.updateBeatTracker(features);

    const widthScale = clamp(this.width / 960, 0.78, 1.25);
    const rawBaseSpeed =
      this.mode === 'zen'
        ? Math.min(420, 215 + this.distance * 0.022)
        : Math.min(540, 275 + this.distance * 0.03);
    const baseSpeed = rawBaseSpeed * widthScale;
    const worldTimeScale = this.slowmo ? 0.5 : 1.0;
    const speedMult = (this.hyperdrive ? 1.4 : 1.0) * worldTimeScale;
    const scrollDx = baseSpeed * speedMult * dt;
    const worldDt = dt * worldTimeScale;

    this.updateBackground(dt, speedMult);
    this.gridScrollPx = (this.gridScrollPx + scrollDx) % 80;

    // 1. Ship Physics
    const { shipX, shipW, shipH, hitR } = this.getShipDimensions();
    const scaleY = this.height / 600;
    const thrustAccel = 1480 * scaleY;
    const gravityAccel = 1080 * scaleY;
    const maxVy = 540 * scaleY;

    if (input.thrust) {
      this.shipVy -= thrustAccel * dt;
    } else {
      this.shipVy += gravityAccel * dt;
    }
    this.shipVy *= Math.exp(-2.3 * dt);
    this.shipVy = clamp(this.shipVy, -maxVy, maxVy);
    this.shipY += this.shipVy * dt;
    this.shipTilt = clamp(this.shipVy / maxVy, -1, 1) * 0.36;

    // Engine trail particles
    this.thrustEmitAccum += dt * (input.thrust ? 48 : 18);
    const maxEmitPerFrame = this.reducedMotion ? 1 : 3;
    let emitted = 0;
    while (this.thrustEmitAccum >= 1 && emitted < maxEmitPerFrame) {
      this.thrustEmitAccum -= 1;
      emitted += 1;
      this.emitShipTrail(shipX, shipW, shipH, input.thrust);
    }

    // 1B. Weapons Firing (edge-triggered press OR held on cooldown)
    if (input.fire && this.fireCooldownSec <= 0) {
      const distLast = Math.abs(this.runTimeSec - this.lastBeatTimeSec);
      const distNext = Math.abs(this.predictedNextBeatSec - this.runTimeSec);
      const isPerfect = Math.min(distLast, distNext) <= PERFECT_BEAT_WINDOW_SEC;

      this.shotsFired += 1;
      this.fireCooldownSec = FIRE_COOLDOWN_SEC;
      this.muzzleFlash = 1.0;
      this.lastShotPerfect = isPerfect;

      if (this.bolts.length < MAX_PLAYER_BOLTS) {
        const boltY = clamp(
          this.shipY + Math.sin(this.shipTilt) * shipW * 0.25,
          16,
          this.height - 16,
        );
        this.bolts.push({
          x: shipX + shipW * 0.54,
          y: boltY,
          vx: Math.max(920, baseSpeed * 2.4),
          length: isPerfect ? 34 : 22,
          radius: isPerfect ? 5.5 : 3.2,
          damage: isPerfect ? 2 : 1,
          perfect: isPerfect,
          color: isPerfect ? '#FDE047' : this.palette.secondary,
        });
      }

      if (isPerfect) {
        this.perfectShots += 1;
        this.weaponScore += PERFECT_SHOT_BASE_POINTS * this.combo;
        pickEvent('perfect');
        this.spawnPopup(shipX + 34, this.shipY - 26, 'PERFECT!', '#FDE047');
        this.spawnBurst(shipX + shipW * 0.54, this.shipY, 7, '#FDE047', 160);
      }
    }

    // 2. Scroll Terrain Columns (Audio Chart)
    for (let i = 0; i < this.columns.length; i++) {
      this.columns[i]!.x -= scrollDx;
    }
    while (this.columns.length > 0 && this.columns[0]!.x < -COLUMN_STEP_PX * 2) {
      this.columns.shift();
    }
    let rightMostX =
      this.columns.length > 0 ? this.columns[this.columns.length - 1]!.x : -COLUMN_STEP_PX;
    while (rightMostX < this.width + 120) {
      rightMostX += COLUMN_STEP_PX;
      const prev = this.columns[this.columns.length - 1] ?? null;
      this.columns.push(
        this.createTerrainColumn(
          rightMostX,
          prev,
          this.smoothBass,
          this.smoothMid,
          this.smoothTreble,
        ),
      );
    }

    // 3. Distance & Score
    const distGain = scrollDx * 0.08;
    this.distance += distGain;
    this.distanceScore += distGain * (this.hyperdrive ? 2 : 1);

    // 4. Spawning Obstacles & Collectibles
    this.pxSinceLastSpike += scrollDx;
    this.pxSinceLastOrb += scrollDx;

    const spawnX = this.width + 36;
    const spawnCorridor = this.sampleCorridorAt(spawnX);
    const corridorGap = Math.max(shipH * 2.5, spawnCorridor.floorY - spawnCorridor.ceilingY);
    const diff = clamp(this.distance / 4200, 0, 1);
    const baseSpikeSpacing = Math.max(150, 245 - diff * 85);
    const minSpikeSpacing = this.mode === 'zen' ? baseSpikeSpacing * 1.35 : baseSpikeSpacing;

    let spawnedSpikeSide: 'floor' | 'ceiling' | null = null;
    let spawnedSpikeHeight = 0;

    if (
      this.runTimeSec >= 2.8 &&
      features.isBeat &&
      features.beatStrength >= 0.28 &&
      this.pxSinceLastSpike >= minSpikeSpacing
    ) {
      this.pxSinceLastSpike = 0;
      const bassDrive =
        (features.bassFlux ?? features.bass * 0.5) * 1.15 + features.bass * 0.35;
      const melodicDrive =
        (features.highFlux ?? (features.mid * 0.58 + features.treble * 0.42) * 0.5) * 1.35 +
        (features.mid * 0.35 + features.treble * 0.45) * 0.3;

      let side: 'floor' | 'ceiling';
      if (this.sameSideStreak >= 2) {
        side = this.lastSpikeSide === 'floor' ? 'ceiling' : 'floor';
      } else if (melodicDrive > bassDrive * 1.05) {
        side = 'ceiling';
      } else if (bassDrive > melodicDrive * 1.05) {
        side = 'floor';
      } else {
        side = this.lastSpikeSide === 'floor' ? 'ceiling' : 'floor';
      }

      if (side === this.lastSpikeSide) {
        this.sameSideStreak += 1;
      } else {
        this.lastSpikeSide = side;
        this.sameSideStreak = 1;
      }

      const fluxStrength = clamp01(features.beatStrength * 0.78 + features.flux * 1.8);
      const maxAllowedSpike = Math.max(
        shipH * 0.75,
        corridorGap - Math.max(shipH * 2.15, this.getMinCorridorGap() * 0.58),
      );
      const zenSpikeScale = this.mode === 'zen' ? 0.72 : 1.0;
      const spikeH = clamp(
        shipH * (0.85 + 1.05 * fluxStrength) * zenSpikeScale,
        shipH * (this.mode === 'zen' ? 0.62 : 0.82),
        maxAllowedSpike,
      );
      const spikeW = clamp(spikeH * 0.58, 22, 48);

      if (this.spikes.length < 24) {
        this.spikes.push({
          x: spawnX,
          side,
          width: spikeW,
          height: spikeH,
          telegraph: 1.0,
          passed: false,
        });
        spawnedSpikeSide = side;
        spawnedSpikeHeight = spikeH;
      }
    }

    // Spawn energy orbs on beats
    if (
      this.orbList.length < 28 &&
      ((features.isBeat && this.pxSinceLastOrb >= 86) || this.pxSinceLastOrb >= 205)
    ) {
      this.pxSinceLastOrb = 0;
      const safePad = Math.max(24, shipH * 0.85);
      let minOrbY = spawnCorridor.ceilingY + safePad;
      let maxOrbY = spawnCorridor.floorY - safePad;

      if (spawnedSpikeSide === 'ceiling') {
        minOrbY = Math.max(minOrbY, spawnCorridor.ceilingY + spawnedSpikeHeight + 24);
      } else if (spawnedSpikeSide === 'floor') {
        maxOrbY = Math.min(maxOrbY, spawnCorridor.floorY - spawnedSpikeHeight - 24);
      }

      if (maxOrbY > minOrbY + 10) {
        const orbY = minOrbY + this.rng() * (maxOrbY - minOrbY);
        this.orbList.push({
          x: spawnX + (spawnedSpikeSide ? 10 : 0),
          y: orbY,
          radius: clamp(shipH * 0.34, 9, 13),
          phase: this.rng() * Math.PI * 2,
          collected: false,
        });
      }
    }

    // Alien UFOs (suppressed while Mothership boss is active/warning)
    if (
      !this.boss.isBusy() &&
      this.runTimeSec >= 14.0 &&
      this.ufoCooldownSec <= 0 &&
      this.ufos.length < 1 &&
      (features.isDrop ||
        (features.isBeat && (features.beatStrength >= 0.48 || features.bass >= 0.5)) ||
        (this.ufosSpawned === 0 && this.runTimeSec >= 18.0 && features.isBeat))
    ) {
      this.ufoCooldownSec = 12.0 + this.rng() * 6.0;
      this.ufosSpawned += 1;
      const safePad = Math.max(40, shipH * 1.05);
      const midY = (spawnCorridor.ceilingY + spawnCorridor.floorY) * 0.5;
      const maxAmp = Math.max(16, Math.min(52, (corridorGap - safePad * 2) * 0.42));
      this.ufos.push({
        x: this.width + 64,
        baseY: midY,
        y: midY,
        rx: clamp(shipH * 0.72, 24, 34),
        ry: clamp(shipH * 0.36, 12, 17),
        amp: maxAmp,
        freq: 2.5 + this.rng() * 1.3,
        phase: this.rng() * Math.PI * 2,
        age: 0,
        hp: 2,
        maxHp: 2,
        hitFlash: 0,
      });
    }

    // Power-ups (Shield / Slow-mo)
    if (
      this.powerupCooldownSec <= 0 &&
      this.distance > 180 &&
      this.powerups.length < 2 &&
      features.isBeat &&
      this.rng() < 0.25
    ) {
      this.powerupCooldownSec = 13.0 + this.rng() * 5.0;
      const kind: 'shield' | 'slowmo' =
        !this.shield && (this.slowmo || this.rng() < 0.55) ? 'shield' : 'slowmo';
      const puY = spawnCorridor.ceilingY + corridorGap * (0.32 + this.rng() * 0.36);
      this.powerups.push({
        x: spawnX + 24,
        y: puY,
        kind,
        radius: clamp(shipH * 0.44, 12, 16),
        phase: this.rng() * Math.PI * 2,
        collected: false,
      });
    }

    // 5. Boss Mothership Update
    const bossCorridor = this.sampleCorridorAt(this.width * 0.78);
    const bossResult = this.boss.update({
      dt,
      worldDt,
      runTimeSec: this.runTimeSec,
      width: this.width,
      height: this.height,
      shipX,
      shipY: this.shipY,
      shipH,
      hitR,
      invulnTimer: this.invulnTimer,
      mode: this.mode,
      seed: this.seed,
      corridorCeilingY: bossCorridor.ceilingY,
      corridorFloorY: bossCorridor.floorY,
      features,
      rng: this.rng,
      spawnBurst: this.spawnBurst,
    });
    if (bossResult.event) {
      pickEvent(bossResult.event);
      if (bossResult.event === 'boss_incoming') {
        this.spawnPopup(this.width * 0.72, this.height * 0.28, 'MOTHERSHIP INCOMING!', '#FB7185');
      } else if (bossResult.event === 'boss_escaped') {
        this.spawnPopup(this.width * 0.72, this.height * 0.28, 'MOTHERSHIP ESCAPED', '#38BDF8');
      }
    }
    if (bossResult.playerHit) {
      this.handleCollisionHit(false, 0, pickEvent);
    }

    // 6. Player Laser Bolts vs UFOs & Boss (NEVER spikes)
    for (let b = this.bolts.length - 1; b >= 0; b--) {
      const bolt = this.bolts[b]!;
      const prevX = bolt.x;
      bolt.x += bolt.vx * dt;
      const tailX = Math.min(prevX, bolt.x - bolt.length);

      if (bolt.x - bolt.length > this.width + 40) {
        this.bolts.splice(b, 1);
        continue;
      }

      let consumed = false;

      // Check UFO hits
      for (let u = this.ufos.length - 1; u >= 0; u--) {
        const ufo = this.ufos[u]!;
        const xOverlap = bolt.x >= ufo.x - ufo.rx - bolt.radius && tailX <= ufo.x + ufo.rx;
        const yOverlap = Math.abs(bolt.y - ufo.y) <= ufo.ry + bolt.radius + 5;
        if (xOverlap && yOverlap) {
          consumed = true;
          ufo.hp -= bolt.damage;
          ufo.hitFlash = 0.14;
          this.spawnBurst(bolt.x, bolt.y, 7, bolt.color, 150);

          if (ufo.hp <= 0) {
            this.ufosDestroyed += 1;
            this.weaponScore += UFO_DESTROY_POINTS;
            pickEvent('ufo_destroyed');
            this.spawnBurst(ufo.x, ufo.y, 22, '#4ADE80', 260);
            this.spawnBurst(ufo.x, ufo.y, 12, '#F472B6', 200);
            this.spawnPopup(ufo.x, ufo.y - 18, `+${UFO_DESTROY_POINTS}`, '#4ADE80');
            this.ufos.splice(u, 1);
          }
          break;
        }
      }

      // Check Boss hits
      if (!consumed && this.boss.isActiveOrEntering()) {
        const bx = this.boss.x;
        const by = this.boss.y;
        const brx = this.boss.rx;
        const bry = this.boss.ry;
        const xOverlap = bolt.x >= bx - brx * 0.92 - bolt.radius && tailX <= bx + brx * 0.92;
        const yOverlap = Math.abs(bolt.y - by) <= bry * 0.85 + bolt.radius;
        if (xOverlap && yOverlap) {
          const hitResult = this.boss.applyDamage(
            bolt.damage,
            this.runTimeSec,
            this.seed,
            this.mode,
            this.spawnBurst,
          );
          if (hitResult.hit) {
            consumed = true;
            this.spawnBurst(bolt.x, bolt.y, 6, bolt.color, 170);
            if (hitResult.defeated) {
              this.bossesDefeated += 1;
              this.weaponScore += BOSS_DEFEAT_SCORE;
              pickEvent('boss_defeated');
              this.spawnPopup(
                bx,
                by - 36,
                `MOTHERSHIP DEFEATED +${BOSS_DEFEAT_SCORE}!`,
                '#FDE047',
              );
              if (!this.reducedMotion) {
                this.shakeTimer = 0.55;
                this.shakeMaxSec = 0.55;
                this.shakeMagPx = 14;
                this.flashAlpha = 0.45;
                this.flashColor = '#F472B6';
              }
            }
          }
        }
      }

      if (consumed) {
        this.bolts.splice(b, 1);
      }
    }

    // 7. Boundary, Spike, UFO, Orb & Power-up Collisions
    const shipCorridor = this.sampleCorridorAt(shipX);
    if (this.shipY - hitR <= shipCorridor.ceilingY) {
      if (this.invulnTimer > 0) {
        this.shipY = shipCorridor.ceilingY + hitR + 2;
        this.shipVy = Math.max(0, this.shipVy);
      } else {
        this.handleCollisionHit(true, 1, pickEvent);
      }
    } else if (this.shipY + hitR >= shipCorridor.floorY) {
      if (this.invulnTimer > 0) {
        this.shipY = shipCorridor.floorY - hitR - 2;
        this.shipVy = Math.min(0, this.shipVy);
      } else {
        this.handleCollisionHit(true, -1, pickEvent);
      }
    }

    // Spikes
    for (let i = this.spikes.length - 1; i >= 0; i--) {
      const spike = this.spikes[i]!;
      spike.x -= scrollDx;
      spike.telegraph = Math.max(0, spike.telegraph - worldDt * 2.6);

      if (spike.x < -spike.width - 40) {
        this.spikes.splice(i, 1);
        continue;
      }

      if (this.state === 'playing' && this.invulnTimer <= 0) {
        const local = this.sampleCorridorAt(spike.x);
        const halfW = spike.width * 0.45;
        if (spike.side === 'floor') {
          const baseY = local.floorY + 3;
          const tipY = local.floorY - spike.height;
          if (
            circleIntersectsTriangle(
              shipX,
              this.shipY,
              hitR,
              spike.x - halfW,
              baseY,
              spike.x + halfW,
              baseY,
              spike.x,
              tipY,
            )
          ) {
            this.handleCollisionHit(false, -1, pickEvent);
          }
        } else {
          const baseY = local.ceilingY - 3;
          const tipY = local.ceilingY + spike.height;
          if (
            circleIntersectsTriangle(
              shipX,
              this.shipY,
              hitR,
              spike.x - halfW,
              baseY,
              spike.x + halfW,
              baseY,
              spike.x,
              tipY,
            )
          ) {
            this.handleCollisionHit(false, 1, pickEvent);
          }
        }
      }
    }

    // Alien UFOs
    for (let i = this.ufos.length - 1; i >= 0; i--) {
      const ufo = this.ufos[i]!;
      ufo.x -= scrollDx * 1.15;
      ufo.age += worldDt;
      ufo.hitFlash = Math.max(0, ufo.hitFlash - dt);
      const local = this.sampleCorridorAt(ufo.x);
      const safeMin = local.ceilingY + ufo.ry + 14;
      const safeMax = local.floorY - ufo.ry - 14;
      const targetMid = (safeMin + safeMax) * 0.5;
      ufo.baseY += (targetMid - ufo.baseY) * Math.min(1, worldDt * 2.5);
      ufo.y = clamp(
        ufo.baseY + Math.sin(ufo.age * ufo.freq + ufo.phase) * ufo.amp,
        safeMin,
        Math.max(safeMin, safeMax),
      );

      if (ufo.x < -ufo.rx - 50) {
        this.ufos.splice(i, 1);
        continue;
      }

      if (this.state === 'playing' && this.invulnTimer <= 0) {
        const dx = (shipX - ufo.x) / (ufo.rx * 0.85 + hitR);
        const dy = (this.shipY - ufo.y) / (ufo.ry * 0.95 + hitR);
        if (dx * dx + dy * dy <= 1.0) {
          this.handleCollisionHit(false, 0, pickEvent);
        }
      }
    }

    // Orbs
    const orbCollectDist = shipH * 0.58;
    for (let i = this.orbList.length - 1; i >= 0; i--) {
      const orb = this.orbList[i]!;
      orb.x -= scrollDx;
      orb.phase += dt * 4.5;

      if (orb.x < -40 || orb.collected) {
        this.orbList.splice(i, 1);
        continue;
      }

      const dx = shipX - orb.x;
      const dy = this.shipY - orb.y;
      const grabR = orbCollectDist + orb.radius;
      if (dx * dx + dy * dy <= grabR * grabR) {
        orb.collected = true;
        this.orbs += 1;
        this.combo = Math.min(MAX_COMBO, this.combo + 1);
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const gained = ORB_BASE_POINTS * this.combo * (this.hyperdrive ? 2 : 1);
        this.orbScore += gained;
        pickEvent('orb');
        this.spawnBurst(orb.x, orb.y, 10, '#FACC15', 165);
        this.spawnPopup(
          orb.x,
          orb.y - 12,
          `+${ORB_BASE_POINTS * (this.hyperdrive ? 2 : 1)} ×${this.combo}`,
          '#FDE047',
        );
        this.orbList.splice(i, 1);
      }
    }

    // Power-ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i]!;
      pu.x -= scrollDx;
      pu.phase += dt * 3.8;

      if (pu.x < -40 || pu.collected) {
        this.powerups.splice(i, 1);
        continue;
      }

      const dx = shipX - pu.x;
      const dy = this.shipY - pu.y;
      const grabR = shipH * 0.62 + pu.radius;
      if (dx * dx + dy * dy <= grabR * grabR) {
        pu.collected = true;
        if (pu.kind === 'shield') {
          this.shield = true;
          pickEvent('shield');
          this.spawnBurst(pu.x, pu.y, 14, '#22D3EE', 190);
          this.spawnPopup(pu.x, pu.y - 16, 'SHIELD ON', '#22D3EE');
        } else {
          this.slowmo = true;
          this.slowmoRemainingSec = SLOWMO_DURATION_SEC;
          pickEvent('slowmo');
          this.spawnBurst(pu.x, pu.y, 14, '#60A5FA', 190);
          this.spawnPopup(pu.x, pu.y - 16, 'SLOW-MO 50%', '#60A5FA');
        }
        this.powerups.splice(i, 1);
      }
    }

    if (frameEvent) {
      this.lastEvent = frameEvent;
    }

    this.updateParticlesAndPopups(dt);
    this.recordScoreUpdate();
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    options?: CosmicRunnerRenderOptions,
  ): void {
    if (options?.palette) {
      this.setPalette(options.palette);
    }
    if (typeof options?.reducedMotion === 'boolean') {
      this.setReducedMotion(options.reducedMotion);
    }
    if (options?.themeId) {
      this.themeId = options.themeId;
    }
    if (options?.shipId) {
      this.shipId = options.shipId;
    }
    if (options?.pilotId) {
      this.pilotId = options.pilotId;
    }
    if (width !== this.width || height !== this.height) {
      this.resize(width, height);
    }

    const w = this.width;
    const h = this.height;
    const t = Number.isFinite(timeSec) ? timeSec : this.bgClockSec;

    ctx.save();

    if (this.shakeTimer > 0 && !this.reducedMotion) {
      const mag = (this.shakeTimer / Math.max(0.01, this.shakeMaxSec)) * this.shakeMagPx;
      const sx = Math.sin(t * 95) * mag;
      const sy = Math.cos(t * 112) * mag;
      ctx.translate(sx, sy);
    }

    const worldState: WorldRenderState = {
      w,
      h,
      t,
      themeId: this.themeId,
      palette: this.palette,
      reducedMotion: this.reducedMotion,
      hyperdrive: this.hyperdrive,
      smoothBass: this.smoothBass,
      smoothEnergy: this.smoothEnergy,
      bassBeatPulse: this.bassBeatPulse,
      gridScrollPx: this.gridScrollPx,
      stars: this.stars,
      nebulae: this.nebulae,
      shootingStars: this.shootingStars,
      columns: this.columns,
      spikes: this.spikes,
      orbs: this.orbList,
      powerups: this.powerups,
      ufos: this.ufos,
      bolts: this.bolts,
      particles: this.particles,
      popups: this.popups,
      sampleCorridorAt: (x: number) => this.sampleCorridorAt(x),
    };

    renderBackdropAndStars(ctx, worldState);
    renderChartGridAndTerrain(ctx, worldState);
    renderEntitiesAndParticles(ctx, worldState);

    this.boss.render(
      ctx,
      w,
      h,
      t,
      this.smoothBass,
      this.bassBeatPulse,
      this.palette,
      this.reducedMotion,
    );

    const { shipX, shipW, shipH } = this.getShipDimensions();
    renderShipAndPilot(ctx, {
      shipId: this.shipId,
      pilotId: this.pilotId,
      shipX,
      shipY: this.shipY,
      shipW,
      shipH,
      shipTilt: this.shipTilt,
      shipVy: this.shipVy,
      invulnTimer: this.invulnTimer,
      shield: this.shield,
      muzzleFlash: this.muzzleFlash,
      timeSec: t,
      palette: this.palette,
      reducedMotion: this.reducedMotion,
    });

    renderPopups(ctx, this.popups);

    if (this.slowmo) {
      const slowGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.25,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72,
      );
      slowGrad.addColorStop(0, 'rgba(59, 130, 246, 0)');
      slowGrad.addColorStop(1, 'rgba(37, 99, 235, 0.24)');
      ctx.fillStyle = slowGrad;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.hyperdrive) {
      const railGrad = ctx.createLinearGradient(0, 0, w, 0);
      railGrad.addColorStop(0, `${this.palette.secondary}66`);
      railGrad.addColorStop(0.5, `${this.palette.tertiary}73`);
      railGrad.addColorStop(1, `${this.palette.primary}66`);
      ctx.fillStyle = railGrad;
      ctx.fillRect(0, 0, w, 3);
      ctx.fillRect(0, h - 3, w, 3);
    }

    if (this.flashAlpha > 0.01 && !this.reducedMotion) {
      ctx.fillStyle = `${this.flashColor}`;
      ctx.globalAlpha = clamp01(this.flashAlpha);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}
