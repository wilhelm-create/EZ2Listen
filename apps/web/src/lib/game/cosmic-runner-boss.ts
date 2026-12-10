import type { VisualizerPalette } from '@ez2listen/core';
import type { AudioFeatures } from './beat-analyzer';
import { getDailyBossTriggerSec } from './cosmic-runner-daily';
import { clamp01, hexToRgba } from './cosmic-runner-themes';

export type CosmicBossPhase = 1 | 2 | 3;

export interface CosmicBossSnapshot {
  active: boolean;
  hp01: number;
  phase: CosmicBossPhase;
}

export type BossInternalState = 'idle' | 'warning' | 'entering' | 'active';
export type BossLaserState = 'idle' | 'telegraph' | 'firing';

export interface BossProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: number;
}

export interface BossExplosionEffect {
  x: number;
  y: number;
  age: number;
  duration: number;
  stagesTriggered: number;
  rx: number;
  ry: number;
}

export interface BossWarpEffect {
  x: number;
  y: number;
  age: number;
  duration: number;
  rx: number;
  ry: number;
}

export interface BossUpdateContext {
  dt: number;
  worldDt: number;
  runTimeSec: number;
  width: number;
  height: number;
  shipX: number;
  shipY: number;
  shipH: number;
  hitR: number;
  invulnTimer: number;
  mode: 'classic' | 'daily' | 'zen';
  seed: number;
  corridorCeilingY: number;
  corridorFloorY: number;
  features: AudioFeatures;
  rng: () => number;
  spawnBurst: (x: number, y: number, count: number, color: string, speed?: number) => void;
}

export interface BossUpdateResult {
  event: 'boss_incoming' | 'boss_escaped' | null;
  playerHit: boolean;
}

export const BOSS_MAX_HP = 30;
export const BOSS_DEFEAT_SCORE = 5000;
export const BOSS_WARNING_SEC = 2.0;
export const BOSS_ENTER_SEC = 1.25;
export const BOSS_TIMEOUT_SEC = 50.0;
export const BOSS_COOLDOWN_SEC = 60.0;
export const BOSS_CLASSIC_MIN_RUN_SEC = 45.0;
export const BOSS_LASER_TELEGRAPH_SEC = 0.8;
export const BOSS_LASER_FIRE_SEC = 1.05;

const MAX_BOSS_PROJECTILES = 48;

