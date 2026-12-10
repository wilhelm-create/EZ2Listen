import type { VisualizerPalette } from '@ez2listen/core';
import type { AudioFeatures } from './beat-analyzer';

export const COSMIC_RUNNER_BEST_KEY = 'ez2listen-cosmic-runner-best';

export type CosmicRunnerState = 'ready' | 'playing' | 'gameover';

export type CosmicRunnerEvent =
  | 'hit'
  | 'orb'
  | 'shield'
  | 'slowmo'
  | 'shield_break'
  | 'hyperdrive'
  | 'gameover';

export interface CosmicRunnerInput {
  thrust: boolean;
}

export interface CosmicRunnerSnapshot {
  state: CosmicRunnerState;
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
}

export interface CosmicRunnerRenderOptions {
  reducedMotion?: boolean;
  palette?: VisualizerPalette;
}

interface TerrainColumn {
  x: number;
  ceilingY: number;
  floorY: number;
  bassSample: number;
  trebleSample: number;
}

interface SpikeEntity {
  x: number;
  side: 'floor' | 'ceiling';
  width: number;
  height: number;
  telegraph: number; // 0..1 remaining pre-glow
  passed: boolean;
}

interface UfoEntity {
  x: number;
  baseY: number;
  y: number;
  rx: number;
  ry: number;
  amp: number;
  freq: number;
  phase: number;
  age: number;
}

interface OrbEntity {
  x: number;
  y: number;
  radius: number;
  phase: number;
  collected: boolean;
}

interface PowerupEntity {
  x: number;
  y: number;
  kind: 'shield' | 'slowmo';
  radius: number;
  phase: number;
  collected: boolean;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
}

interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  age: number;
  life: number;
  text: string;
  color: string;
}

interface ParallaxStar {
  x: number;
  y: number;
  layer: 0 | 1 | 2;
  size: number;
  phase: number;
  twinkleSpeed: number;
  tint: string;
}

interface NebulaBlob {
  xFrac: number;
  yFrac: number;
  rFrac: number;
  driftSpeed: number;
  phase: number;
  slot: 0 | 1 | 2;
}

interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

const DEFAULT_SEED = 0x51a7c0de;
const MAX_DT_SEC = 1 / 20;
const COLUMN_STEP_PX = 12;
const MAX_LIVES = 3;
const MAX_COMBO = 8;
const ORB_BASE_POINTS = 50;
const SLOWMO_DURATION_SEC = 4.0;
const PARTICLE_POOL_SIZE = 128;
const POPUP_POOL_SIZE = 16;
const STAR_COUNT = 84;
const SHOOTING_STAR_POOL_SIZE = 3;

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

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = Number.parseInt(clean[0]! + clean[0]!, 16);
    const g = Number.parseInt(clean[1]! + clean[1]!, 16);
    const b = Number.parseInt(clean[2]! + clean[2]!, 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
  }
  return `rgba(139, 92, 246, ${clamp01(alpha)})`;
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

  // Point-in-triangle check
  const d1 = (cx - bx) * (ay - by) - (ax - bx) * (cy - by);
  const d2 = (cx - tx) * (by - ty) - (bx - tx) * (cy - ty);
  const d3 = (cx - ax) * (ty - ay) - (tx - ax) * (cy - ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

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
  private orbs = 0;
  private hyperdrive = false;
  private shield = false;
  private slowmo = false;
  private slowmoRemainingSec = 0;
  private lastEvent: CosmicRunnerEvent | null = null;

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
  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private stars: ParallaxStar[] = [];
  private nebulae: NebulaBlob[] = [];
  private shootingStars: ShootingStar[] = [];

  constructor(seed = DEFAULT_SEED) {
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed);
    this.best = readStoredBestScore();
    this.bestAtStart = this.best;
    this.initPools();
    this.reset(this.seed);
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
    return Math.max(shipH * 2.65, this.height * (0.36 - diff * 0.08));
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

    const effectiveBass = clamp01(bass + this.bassBeatPulse * 0.45);
    const highBand = clamp01(mid * 0.56 + treble * 0.44);
    const effectiveHigh = clamp01(highBand + this.highBeatPulse * 0.45);

    const jaggedBass =
      (Math.sin(this.columnCounter * 1.45) * 0.6 + Math.cos(this.columnCounter * 2.35) * 0.4) *
      this.height *
      (0.013 + effectiveBass * 0.017);
    const jaggedHigh =
      (Math.cos(this.columnCounter * 1.55) * 0.6 + Math.sin(this.columnCounter * 2.65) * 0.4) *
      this.height *
      (0.013 + effectiveHigh * 0.017);

    const floorDepth =
      this.height * (0.075 + diff * 0.04) +
      Math.pow(effectiveBass, 0.9) * this.height * (0.28 + diff * 0.05) +
      jaggedBass;
    const ceilingDepth =
      this.height * (0.075 + diff * 0.04) +
      Math.pow(effectiveHigh, 0.9) * this.height * (0.27 + diff * 0.05) +
      jaggedHigh;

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

  reset(seed?: number): void {
    if (typeof seed === 'number' && Number.isFinite(seed)) {
      this.seed = seed >>> 0;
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
    this.orbs = 0;
    this.hyperdrive = false;
    this.shield = false;
    this.slowmo = false;
    this.slowmoRemainingSec = 0;
    this.lastEvent = null;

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
    for (const p of this.particles) p.active = false;
    for (const pop of this.popups) pop.active = false;
    for (const ss of this.shootingStars) ss.active = false;

    this.buildBackground();
    this.buildInitialTerrain();
  }

  start(): void {
    if (this.state === 'gameover') {
      this.reset();
    }
    this.bestAtStart = Math.max(this.best, readStoredBestScore());
    this.best = this.bestAtStart;
    this.state = 'playing';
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

    // Ensure enough columns cover the new width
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
      isNewRecord: this.score > this.bestAtStart && this.score > 0,
      shipY: Math.round(this.shipY * 100) / 100,
      spikeCount: this.spikes.length,
      ufoCount: this.ufos.length,
      orbCount: this.orbList.length,
      nextOrbY,
      lastEvent: this.lastEvent,
    };
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    color: string,
  ): void {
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
  }

  private spawnBurst(x: number, y: number, count: number, color: string, speed = 220): void {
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
  }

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
    this.score = Math.floor(this.distanceScore + this.orbScore);
    if (this.score > this.best) {
      this.best = this.score;
      writeStoredBestScore(this.best);
    }
  }

  private handleCollisionHit(fromBoundary: boolean, pushDir: -1 | 0 | 1): void {
    if (this.invulnTimer > 0) return;

    const { shipX } = this.getShipDimensions();

    if (this.shield) {
      this.shield = false;
      this.invulnTimer = 0.9;
      this.lastEvent = 'shield_break';
      this.spawnBurst(shipX, this.shipY, 18, '#22D3EE', 240);
      this.spawnPopup(shipX + 18, this.shipY - 22, 'SHIELD!', '#22D3EE');
      if (fromBoundary) {
        const corridor = this.sampleCorridorAt(shipX);
        const { hitR } = this.getShipDimensions();
        this.shipY = clamp(
          this.shipY + pushDir * 16,
          corridor.ceilingY + hitR + 6,
          corridor.floorY - hitR - 6,
        );
        this.shipVy = pushDir * 140;
      }
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.combo = 1;
    this.invulnTimer = 1.35;
    if (!this.reducedMotion) {
      this.shakeTimer = 0.34;
      this.flashAlpha = 0.42;
      this.flashColor = '#FB7185';
    }
    this.spawnBurst(shipX, this.shipY, 24, '#FB7185', 260);
    this.spawnBurst(shipX, this.shipY, 12, '#FBBF24', 180);

    if (fromBoundary) {
      const corridor = this.sampleCorridorAt(shipX);
      const { hitR } = this.getShipDimensions();
      this.shipY = clamp(
        this.shipY + pushDir * 18,
        corridor.ceilingY + hitR + 8,
        corridor.floorY - hitR - 8,
      );
      this.shipVy = pushDir * 175;
    }

    if (this.lives <= 0) {
      this.state = 'gameover';
      this.lastEvent = 'gameover';
      this.recordScoreUpdate();
    } else {
      this.lastEvent = 'hit';
    }
  }

  update(dtSec: number, input: CosmicRunnerInput, features: AudioFeatures): void {
    const dt = Number.isFinite(dtSec) ? clamp(dtSec, 0.0001, MAX_DT_SEC) : 1 / 60;

    // Fast attack, slower release audio smoothing so chart peaks snap sharply on beats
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
      this.updateParticlesAndPopups(dt);
      this.updateBackground(dt, 0.25);
      return;
    }

    // Playing state
    this.runTimeSec += dt;
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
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
      this.lastEvent = 'hyperdrive';
      const { shipX } = this.getShipDimensions();
      this.spawnPopup(shipX + 24, this.shipY - 26, 'HYPERDRIVE x2!', '#F472B6');
    }

    const widthScale = clamp(this.width / 960, 0.78, 1.25);
    const baseSpeed = Math.min(540, 275 + this.distance * 0.03) * widthScale;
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
      const tailX = shipX - shipW * 0.48;
      const tailY = this.shipY + (this.rng() - 0.5) * shipH * 0.24;
      this.spawnParticle(
        tailX,
        tailY,
        -(120 + this.rng() * 140),
        (this.rng() - 0.5) * 45,
        input.thrust ? 0.34 : 0.22,
        input.thrust ? 2.4 + this.rng() * 2.2 : 1.8,
        input.thrust ? this.palette.secondary : this.palette.primary,
      );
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
    const minSpikeSpacing = Math.max(150, 245 - diff * 85);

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
        shipH * 0.85,
        corridorGap - Math.max(shipH * 2.15, this.getMinCorridorGap() * 0.58),
      );
      const spikeH = clamp(
        shipH * (0.85 + 1.05 * fluxStrength),
        shipH * 0.82,
        maxAllowedSpike,
      );
      const spikeW = clamp(spikeH * 0.58, 24, 48);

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

    // Spawn energy orbs on beats (or steady melodic rhythm)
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

    // Rare Alien UFO appearing between ~15-25s on strong bass kicks or drops, then rare-ish
    if (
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
      });
    }

    // Rare Power-ups (Shield / Slow-mo)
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
      const puY =
        spawnCorridor.ceilingY +
        corridorGap * (0.32 + this.rng() * 0.36);
      this.powerups.push({
        x: spawnX + 24,
        y: puY,
        kind,
        radius: clamp(shipH * 0.44, 12, 16),
        phase: this.rng() * Math.PI * 2,
        collected: false,
      });
    }

    // 5. Move Entities & Resolve Collisions
    // Boundary check at shipX
    const shipCorridor = this.sampleCorridorAt(shipX);
    if (this.shipY - hitR <= shipCorridor.ceilingY) {
      if (this.invulnTimer > 0) {
        this.shipY = shipCorridor.ceilingY + hitR + 2;
        this.shipVy = Math.max(0, this.shipVy);
      } else {
        this.handleCollisionHit(true, 1);
      }
    } else if (this.shipY + hitR >= shipCorridor.floorY) {
      if (this.invulnTimer > 0) {
        this.shipY = shipCorridor.floorY - hitR - 2;
        this.shipVy = Math.min(0, this.shipVy);
      } else {
        this.handleCollisionHit(true, -1);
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
            this.handleCollisionHit(false, -1);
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
            this.handleCollisionHit(false, 1);
          }
        }
      }
    }

    // Alien UFOs
    for (let i = this.ufos.length - 1; i >= 0; i--) {
      const ufo = this.ufos[i]!;
      ufo.x -= scrollDx * 1.15;
      ufo.age += worldDt;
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
          this.handleCollisionHit(false, 0);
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
        this.lastEvent = 'orb';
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
          this.lastEvent = 'shield';
          this.spawnBurst(pu.x, pu.y, 14, '#22D3EE', 190);
          this.spawnPopup(pu.x, pu.y - 16, 'SHIELD ON', '#22D3EE');
        } else {
          this.slowmo = true;
          this.slowmoRemainingSec = SLOWMO_DURATION_SEC;
          this.lastEvent = 'slowmo';
          this.spawnBurst(pu.x, pu.y, 14, '#60A5FA', 190);
          this.spawnPopup(pu.x, pu.y - 16, 'SLOW-MO 50%', '#60A5FA');
        }
        this.powerups.splice(i, 1);
      }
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
    if (width !== this.width || height !== this.height) {
      this.resize(width, height);
    }

    const w = this.width;
    const h = this.height;
    const t = Number.isFinite(timeSec) ? timeSec : this.bgClockSec;

    ctx.save();

    // Screen shake transform when hit
    if (this.shakeTimer > 0 && !this.reducedMotion) {
      const mag = (this.shakeTimer / 0.34) * 9;
      const sx = Math.sin(t * 95) * mag;
      const sy = Math.cos(t * 112) * mag;
      ctx.translate(sx, sy);
    }

    // 1. Deep Space Background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#030511');
    skyGrad.addColorStop(0.5, '#090e26');
    skyGrad.addColorStop(1, '#040714');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft Nebula Blobs
    const palColors = [this.palette.primary, this.palette.secondary, this.palette.tertiary];
    for (let i = 0; i < this.nebulae.length; i++) {
      const nb = this.nebulae[i]!;
      const nx =
        ((nb.xFrac * w - t * nb.driftSpeed * 18) % (w * 1.2) + w * 1.2) % (w * 1.2) -
        w * 0.1;
      const ny = nb.yFrac * h + Math.sin(t * 0.35 + nb.phase) * 16;
      const r = nb.rFrac * Math.min(w, h);
      const col = palColors[nb.slot] ?? this.palette.primary;
      const nebGrad = ctx.createRadialGradient(nx, ny, 0, nx, ny, r);
      nebGrad.addColorStop(0, hexToRgba(col, 0.16 + this.smoothEnergy * 0.08));
      nebGrad.addColorStop(0.55, hexToRgba(col, 0.05));
      nebGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebGrad;
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Ringed Planet pulsing gently with bass
    this.renderRingedPlanet(ctx, w, h, t);

    // 4. Parallax Stars & Hyperdrive Warp Streaks
    const starLimit = this.reducedMotion ? Math.ceil(this.stars.length * 0.5) : this.stars.length;
    for (let i = 0; i < starLimit; i++) {
      const star = this.stars[i]!;
      const twinkle = 0.45 + 0.55 * Math.sin(t * star.twinkleSpeed + star.phase);
      ctx.globalAlpha = clamp01(0.28 + twinkle * 0.72);
      if (this.hyperdrive && !this.reducedMotion) {
        const streakLen = 18 + star.layer * 20;
        ctx.strokeStyle = star.layer === 2 ? this.palette.secondary : star.tint;
        ctx.lineWidth = star.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(star.x + streakLen, star.y);
        ctx.stroke();
      } else {
        ctx.fillStyle = star.tint;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Shooting Stars
    for (let i = 0; i < this.shootingStars.length; i++) {
      const ss = this.shootingStars[i]!;
      if (!ss.active) continue;
      const lifeRatio = 1 - ss.age / ss.life;
      ctx.save();
      ctx.globalAlpha = clamp01(lifeRatio);
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.09, ss.y - ss.vy * 0.09);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Audio Chart Grid & dB/Hz Axis Aesthetic
    this.renderChartGrid(ctx, w, h);

    // 6. Neon Audio Chart Ceiling & Floor Terrain
    this.renderTerrainChart(ctx, w, h);

    // 7. Spikes with Pre-Glow Telegraph
    this.renderSpikes(ctx, t);

    // 8. Orbs & Power-Ups
    this.renderOrbs(ctx, t);
    this.renderPowerups(ctx, t);

    // 9. Alien UFOs
    this.renderUfos(ctx, t);

    // 10. Particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]!;
      if (!p.active) continue;
      const alpha = 1 - p.age / p.life;
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 11. Player Spaceship & Green Alien Pilot
    this.renderPlayerShip(ctx, t);

    // 12. Floating Score Popups
    this.renderPopups(ctx);

    // 13. Atmospheric Power-up / Hit Overlays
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
      railGrad.addColorStop(0, hexToRgba(this.palette.secondary, 0.4));
      railGrad.addColorStop(0.5, hexToRgba(this.palette.tertiary, 0.45));
      railGrad.addColorStop(1, hexToRgba(this.palette.primary, 0.4));
      ctx.fillStyle = railGrad;
      ctx.fillRect(0, 0, w, 3);
      ctx.fillRect(0, h - 3, w, 3);
    }

    if (this.flashAlpha > 0.01 && !this.reducedMotion) {
      ctx.fillStyle = hexToRgba(this.flashColor, this.flashAlpha);
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  private renderRingedPlanet(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
  ): void {
    const px = w * 0.78;
    const py = h * 0.24 + Math.sin(t * 0.4) * 5;
    const baseR = clamp(Math.min(w, h) * 0.078, 28, 62);
    const pulseR = baseR * (1 + this.smoothBass * 0.1);

    ctx.save();
    ctx.translate(px, py);

    // Back ring half
    ctx.save();
    ctx.rotate(-0.34);
    ctx.strokeStyle = hexToRgba(this.palette.secondary, 0.34 + this.smoothBass * 0.22);
    ctx.lineWidth = Math.max(3, pulseR * 0.14);
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, pulseR * 1.85, pulseR * 0.46, 0, Math.PI, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();

    // Planet glow
    const halo = ctx.createRadialGradient(0, 0, pulseR * 0.7, 0, 0, pulseR * 1.9);
    halo.addColorStop(0, hexToRgba(this.palette.primary, 0.28));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Planet body
    const bodyGrad = ctx.createLinearGradient(-pulseR, -pulseR, pulseR, pulseR);
    bodyGrad.addColorStop(0, this.palette.tertiary);
    bodyGrad.addColorStop(0.55, this.palette.primary);
    bodyGrad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.fill();

    // Front ring half
    ctx.save();
    ctx.rotate(-0.34);
    ctx.strokeStyle = hexToRgba(this.palette.secondary, 0.65 + this.smoothBass * 0.25);
    ctx.lineWidth = Math.max(3, pulseR * 0.14);
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, pulseR * 1.85, pulseR * 0.46, 0, 0, Math.PI);
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private renderChartGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    const gridSpacing = 80;

    // Subtle vertical frequency grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -this.gridScrollPx; x < w; x += gridSpacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    // Horizontal dB lines
    const rows = 6;
    for (let r = 1; r < rows; r++) {
      const y = (h / rows) * r;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Left dB ticks & bottom Hz ticks
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.beginPath();
    for (let r = 1; r < rows; r++) {
      const y = (h / rows) * r;
      ctx.moveTo(0, y);
      ctx.lineTo(9, y);
    }
    for (let x = -this.gridScrollPx; x < w; x += gridSpacing) {
      ctx.moveTo(x, h);
      ctx.lineTo(x, h - 8);
    }
    ctx.stroke();

    if (typeof ctx.fillText === 'function') {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.48)';
      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      const dbLabels = ['0 dB', '-6 dB', '-12 dB', '-18 dB', '-24 dB'];
      for (let r = 1; r < rows; r++) {
        const y = (h / rows) * r;
        const label = dbLabels[r - 1];
        if (label) {
          ctx.fillText(label, 14, y - 4);
        }
      }
      const hzLabels = ['60 Hz', '250 Hz', '1 kHz', '4 kHz', '12 kHz'];
      for (let i = 0; i < hzLabels.length; i++) {
        const hx = Math.round(w * (0.14 + i * 0.18));
        ctx.fillText(hzLabels[i]!, hx, h - 11);
      }
    }

    ctx.restore();
  }

  private renderTerrainChart(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    if (this.columns.length < 2) return;
    ctx.save();

    // Ceiling gradient fill
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    ceilGrad.addColorStop(0, hexToRgba(this.palette.primary, 0.45));
    ceilGrad.addColorStop(0.7, hexToRgba(this.palette.tertiary, 0.18));
    ceilGrad.addColorStop(1, 'rgba(15, 23, 42, 0.04)');

    ctx.beginPath();
    ctx.moveTo(this.columns[0]!.x, 0);
    for (let i = 0; i < this.columns.length; i++) {
      ctx.lineTo(this.columns[i]!.x, this.columns[i]!.ceilingY);
    }
    ctx.lineTo(this.columns[this.columns.length - 1]!.x, 0);
    ctx.closePath();
    ctx.fillStyle = ceilGrad;
    ctx.fill();

    // Floor gradient fill
    const floorGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
    floorGrad.addColorStop(0, 'rgba(15, 23, 42, 0.04)');
    floorGrad.addColorStop(0.3, hexToRgba(this.palette.secondary, 0.2));
    floorGrad.addColorStop(1, hexToRgba(this.palette.primary, 0.5));

    ctx.beginPath();
    ctx.moveTo(this.columns[0]!.x, h);
    for (let i = 0; i < this.columns.length; i++) {
      ctx.lineTo(this.columns[i]!.x, this.columns[i]!.floorY);
    }
    ctx.lineTo(this.columns[this.columns.length - 1]!.x, h);
    ctx.closePath();
    ctx.fillStyle = floorGrad;
    ctx.fill();

    // Subtle vertical spectrum bars inside the chart area
    ctx.strokeStyle = hexToRgba(this.palette.secondary, 0.16);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < this.columns.length; i += 2) {
      const col = this.columns[i]!;
      ctx.moveTo(col.x, h);
      ctx.lineTo(col.x, col.floorY + 4);
      ctx.moveTo(col.x, 0);
      ctx.lineTo(col.x, col.ceilingY - 4);
    }
    ctx.stroke();

    // Neon glowing ceiling line
    ctx.shadowColor = this.palette.tertiary;
    ctx.shadowBlur = this.reducedMotion ? 0 : 12;
    ctx.strokeStyle = this.palette.tertiary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i]!;
      if (i === 0) ctx.moveTo(col.x, col.ceilingY);
      else ctx.lineTo(col.x, col.ceilingY);
    }
    ctx.stroke();

    // Neon glowing floor line
    ctx.shadowColor = this.palette.secondary;
    ctx.strokeStyle = this.palette.secondary;
    ctx.beginPath();
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i]!;
      if (i === 0) ctx.moveTo(col.x, col.floorY);
      else ctx.lineTo(col.x, col.floorY);
    }
    ctx.stroke();

    // Crisp bright inner core line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i]!;
      if (i === 0) ctx.moveTo(col.x, col.ceilingY);
      else ctx.lineTo(col.x, col.ceilingY);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i]!;
      if (i === 0) ctx.moveTo(col.x, col.floorY);
      else ctx.lineTo(col.x, col.floorY);
    }
    ctx.stroke();

    ctx.restore();
  }

  private renderSpikes(ctx: CanvasRenderingContext2D, t: number): void {
    for (let i = 0; i < this.spikes.length; i++) {
      const spike = this.spikes[i]!;
      const local = this.sampleCorridorAt(spike.x);
      const halfW = spike.width * 0.5;
      const baseY = spike.side === 'floor' ? local.floorY + 3 : local.ceilingY - 3;
      const tipY =
        spike.side === 'floor' ? local.floorY - spike.height : local.ceilingY + spike.height;

      ctx.save();

      // Pre-glow telegraph aura when spike is charging in
      if (spike.telegraph > 0) {
        const pulse = 0.55 + 0.45 * Math.sin(t * 28);
        const teleAlpha = spike.telegraph * (0.38 + pulse * 0.24);
        ctx.strokeStyle = `rgba(251, 113, 133, ${teleAlpha})`;
        ctx.lineWidth = 2;
        if (typeof ctx.setLineDash === 'function') {
          ctx.setLineDash([4, 4]);
        }
        ctx.beginPath();
        ctx.moveTo(spike.x, baseY);
        ctx.lineTo(spike.x, tipY);
        ctx.stroke();
        if (typeof ctx.setLineDash === 'function') {
          ctx.setLineDash([]);
        }
      }

      // Outer crystal shard
      const grad = ctx.createLinearGradient(spike.x, baseY, spike.x, tipY);
      grad.addColorStop(0, '#BE185D');
      grad.addColorStop(0.55, '#F43F5E');
      grad.addColorStop(1, '#FDA4AF');

      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = this.reducedMotion ? 0 : 14;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(spike.x - halfW, baseY);
      ctx.lineTo(spike.x, tipY);
      ctx.lineTo(spike.x + halfW, baseY);
      ctx.closePath();
      ctx.fill();

      // Inner crystal facet highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(spike.x - halfW * 0.25, baseY);
      ctx.lineTo(spike.x, tipY);
      ctx.lineTo(spike.x + halfW * 0.14, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  private renderOrbs(ctx: CanvasRenderingContext2D, t: number): void {
    for (let i = 0; i < this.orbList.length; i++) {
      const orb = this.orbList[i]!;
      const bobY = orb.y + Math.sin(orb.phase) * 3.5;
      const r = orb.radius;

      ctx.save();
      ctx.translate(orb.x, bobY);

      // Outer aura
      const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
      aura.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
      aura.addColorStop(0.55, 'rgba(34, 211, 238, 0.26)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Rotating energy ring
      ctx.rotate(t * 2.8 + orb.phase);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.08, 0.2, Math.PI * 1.65);
      ctx.stroke();

      // Bright core diamond/note
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.65);
      ctx.lineTo(r * 0.55, 0);
      ctx.lineTo(0, r * 0.65);
      ctx.lineTo(-r * 0.55, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  private renderPowerups(ctx: CanvasRenderingContext2D, t: number): void {
    for (let i = 0; i < this.powerups.length; i++) {
      const pu = this.powerups[i]!;
      const bobY = pu.y + Math.sin(pu.phase) * 4;
      const r = pu.radius;
      const isShield = pu.kind === 'shield';
      const primary = isShield ? '#22D3EE' : '#60A5FA';

      ctx.save();
      ctx.translate(pu.x, bobY);

      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2);
      halo.addColorStop(0, hexToRgba(primary, 0.55));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
      ctx.fill();

      // Hexagon frame
      ctx.save();
      ctx.rotate(t * 1.5);
      ctx.strokeStyle = primary;
      ctx.fillStyle = 'rgba(10, 16, 36, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const hx = Math.cos(ang) * r;
        const hy = Math.sin(ang) * r;
        if (k === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Inner emblem
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      if (isShield) {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.48);
        ctx.lineTo(r * 0.42, -r * 0.24);
        ctx.lineTo(r * 0.34, r * 0.25);
        ctx.lineTo(0, r * 0.52);
        ctx.lineTo(-r * 0.34, r * 0.25);
        ctx.lineTo(-r * 0.42, -r * 0.24);
        ctx.closePath();
        ctx.stroke();
      } else {
        // Hourglass glyph for Slow-mo
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, -r * 0.42);
        ctx.lineTo(r * 0.35, -r * 0.42);
        ctx.lineTo(-r * 0.35, r * 0.42);
        ctx.lineTo(r * 0.35, r * 0.42);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderUfos(ctx: CanvasRenderingContext2D, t: number): void {
    for (let i = 0; i < this.ufos.length; i++) {
      const ufo = this.ufos[i]!;
      ctx.save();
      ctx.translate(ufo.x, ufo.y);

      // Green tractor beam glow underneath
      const beamH = ufo.ry * 3.1;
      const beamGrad = ctx.createLinearGradient(0, ufo.ry * 0.3, 0, beamH);
      beamGrad.addColorStop(0, 'rgba(74, 222, 128, 0.38)');
      beamGrad.addColorStop(1, 'rgba(74, 222, 128, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-ufo.rx * 0.32, ufo.ry * 0.3);
      ctx.lineTo(ufo.rx * 0.32, ufo.ry * 0.3);
      ctx.lineTo(ufo.rx * 0.92, beamH);
      ctx.lineTo(-ufo.rx * 0.92, beamH);
      ctx.closePath();
      ctx.fill();

      // Glass dome with little green alien
      ctx.fillStyle = 'rgba(167, 243, 208, 0.26)';
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -ufo.ry * 0.3, ufo.rx * 0.42, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // Alien silhouette inside UFO dome
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(0, -ufo.ry * 0.52, ufo.rx * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(-ufo.rx * 0.06, -ufo.ry * 0.54, 1.8, 0, Math.PI * 2);
      ctx.arc(ufo.rx * 0.06, -ufo.ry * 0.54, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Metallic saucer body
      const hullGrad = ctx.createLinearGradient(0, -ufo.ry, 0, ufo.ry);
      hullGrad.addColorStop(0, '#94A3B8');
      hullGrad.addColorStop(0.5, '#334155');
      hullGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (typeof ctx.ellipse === 'function') {
        ctx.ellipse(0, 0, ufo.rx, ufo.ry * 0.72, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(0, 0, ufo.rx * 0.7, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      // Rotating rim lights
      const bulbCount = 5;
      for (let b = 0; b < bulbCount; b++) {
        const phase = (t * 4.5 + (b / bulbCount) * Math.PI * 2) % (Math.PI * 2);
        const bx = Math.cos(phase) * (ufo.rx * 0.74);
        const by = Math.sin(phase) * (ufo.ry * 0.26);
        if (Math.sin(phase) > -0.25) {
          ctx.fillStyle = b % 2 === 0 ? '#4ADE80' : '#22D3EE';
          ctx.beginPath();
          ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  private renderPlayerShip(ctx: CanvasRenderingContext2D, t: number): void {
    const { shipX, shipW, shipH } = this.getShipDimensions();

    ctx.save();
    ctx.translate(shipX, this.shipY);

    // Invulnerability blink
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) {
      ctx.globalAlpha = 0.36;
    }

    ctx.rotate(this.shipTilt);

    const halfW = shipW * 0.5;
    const halfH = shipH * 0.5;

    // 1. Engine Flame
    const flameFlicker = 0.8 + 0.25 * Math.sin(t * 42);
    const thrustBoost = this.shipVy < -35 ? 1.45 : 1.0;
    const flameLen = halfW * 0.85 * flameFlicker * thrustBoost;
    const flameGrad = ctx.createLinearGradient(-halfW * 0.82, 0, -halfW * 0.82 - flameLen, 0);
    flameGrad.addColorStop(0, '#FFFFFF');
    flameGrad.addColorStop(0.35, this.palette.secondary);
    flameGrad.addColorStop(0.75, this.palette.primary);
    flameGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.78, -halfH * 0.34);
    ctx.lineTo(-halfW * 0.82 - flameLen, 0);
    ctx.lineTo(-halfW * 0.78, halfH * 0.34);
    ctx.closePath();
    ctx.fill();

    // 2. Swept Neon Wings & Sleek Hull
    const hullGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    hullGrad.addColorStop(0, '#312E81');
    hullGrad.addColorStop(0.5, '#6366F1');
    hullGrad.addColorStop(1, '#E0E7FF');

    ctx.shadowColor = this.palette.secondary;
    ctx.shadowBlur = this.reducedMotion ? 0 : 12;
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = this.palette.secondary;
    ctx.lineWidth = 1.6;

    ctx.beginPath();
    ctx.moveTo(halfW, 0); // sleek nose
    ctx.quadraticCurveTo(halfW * 0.35, -halfH * 0.52, -halfW * 0.45, -halfH * 0.46);
    ctx.lineTo(-halfW * 0.92, -halfH * 0.9); // top swept fin
    ctx.lineTo(-halfW * 0.68, -halfH * 0.22);
    ctx.lineTo(-halfW * 0.82, 0);
    ctx.lineTo(-halfW * 0.68, halfH * 0.22);
    ctx.lineTo(-halfW * 0.92, halfH * 0.9); // bottom swept fin
    ctx.lineTo(-halfW * 0.45, halfH * 0.46);
    ctx.quadraticCurveTo(halfW * 0.35, halfH * 0.52, halfW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Accent racing stripe
    ctx.shadowBlur = 0;
    ctx.strokeStyle = this.palette.tertiary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.5, halfH * 0.18);
    ctx.lineTo(halfW * 0.65, halfH * 0.08);
    ctx.stroke();

    // 3. Cute Little Green Alien Pilot inside Glass Dome
    const domeX = halfW * 0.06;
    const domeY = -halfH * 0.28;
    const domeR = halfH * 0.58;

    // Alien antennae
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(domeX - domeR * 0.22, domeY - domeR * 0.36);
    ctx.lineTo(domeX - domeR * 0.38, domeY - domeR * 0.72);
    ctx.moveTo(domeX + domeR * 0.2, domeY - domeR * 0.36);
    ctx.lineTo(domeX + domeR * 0.35, domeY - domeR * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#BBF7D0';
    ctx.beginPath();
    ctx.arc(domeX - domeR * 0.38, domeY - domeR * 0.74, 1.7, 0, Math.PI * 2);
    ctx.arc(domeX + domeR * 0.35, domeY - domeR * 0.74, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Alien head
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(domeX, domeY - domeR * 0.08, domeR * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Big glossy black alien eyes + white highlights
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(domeX - domeR * 0.14, domeY - domeR * 0.1, domeR * 0.13, 0, Math.PI * 2);
    ctx.arc(domeX + domeR * 0.18, domeY - domeR * 0.1, domeR * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(domeX - domeR * 0.17, domeY - domeR * 0.14, domeR * 0.045, 0, Math.PI * 2);
    ctx.arc(domeX + domeR * 0.15, domeY - domeR * 0.14, domeR * 0.045, 0, Math.PI * 2);
    ctx.fill();

    // Glass dome canopy
    const domeGrad = ctx.createRadialGradient(
      domeX - domeR * 0.2,
      domeY - domeR * 0.4,
      1,
      domeX,
      domeY,
      domeR,
    );
    domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    domeGrad.addColorStop(0.55, 'rgba(165, 243, 252, 0.22)');
    domeGrad.addColorStop(1, 'rgba(34, 211, 238, 0.38)');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(domeX, domeY + domeR * 0.12, domeR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Active Hex Cyan Shield Bubble
    if (this.shield) {
      ctx.save();
      ctx.rotate(-this.shipTilt + t * 1.4);
      const shieldR = Math.max(halfW, halfH) * 1.15;
      ctx.strokeStyle = '#22D3EE';
      ctx.fillStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const hx = Math.cos(ang) * shieldR;
        const hy = Math.sin(ang) * shieldR;
        if (k === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private renderPopups(ctx: CanvasRenderingContext2D): void {
    if (typeof ctx.fillText !== 'function') return;
    ctx.save();
    ctx.font = '700 13px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i]!;
      if (!pop.active) continue;
      const alpha = 1 - pop.age / pop.life;
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }
}