function clamp(v: number, min: number, max: number): number {
  if (v <= min) return min;
  if (v >= max) return max;
  return v;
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

export class CosmicMothershipController {
  state: BossInternalState = 'idle';
  hp = BOSS_MAX_HP;
  maxHp = BOSS_MAX_HP;
  x = 0;
  y = 0;
  rx = 82;
  ry = 52;
  warningTimer = 0;
  enterTimer = 0;
  activeTimer = 0;
  hitFlash = 0;
  lastEndedAtSec = -1000;
  nextDailyTriggerSec = 65;

  private shotCooldown = 0;
  private beatCounter = 0;
  private laserState: BossLaserState = 'idle';
  private laserTimer = 0;
  private laserCooldown = 5.0;
  private laserStartAngle = 0;
  private laserEndAngle = 0;
  private laserCurrentAngle = 0;

  projectiles: BossProjectile[] = [];
  explosions: BossExplosionEffect[] = [];
  warps: BossWarpEffect[] = [];

  reset(seed: number, mode: 'classic' | 'daily' | 'zen', height: number, width: number): void {
    this.state = 'idle';
    this.hp = BOSS_MAX_HP;
    this.maxHp = BOSS_MAX_HP;
    this.x = width + 180;
    this.y = height * 0.5;
    this.warningTimer = 0;
    this.enterTimer = 0;
    this.activeTimer = 0;
    this.hitFlash = 0;
    this.lastEndedAtSec = -1000;
    this.shotCooldown = 0.5;
    this.beatCounter = 0;
    this.laserState = 'idle';
    this.laserTimer = 0;
    this.laserCooldown = 4.5;
    this.laserStartAngle = 0;
    this.laserEndAngle = 0;
    this.laserCurrentAngle = 0;
    this.projectiles = [];
    this.explosions = [];
    this.warps = [];
    this.nextDailyTriggerSec = mode === 'daily' ? getDailyBossTriggerSec(seed) : 65;
  }

  resize(ratioX: number, ratioY: number): void {
    this.x *= ratioX;
    this.y *= ratioY;
    for (const p of this.projectiles) {
      p.x *= ratioX;
      p.y *= ratioY;
    }
    for (const ex of this.explosions) {
      ex.x *= ratioX;
      ex.y *= ratioY;
    }
    for (const w of this.warps) {
      w.x *= ratioX;
      w.y *= ratioY;
    }
  }

  isBusy(): boolean {
    return this.state !== 'idle';
  }

  isActiveOrEntering(): boolean {
    return this.state === 'entering' || this.state === 'active';
  }

  isWarning(): boolean {
    return this.state === 'warning';
  }

  getPhase(): CosmicBossPhase {
    const ratio = clamp01(this.hp / Math.max(1, this.maxHp));
    if (ratio > 2 / 3) return 1;
    if (ratio > 1 / 3) return 2;
    return 3;
  }

  getDangerBeamYAt(x: number): number | null {
    if (!this.isActiveOrEntering() || this.laserState === 'idle') return null;
    const originX = this.x - this.rx * 0.35;
    if (x > originX) return null;
    return this.y + Math.tan(this.laserCurrentAngle) * (originX - x);
  }

  getLaserDangerInfoAt(x: number): {
    beamY: number;
    sweepingDown: boolean;
    firing: boolean;
  } | null {
    if (!this.isActiveOrEntering() || this.laserState === 'idle') return null;
    const originX = this.x - this.rx * 0.35;
    if (x > originX) return null;
    const beamY = this.y + Math.tan(this.laserCurrentAngle) * (originX - x);
    return {
      beamY,
      sweepingDown: this.laserEndAngle >= this.laserStartAngle,
      firing: this.laserState === 'firing',
    };
  }

  getSnapshot(): CosmicBossSnapshot | null {
    if (!this.isActiveOrEntering()) return null;
    return {
      active: true,
      hp01: clamp01(this.hp / Math.max(1, this.maxHp)),
      phase: this.getPhase(),
    };
  }

  applyDamage(
    damage: number,
    runTimeSec: number,
    seed: number,
    mode: 'classic' | 'daily' | 'zen',
    spawnBurst: (x: number, y: number, count: number, color: string, speed?: number) => void,
  ): { hit: boolean; defeated: boolean } {
    if (!this.isActiveOrEntering()) {
      return { hit: false, defeated: false };
    }
    this.hp = Math.max(0, this.hp - damage);
    this.hitFlash = 0.14;

    if (this.hp <= 0) {
      this.explosions.push({
        x: this.x,
        y: this.y,
        age: 0,
        duration: 1.4,
        stagesTriggered: 1,
        rx: this.rx,
        ry: this.ry,
      });
      spawnBurst(this.x, this.y, 28, '#F472B6', 320);
      spawnBurst(this.x, this.y, 20, '#FDE047', 260);
      this.finishEncounter(runTimeSec, seed, mode);
      return { hit: true, defeated: true };
    }

    return { hit: true, defeated: false };
  }

  private finishEncounter(
    runTimeSec: number,
    seed: number,
    mode: 'classic' | 'daily' | 'zen',
  ): void {
    this.state = 'idle';
    this.hp = BOSS_MAX_HP;
    this.warningTimer = 0;
    this.enterTimer = 0;
    this.activeTimer = 0;
    this.laserState = 'idle';
    this.laserTimer = 0;
    this.projectiles = [];
    this.lastEndedAtSec = runTimeSec;
    if (mode === 'daily') {
      const jitter = ((seed ^ Math.floor(runTimeSec * 10)) >>> 0) % 12001;
      this.nextDailyTriggerSec = runTimeSec + BOSS_COOLDOWN_SEC + 4 + jitter / 1000;
    }
  }

  private startWarning(width: number, height: number, shipH: number): void {
    this.state = 'warning';
    this.warningTimer = BOSS_WARNING_SEC;
    this.hp = BOSS_MAX_HP;
    this.maxHp = BOSS_MAX_HP;
    this.rx = clamp(shipH * 1.95, 58, 102);
    this.ry = clamp(shipH * 1.25, 38, 66);
    this.x = width + this.rx + 40;
    this.y = height * 0.5;
    this.hitFlash = 0;
    this.shotCooldown = 0.6;
    this.beatCounter = 0;
    this.laserState = 'idle';
    this.laserTimer = 0;
    this.laserCooldown = 3.5;
  }

  updateEffectsOnly(dt: number, ctx: Pick<BossUpdateContext, 'rng' | 'spawnBurst'>): void {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i]!;
      ex.age += dt;
      const stageTarget = Math.min(4, 1 + Math.floor((ex.age / ex.duration) * 4));
      while (ex.stagesTriggered < stageTarget) {
        ex.stagesTriggered += 1;
        const ox = ex.x + (ctx.rng() - 0.5) * ex.rx * 1.2;
        const oy = ex.y + (ctx.rng() - 0.5) * ex.ry * 1.2;
        const col = ex.stagesTriggered % 2 === 0 ? '#22D3EE' : '#FB7185';
        ctx.spawnBurst(ox, oy, 18, col, 280);
      }
      if (ex.age >= ex.duration) {
        this.explosions.splice(i, 1);
      }
    }

    for (let i = this.warps.length - 1; i >= 0; i--) {
      const w = this.warps[i]!;
      w.age += dt;
      w.x += 540 * dt;
      if (w.age >= w.duration) {
        this.warps.splice(i, 1);
      }
    }
  }

  update(ctx: BossUpdateContext): BossUpdateResult {
    this.updateEffectsOnly(ctx.dt, ctx);

    const { dt, worldDt, runTimeSec, width, height, shipX, shipY, shipH, hitR, invulnTimer } = ctx;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.shotCooldown = Math.max(0, this.shotCooldown - worldDt);
    this.laserCooldown = Math.max(0, this.laserCooldown - worldDt);

    let event: 'boss_incoming' | 'boss_escaped' | null = null;
    let playerHit = false;

    // Update projectiles even if boss just finished
    const widthScale = clamp(width / 960, 0.78, 1.25);
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]!;
      p.x += p.vx * worldDt;
      p.y += p.vy * worldDt;
      p.phase += dt * 7;

      if (p.x < -40 || p.x > width + 80 || p.y < -40 || p.y > height + 40) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (invulnTimer <= 0) {
        const dx = shipX - p.x;
        const dy = shipY - p.y;
        const hitDist = hitR + p.radius * 0.85;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          this.projectiles.splice(i, 1);
          playerHit = true;
        }
      }
    }

    // 1. Trigger check in idle
    if (this.state === 'idle') {
      if (ctx.mode === 'zen') {
        return { event: null, playerHit };
      }

      const cooldownOk = runTimeSec - this.lastEndedAtSec >= BOSS_COOLDOWN_SEC;
      if (cooldownOk) {
        if (ctx.mode === 'daily') {
          if (runTimeSec >= this.nextDailyTriggerSec - BOSS_WARNING_SEC) {
            this.startWarning(width, height, shipH);
            event = 'boss_incoming';
          }
        } else if (
          runTimeSec > BOSS_CLASSIC_MIN_RUN_SEC &&
          ctx.features.isDrop &&
          ctx.features.energy >= 0.48
        ) {
          this.startWarning(width, height, shipH);
          event = 'boss_incoming';
        }
      }
      return { event, playerHit };
    }

    // 2. Warning countdown (2s before arrival)
    if (this.state === 'warning') {
      this.warningTimer -= dt;
      if (this.warningTimer <= 0) {
        this.state = 'entering';
        this.enterTimer = 0;
        this.rx = clamp(shipH * 1.95, 58, 102);
        this.ry = clamp(shipH * 1.25, 38, 66);
        this.x = width + this.rx + 24;
        this.y = (ctx.corridorCeilingY + ctx.corridorFloorY) * 0.5;
      }
      return { event, playerHit };
    }

    const targetX = clamp(width * 0.78, width * 0.68, width - this.rx - 22);
    const minY = ctx.corridorCeilingY + this.ry + 16;
    const maxY = Math.max(minY, ctx.corridorFloorY - this.ry - 16);
    const midY = (minY + maxY) * 0.5;
    const phase = this.getPhase();

    // 3. Entering slide-in
    if (this.state === 'entering') {
      this.enterTimer += dt;
      const u = clamp01(this.enterTimer / BOSS_ENTER_SEC);
      const ease = 1 - (1 - u) * (1 - u);
      const startX = width + this.rx + 24;
      this.x = startX + (targetX - startX) * ease;
      this.y += (midY - this.y) * Math.min(1, dt * 4);

      if (u >= 1) {
        this.state = 'active';
        this.activeTimer = 0;
        this.x = targetX;
      }
      return { event, playerHit };
    }

    // 4. Active boss combat
    this.activeTimer += dt;
    if (this.activeTimer >= BOSS_TIMEOUT_SEC) {
      this.warps.push({
        x: this.x,
        y: this.y,
        age: 0,
        duration: 0.75,
        rx: this.rx,
        ry: this.ry,
      });
      this.finishEncounter(runTimeSec, ctx.seed, ctx.mode);
      return { event: 'boss_escaped', playerHit };
    }

    // Hovering motion in the right third
    const hoverSpeed = phase === 1 ? 1.35 : phase === 2 ? 1.8 : 2.35;
    const ampY = Math.max(12, (maxY - minY) * 0.36);
    const desiredY = clamp(
      midY + Math.sin(this.activeTimer * hoverSpeed) * ampY,
      minY,
      maxY,
    );
    this.x = targetX + Math.cos(this.activeTimer * 1.1) * Math.min(14, width * 0.015);
    this.y += (desiredY - this.y) * Math.min(1, worldDt * 4.5);

    // Sweeping Laser state update
    if (this.laserState === 'telegraph') {
      this.laserTimer -= worldDt;
      this.laserCurrentAngle = this.laserStartAngle;
      if (this.laserTimer <= 0) {
        this.laserState = 'firing';
        this.laserTimer = BOSS_LASER_FIRE_SEC;
      }
    } else if (this.laserState === 'firing') {
      this.laserTimer -= worldDt;
      const progress = clamp01(1 - this.laserTimer / BOSS_LASER_FIRE_SEC);
      this.laserCurrentAngle =
        this.laserStartAngle + (this.laserEndAngle - this.laserStartAngle) * progress;

      // Laser beam collision vs player ship
      if (invulnTimer <= 0) {
        const originX = this.x - this.rx * 0.35;
        const originY = this.y;
        const beamLen = width * 1.25;
        const endX = originX - Math.cos(this.laserCurrentAngle) * beamLen;
        const endY = originY + Math.sin(this.laserCurrentAngle) * beamLen;
        const beamHalfW = clamp(shipH * 0.24, 6, 12);
        const distSq = distToSegmentSq(shipX, shipY, originX, originY, endX, endY);
        const maxR = hitR + beamHalfW;
        if (distSq <= maxR * maxR) {
          playerHit = true;
        }
      }

      if (this.laserTimer <= 0) {
        this.laserState = 'idle';
      }
    }

    // Beat-driven weapon patterns
    if (ctx.features.isBeat) {
      this.beatCounter += 1;
      const dxLeft = Math.max(40, this.x - shipX);
      const aimAngle = clamp(Math.atan2(shipY - this.y, dxLeft), -0.46, 0.46);

      // Sweeping Laser telegraphed 0.8s before on drops (or periodic phase 2/3 pulse)
      if (this.laserState === 'idle') {
        if (
          this.laserCooldown <= 0 &&
          (ctx.features.isDrop || (phase >= 2 && this.beatCounter % 12 === 0))
        ) {
          this.laserState = 'telegraph';
          this.laserTimer = BOSS_LASER_TELEGRAPH_SEC;
          this.laserCooldown = phase === 3 ? 6.5 : 8.5;
          const sweepDir = ctx.rng() < 0.5 ? 1 : -1;
          const sweepSpan = phase === 3 ? 0.56 : 0.44;
          this.laserStartAngle = clamp(aimAngle - sweepDir * sweepSpan * 0.5, -0.55, 0.55);
          this.laserEndAngle = clamp(aimAngle + sweepDir * sweepSpan * 0.5, -0.55, 0.55);
          this.laserCurrentAngle = this.laserStartAngle;
        } else if (
          this.shotCooldown <= 0 &&
          (ctx.features.beatStrength >= 0.58 || this.beatCounter % 3 === 0)
        ) {
          // Spread Fan on strong beats
          const fanCount = phase === 1 ? 3 : phase === 2 ? 4 : 5;
          const fanSpan = phase === 1 ? 0.5 : phase === 2 ? 0.66 : 0.8;
          const speed = (300 + phase * 32) * widthScale;
          const projR = clamp(shipH * 0.22, 6, 10);
          for (let i = 0; i < fanCount; i++) {
            if (this.projectiles.length >= MAX_BOSS_PROJECTILES) break;
            const u = i / (fanCount - 1) - 0.5;
            const ang = aimAngle + u * fanSpan;
            this.projectiles.push({
              x: this.x - this.rx * 0.55,
              y: this.y,
              vx: -Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              radius: projR,
              color: phase === 3 ? '#FB7185' : '#F472B6',
              phase: i * 0.9,
            });
          }
          this.shotCooldown = phase === 3 ? 0.45 : 0.6;
        } else if (this.shotCooldown <= 0) {
          // Aimed energy orbs on normal beats
          const speed = (340 + phase * 35) * widthScale;
          const projR = clamp(shipH * 0.24, 7, 11);
          const offsets = phase === 3 ? [-0.08, 0.08] : [0];
          for (const off of offsets) {
            if (this.projectiles.length >= MAX_BOSS_PROJECTILES) break;
            const ang = aimAngle + off;
            this.projectiles.push({
              x: this.x - this.rx * 0.58,
              y: this.y,
              vx: -Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              radius: projR,
              color: '#22D3EE',
              phase: 0,
            });
          }
          this.shotCooldown = phase === 3 ? 0.42 : 0.56;
        }
      }
    }

    return { event, playerHit };
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    t: number,
    smoothBass: number,
    bassBeatPulse: number,
    palette: Required<VisualizerPalette>,
    reducedMotion: boolean,
  ): void {
    // 1. Warning radar banner during 2s incoming telegraph
    if (this.state === 'warning') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 16);
      ctx.save();
      ctx.strokeStyle = `rgba(251, 113, 133, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 2.5;
      if (typeof ctx.setLineDash === 'function') {
        ctx.setLineDash([8, 6]);
      }
      ctx.beginPath();
      ctx.moveTo(width - 28, height * 0.16);
      ctx.lineTo(width - 28, height * 0.84);
      ctx.stroke();
      if (typeof ctx.setLineDash === 'function') {
        ctx.setLineDash([]);
      }
      if (typeof ctx.fillText === 'function') {
        ctx.fillStyle = `rgba(253, 164, 175, ${0.65 + pulse * 0.35})`;
        ctx.font = '800 13px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'right';
        ctx.fillText('WARNING: MOTHERSHIP INCOMING', width - 42, height * 0.22);
      }
      ctx.restore();
    }

    // 2. Warp-out ghost animation
    for (const w of this.warps) {
      const alpha = clamp01(1 - w.age / w.duration);
      ctx.save();
      ctx.globalAlpha = alpha * 0.6;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w.x - w.rx, w.y - w.ry * 0.3);
      ctx.lineTo(w.x + w.rx * 1.8, w.y - w.ry * 0.3);
      ctx.moveTo(w.x - w.rx, w.y + w.ry * 0.3);
      ctx.lineTo(w.x + w.rx * 1.8, w.y + w.ry * 0.3);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Multi-stage defeat explosion shockwaves
    for (const ex of this.explosions) {
      const progress = clamp01(ex.age / ex.duration);
      const radius = ex.rx * (0.6 + progress * 2.8);
      const alpha = 1 - progress;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 5 * alpha;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 3 * alpha;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, radius * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Sweeping Laser Telegraph / Beam
    if (this.isActiveOrEntering() && this.laserState !== 'idle') {
      const originX = this.x - this.rx * 0.35;
      const originY = this.y;
      const beamLen = width * 1.25;
      const endX = originX - Math.cos(this.laserCurrentAngle) * beamLen;
      const endY = originY + Math.sin(this.laserCurrentAngle) * beamLen;

      ctx.save();
      if (this.laserState === 'telegraph') {
        const blink = 0.45 + 0.55 * Math.sin(t * 28);
        ctx.strokeStyle = `rgba(251, 113, 133, ${0.45 + blink * 0.45})`;
        ctx.lineWidth = 2.5;
        if (typeof ctx.setLineDash === 'function') {
          ctx.setLineDash([10, 8]);
        }
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        if (typeof ctx.setLineDash === 'function') {
          ctx.setLineDash([]);
        }
      } else {
        // Outer glow beam
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.36)';
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Mid neon beam
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // White hot core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Boss Projectiles
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i]!;
      ctx.save();
      ctx.translate(p.x, p.y);
      const aura = ctx.createRadialGradient(0, 0, p.radius * 0.15, 0, 0, p.radius * 1.8);
      aura.addColorStop(0, '#FFFFFF');
      aura.addColorStop(0.45, hexToRgba(p.color, 0.85));
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Mothership Hull
    if (!this.isActiveOrEntering()) return;

    const phase = this.getPhase();
    const coreColor =
      phase === 3 ? '#FB7185' : phase === 2 ? '#F472B6' : palette.secondary;
    const bassScale = 1 + smoothBass * 0.18 + bassBeatPulse * 0.2;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Tentacle-like energy arms waving from under/behind the hull
    const armAngles = [-0.65, -0.28, 0.28, 0.65];
    for (let a = 0; a < armAngles.length; a++) {
      const dir = armAngles[a]!;
      const wave = Math.sin(t * 3.8 + a * 1.4) * this.ry * 0.34;
      const startX = -this.rx * 0.25;
      const startY = dir * this.ry * 0.65;
      const ctrlX = this.rx * 0.45;
      const ctrlY = dir * this.ry * 1.15 + wave;
      const tipX = this.rx * 1.05;
      const tipY = dir * this.ry * 0.95 - wave * 0.7;

      ctx.strokeStyle = hexToRgba(coreColor, 0.55);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Commander Glass Dome on top
    const domeR = this.rx * 0.38;
    const domeY = -this.ry * 0.36;
    ctx.fillStyle = 'rgba(167, 243, 208, 0.18)';
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, domeY, domeR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Alien Commander silhouette inside dome
    const bobCmd = Math.sin(t * 4.2) * 2.5;
    ctx.fillStyle = phase === 3 ? '#F43F5E' : '#4ADE80';
    ctx.beginPath();
    ctx.arc(0, domeY - domeR * 0.35 + bobCmd, domeR * 0.32, 0, Math.PI * 2);
    ctx.fill();
    // Commander crown spikes
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(-domeR * 0.22, domeY - domeR * 0.58 + bobCmd);
    ctx.lineTo(-domeR * 0.12, domeY - domeR * 0.88 + bobCmd);
    ctx.lineTo(0, domeY - domeR * 0.65 + bobCmd);
    ctx.lineTo(domeR * 0.12, domeY - domeR * 0.88 + bobCmd);
    ctx.lineTo(domeR * 0.22, domeY - domeR * 0.58 + bobCmd);
    ctx.closePath();
    ctx.fill();
    // Glowing commander eyes
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-domeR * 0.11, domeY - domeR * 0.37 + bobCmd, 3, 0, Math.PI * 2);
    ctx.arc(domeR * 0.11, domeY - domeR * 0.37 + bobCmd, 3, 0, Math.PI * 2);
    ctx.fill();

    // Main Mothership Armored Hull
    const hullGrad = ctx.createLinearGradient(0, -this.ry, 0, this.ry);
    if (this.hitFlash > 0) {
      hullGrad.addColorStop(0, '#FFFFFF');
      hullGrad.addColorStop(1, '#FBCFE8');
    } else {
      hullGrad.addColorStop(0, '#4C1D95');
      hullGrad.addColorStop(0.5, '#1E1B4B');
      hullGrad.addColorStop(1, '#090D16');
    }

    ctx.shadowColor = coreColor;
    ctx.shadowBlur = reducedMotion ? 0 : 16;
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, this.rx, this.ry * 0.72, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, this.rx * 0.72, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Rotating rim lights
    const bulbCount = 9;
    for (let b = 0; b < bulbCount; b++) {
      const ang = (t * 3.2 + (b / bulbCount) * Math.PI * 2) % (Math.PI * 2);
      if (Math.sin(ang) > -0.2) {
        const bx = Math.cos(ang) * this.rx * 0.84;
        const by = Math.sin(ang) * this.ry * 0.34;
        ctx.fillStyle = b % 3 === 0 ? '#FDE047' : b % 3 === 1 ? '#22D3EE' : '#F472B6';
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Pulsing Bass-Synced Energy Core (front-left emitter)
    const coreX = -this.rx * 0.42;
    const coreR = this.ry * 0.28 * bassScale;
    const coreGrad = ctx.createRadialGradient(coreX, 0, 1, coreX, 0, coreR * 1.9);
    coreGrad.addColorStop(0, '#FFFFFF');
    coreGrad.addColorStop(0.4, coreColor);
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(coreX, 0, coreR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Boss HP Bar above Mothership
    const barW = this.rx * 1.5;
    const barH = 7;
    const barX = -barW * 0.5;
    const barY = -this.ry - 24;
    const hp01 = clamp01(this.hp / Math.max(1, this.maxHp));

    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = coreColor;
    ctx.fillRect(barX, barY, barW * hp01, barH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX - 1, barY - 1, barW + 2, barH + 2);

    ctx.restore();
  }
}
