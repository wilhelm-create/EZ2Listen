import type { VisualizerPalette } from '@ez2listen/core';
import {
  clamp01,
  hexToRgba,
  resolveThemeColors,
  type CosmicThemeId,
} from './cosmic-runner-themes';

export interface TerrainColumn {
  x: number;
  ceilingY: number;
  floorY: number;
  bassSample: number;
  trebleSample: number;
}

export interface SpikeEntity {
  x: number;
  side: 'floor' | 'ceiling';
  width: number;
  height: number;
  telegraph: number;
  passed: boolean;
}

export interface UfoEntity {
  x: number;
  baseY: number;
  y: number;
  rx: number;
  ry: number;
  amp: number;
  freq: number;
  phase: number;
  age: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
}

export interface OrbEntity {
  x: number;
  y: number;
  radius: number;
  phase: number;
  collected: boolean;
}

export interface PowerupEntity {
  x: number;
  y: number;
  kind: 'shield' | 'slowmo';
  radius: number;
  phase: number;
  collected: boolean;
}

export interface PlayerBolt {
  x: number;
  y: number;
  vx: number;
  length: number;
  radius: number;
  damage: number;
  perfect: boolean;
  color: string;
}

export interface Particle {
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

export interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  age: number;
  life: number;
  text: string;
  color: string;
}

export interface ParallaxStar {
  x: number;
  y: number;
  layer: 0 | 1 | 2;
  size: number;
  phase: number;
  twinkleSpeed: number;
  tint: string;
}

export interface NebulaBlob {
  xFrac: number;
  yFrac: number;
  rFrac: number;
  driftSpeed: number;
  phase: number;
  slot: 0 | 1 | 2;
}

export interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

export interface WorldRenderState {
  w: number;
  h: number;
  t: number;
  themeId: CosmicThemeId;
  palette: Required<VisualizerPalette>;
  reducedMotion: boolean;
  hyperdrive: boolean;
  smoothBass: number;
  smoothEnergy: number;
  bassBeatPulse: number;
  gridScrollPx: number;
  stars: ParallaxStar[];
  nebulae: NebulaBlob[];
  shootingStars: ShootingStar[];
  columns: TerrainColumn[];
  spikes: SpikeEntity[];
  orbs: OrbEntity[];
  powerups: PowerupEntity[];
  ufos: UfoEntity[];
  bolts: PlayerBolt[];
  particles: Particle[];
  popups: FloatingPopup[];
  sampleCorridorAt: (x: number) => { ceilingY: number; floorY: number };
}

function clamp(v: number, min: number, max: number): number {
  if (v <= min) return min;
  if (v >= max) return max;
  return v;
}

export function renderBackdropAndStars(
  ctx: CanvasRenderingContext2D,
  s: WorldRenderState,
): void {
  const { w, h, t, palette, reducedMotion } = s;
  const resolved = resolveThemeColors(s.themeId, palette);
  const { theme } = resolved;

  // 1. Themed Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(0.55, theme.skyMid);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Horizon glow band (synthwave / lofi sunset glow)
  if (theme.gridStyle === 'horizon' || theme.gridStyle === 'soft') {
    const horizonGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
    horizonGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    horizonGrad.addColorStop(0.55, hexToRgba(theme.horizonGlow, 0.14 + s.smoothBass * 0.08));
    horizonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);
  }

  // Ambient aurora waves
  if (theme.hasAurora) {
    ctx.save();
    for (let wave = 0; wave < 2; wave++) {
      const baseY = h * (0.22 + wave * 0.14);
      const col = wave === 0 ? resolved.nebulaA : resolved.nebulaB;
      const aurGrad = ctx.createLinearGradient(0, baseY - 38, 0, baseY + 38);
      aurGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      aurGrad.addColorStop(0.5, hexToRgba(col, 0.16 + s.smoothEnergy * 0.08));
      aurGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.moveTo(0, baseY - 36);
      for (let x = 0; x <= w; x += Math.max(40, Math.round(w / 12))) {
        const dy = Math.sin(x * 0.008 + t * (0.7 + wave * 0.3) + wave) * 22;
        ctx.lineTo(x, baseY + dy - 26);
      }
      for (let x = w; x >= 0; x -= Math.max(40, Math.round(w / 12))) {
        const dy = Math.sin(x * 0.008 + t * (0.7 + wave * 0.3) + wave) * 22;
        ctx.lineTo(x, baseY + dy + 28);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Soft Nebula Blobs
  const palColors = [resolved.nebulaA, resolved.nebulaB, palette.tertiary];
  for (let i = 0; i < s.nebulae.length; i++) {
    const nb = s.nebulae[i]!;
    const nx =
      ((nb.xFrac * w - t * nb.driftSpeed * 18) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
    const ny = nb.yFrac * h + Math.sin(t * 0.35 + nb.phase) * 16;
    const r = nb.rFrac * Math.min(w, h);
    const col = palColors[nb.slot] ?? resolved.nebulaA;
    const nebGrad = ctx.createRadialGradient(nx, ny, 0, nx, ny, r);
    nebGrad.addColorStop(0, hexToRgba(col, 0.15 + s.smoothEnergy * 0.08));
    nebGrad.addColorStop(0.55, hexToRgba(col, 0.05));
    nebGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nebGrad;
    ctx.beginPath();
    ctx.arc(nx, ny, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Themed Celestial Planet / Moon / Wireframe Orb
  renderThemedPlanet(ctx, s, resolved.planetPrimary, resolved.planetSecondary);

  // 4. Parallax Stars & Hyperdrive Warp Streaks
  const starLimit = reducedMotion ? Math.ceil(s.stars.length * 0.5) : s.stars.length;
  const twinkleMult = theme.starTwinkleScale;
  for (let i = 0; i < starLimit; i++) {
    const star = s.stars[i]!;
    const twinkle = 0.45 + 0.55 * Math.sin(t * star.twinkleSpeed * twinkleMult + star.phase);
    const tint = theme.starTints[i % theme.starTints.length] ?? star.tint;
    ctx.globalAlpha = clamp01(0.28 + twinkle * 0.72);
    if (s.hyperdrive && !reducedMotion) {
      const streakLen = 18 + star.layer * 20;
      ctx.strokeStyle = star.layer === 2 ? resolved.floorLine : tint;
      ctx.lineWidth = star.size * 0.9;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(star.x + streakLen, star.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Lo-fi subtle grain motes
  if (theme.hasGrain && !reducedMotion) {
    ctx.fillStyle = 'rgba(254, 243, 199, 0.045)';
    for (let g = 0; g < 18; g++) {
      const gx = ((g * 197 + Math.floor(t * 24) * 31) % Math.max(1, w));
      const gy = ((g * 313 + Math.floor(t * 17) * 53) % Math.max(1, h));
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Shooting Stars
  for (let i = 0; i < s.shootingStars.length; i++) {
    const ss = s.shootingStars[i]!;
    if (!ss.active) continue;
    const lifeRatio = 1 - ss.age / ss.life;
    ctx.save();
    ctx.globalAlpha = clamp01(lifeRatio);
    ctx.strokeStyle = theme.starTints[0];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ss.x, ss.y);
    ctx.lineTo(ss.x - ss.vx * 0.09, ss.y - ss.vy * 0.09);
    ctx.stroke();
    ctx.restore();
  }
}

function renderThemedPlanet(
  ctx: CanvasRenderingContext2D,
  s: WorldRenderState,
  primary: string,
  secondary: string,
): void {
  const { w, h, t } = s;
  const { planetStyle } = resolveThemeColors(s.themeId, s.palette).theme;
  const px = w * 0.78;
  const py = h * 0.24 + Math.sin(t * 0.4) * 5;
  const baseR = clamp(Math.min(w, h) * 0.078, 28, 62);
  const pulseR = baseR * (1 + s.smoothBass * 0.1);

  ctx.save();
  ctx.translate(px, py);

  if (planetStyle === 'lofi_moon') {
    const halo = ctx.createRadialGradient(0, 0, pulseR * 0.65, 0, 0, pulseR * 2.1);
    halo.addColorStop(0, 'rgba(253, 230, 138, 0.32)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    const moonGrad = ctx.createLinearGradient(-pulseR, -pulseR, pulseR, pulseR);
    moonGrad.addColorStop(0, '#FEF9C3');
    moonGrad.addColorStop(0.6, '#FDE68A');
    moonGrad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.fill();

    // Soft moon craters
    ctx.fillStyle = 'rgba(180, 83, 9, 0.18)';
    ctx.beginPath();
    ctx.arc(-pulseR * 0.28, -pulseR * 0.18, pulseR * 0.2, 0, Math.PI * 2);
    ctx.arc(pulseR * 0.3, pulseR * 0.22, pulseR * 0.14, 0, Math.PI * 2);
    ctx.arc(-pulseR * 0.08, pulseR * 0.38, pulseR * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (planetStyle === 'cyber_wireframe') {
    const halo = ctx.createRadialGradient(0, 0, pulseR * 0.5, 0, 0, pulseR * 1.9);
    halo.addColorStop(0, hexToRgba(primary, 0.25 + s.bassBeatPulse * 0.2));
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hexToRgba(primary, 0.72);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    if (typeof ctx.ellipse === 'function') {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(t * 0.4 + (i * Math.PI) / 3);
        ctx.strokeStyle = i % 2 === 0 ? hexToRgba(primary, 0.55) : hexToRgba(secondary, 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, pulseR, pulseR * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  if (planetStyle === 'aurora_orb') {
    const halo = ctx.createRadialGradient(0, 0, pulseR * 0.5, 0, 0, pulseR * 2.2);
    halo.addColorStop(0, hexToRgba(primary, 0.35));
    halo.addColorStop(0.6, hexToRgba(secondary, 0.14));
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    const orbGrad = ctx.createLinearGradient(-pulseR, -pulseR, pulseR, pulseR);
    orbGrad.addColorStop(0, '#CCFBF1');
    orbGrad.addColorStop(0.55, primary);
    orbGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Default: 'sunset_ringed' (Synthwave)
  ctx.save();
  ctx.rotate(-0.34);
  ctx.strokeStyle = hexToRgba(secondary, 0.36 + s.smoothBass * 0.22);
  ctx.lineWidth = Math.max(3, pulseR * 0.14);
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(0, 0, pulseR * 1.85, pulseR * 0.46, 0, Math.PI, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();

  const halo = ctx.createRadialGradient(0, 0, pulseR * 0.7, 0, 0, pulseR * 1.9);
  halo.addColorStop(0, hexToRgba(primary, 0.28));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, pulseR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(0, -pulseR, 0, pulseR);
  bodyGrad.addColorStop(0, '#FDE047');
  bodyGrad.addColorStop(0.45, primary);
  bodyGrad.addColorStop(1, '#311042');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(-0.34);
  ctx.strokeStyle = hexToRgba(secondary, 0.65 + s.smoothBass * 0.25);
  ctx.lineWidth = Math.max(3, pulseR * 0.14);
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(0, 0, pulseR * 1.85, pulseR * 0.46, 0, 0, Math.PI);
  }
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function renderChartGridAndTerrain(
  ctx: CanvasRenderingContext2D,
  s: WorldRenderState,
): void {
  const { w, h, palette, reducedMotion } = s;
  const resolved = resolveThemeColors(s.themeId, palette);
  const { theme } = resolved;

  // Chart Grid
  ctx.save();
  const gridSpacing = 80;
  let gridStroke = theme.gridColor;
  if (theme.gridStyle === 'pulse' && !reducedMotion) {
    const pulseAlpha = 0.1 + s.bassBeatPulse * 0.26;
    gridStroke = `rgba(74, 222, 128, ${clamp01(pulseAlpha)})`;
  }

  ctx.strokeStyle = gridStroke;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -s.gridScrollPx; x < w; x += gridSpacing) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  const rows = 6;
  for (let r = 1; r < rows; r++) {
    const y = (h / rows) * r;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  ctx.strokeStyle = theme.gridAxisColor;
  ctx.beginPath();
  for (let r = 1; r < rows; r++) {
    const y = (h / rows) * r;
    ctx.moveTo(0, y);
    ctx.lineTo(9, y);
  }
  for (let x = -s.gridScrollPx; x < w; x += gridSpacing) {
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

  // Terrain Chart
  if (s.columns.length < 2) return;
  ctx.save();

  const ceilGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  ceilGrad.addColorStop(0, hexToRgba(resolved.nebulaA, 0.45));
  ceilGrad.addColorStop(0.7, hexToRgba(resolved.ceilingLine, 0.18));
  ceilGrad.addColorStop(1, 'rgba(15, 23, 42, 0.04)');

  ctx.beginPath();
  ctx.moveTo(s.columns[0]!.x, 0);
  for (let i = 0; i < s.columns.length; i++) {
    ctx.lineTo(s.columns[i]!.x, s.columns[i]!.ceilingY);
  }
  ctx.lineTo(s.columns[s.columns.length - 1]!.x, 0);
  ctx.closePath();
  ctx.fillStyle = ceilGrad;
  ctx.fill();

  const floorGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
  floorGrad.addColorStop(0, 'rgba(15, 23, 42, 0.04)');
  floorGrad.addColorStop(0.3, hexToRgba(resolved.floorLine, 0.2));
  floorGrad.addColorStop(1, hexToRgba(resolved.nebulaA, 0.5));

  ctx.beginPath();
  ctx.moveTo(s.columns[0]!.x, h);
  for (let i = 0; i < s.columns.length; i++) {
    ctx.lineTo(s.columns[i]!.x, s.columns[i]!.floorY);
  }
  ctx.lineTo(s.columns[s.columns.length - 1]!.x, h);
  ctx.closePath();
  ctx.fillStyle = floorGrad;
  ctx.fill();

  ctx.strokeStyle = hexToRgba(resolved.floorLine, 0.16);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < s.columns.length; i += 2) {
    const col = s.columns[i]!;
    ctx.moveTo(col.x, h);
    ctx.lineTo(col.x, col.floorY + 4);
    ctx.moveTo(col.x, 0);
    ctx.lineTo(col.x, col.ceilingY - 4);
  }
  ctx.stroke();

  ctx.shadowColor = resolved.ceilingLine;
  ctx.shadowBlur = reducedMotion ? 0 : 12;
  ctx.strokeStyle = resolved.ceilingLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < s.columns.length; i++) {
    const col = s.columns[i]!;
    if (i === 0) ctx.moveTo(col.x, col.ceilingY);
    else ctx.lineTo(col.x, col.ceilingY);
  }
  ctx.stroke();

  ctx.shadowColor = resolved.floorLine;
  ctx.strokeStyle = resolved.floorLine;
  ctx.beginPath();
  for (let i = 0; i < s.columns.length; i++) {
    const col = s.columns[i]!;
    if (i === 0) ctx.moveTo(col.x, col.floorY);
    else ctx.lineTo(col.x, col.floorY);
  }
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < s.columns.length; i++) {
    const col = s.columns[i]!;
    if (i === 0) ctx.moveTo(col.x, col.ceilingY);
    else ctx.lineTo(col.x, col.ceilingY);
  }
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < s.columns.length; i++) {
    const col = s.columns[i]!;
    if (i === 0) ctx.moveTo(col.x, col.floorY);
    else ctx.lineTo(col.x, col.floorY);
  }
  ctx.stroke();

  ctx.restore();
}

export function renderEntitiesAndParticles(
  ctx: CanvasRenderingContext2D,
  s: WorldRenderState,
): void {
  const { t, reducedMotion } = s;
  const resolved = resolveThemeColors(s.themeId, s.palette);
  const { particleStyle } = resolved.theme;

  // Spikes
  for (let i = 0; i < s.spikes.length; i++) {
    const spike = s.spikes[i]!;
    const local = s.sampleCorridorAt(spike.x);
    const halfW = spike.width * 0.5;
    const baseY = spike.side === 'floor' ? local.floorY + 3 : local.ceilingY - 3;
    const tipY =
      spike.side === 'floor' ? local.floorY - spike.height : local.ceilingY + spike.height;

    ctx.save();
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

    const grad = ctx.createLinearGradient(spike.x, baseY, spike.x, tipY);
    grad.addColorStop(0, '#BE185D');
    grad.addColorStop(0.55, '#F43F5E');
    grad.addColorStop(1, '#FDA4AF');

    ctx.shadowColor = '#F43F5E';
    ctx.shadowBlur = reducedMotion ? 0 : 10;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(spike.x - halfW, baseY);
    ctx.lineTo(spike.x, tipY);
    ctx.lineTo(spike.x + halfW, baseY);
    ctx.closePath();
    ctx.fill();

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

  // Orbs
  for (let i = 0; i < s.orbs.length; i++) {
    const orb = s.orbs[i]!;
    const bobY = orb.y + Math.sin(orb.phase) * 3.5;
    const r = orb.radius;

    ctx.save();
    ctx.translate(orb.x, bobY);

    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    aura.addColorStop(0.55, 'rgba(34, 211, 238, 0.26)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(t * 2.8 + orb.phase);
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.08, 0.2, Math.PI * 1.65);
    ctx.stroke();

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

  // Powerups
  for (let i = 0; i < s.powerups.length; i++) {
    const pu = s.powerups[i]!;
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

  // Alien UFOs
  for (let i = 0; i < s.ufos.length; i++) {
    const ufo = s.ufos[i]!;
    ctx.save();
    ctx.translate(ufo.x, ufo.y);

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

    ctx.fillStyle = 'rgba(167, 243, 208, 0.26)';
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -ufo.ry * 0.3, ufo.rx * 0.42, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(0, -ufo.ry * 0.52, ufo.rx * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-ufo.rx * 0.06, -ufo.ry * 0.54, 1.8, 0, Math.PI * 2);
    ctx.arc(ufo.rx * 0.06, -ufo.ry * 0.54, 1.8, 0, Math.PI * 2);
    ctx.fill();

    const hullGrad = ctx.createLinearGradient(0, -ufo.ry, 0, ufo.ry);
    if (ufo.hitFlash > 0) {
      hullGrad.addColorStop(0, '#FFFFFF');
      hullGrad.addColorStop(1, '#FBCFE8');
    } else {
      hullGrad.addColorStop(0, '#94A3B8');
      hullGrad.addColorStop(0.5, '#334155');
      hullGrad.addColorStop(1, '#0F172A');
    }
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

    // Show mini health pip when damaged (1 / 2 HP)
    if (ufo.hp < ufo.maxHp) {
      const pipW = ufo.rx * 0.9;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
      ctx.fillRect(-pipW * 0.5, -ufo.ry - 12, pipW, 4);
      ctx.fillStyle = '#FB7185';
      ctx.fillRect(-pipW * 0.5, -ufo.ry - 12, pipW * clamp01(ufo.hp / ufo.maxHp), 4);
    }

    ctx.restore();
  }

  // Player Laser Bolts (layered glow strokes — zero shadowBlur overhead!)
  for (let i = 0; i < s.bolts.length; i++) {
    const bolt = s.bolts[i]!;
    ctx.save();
    const tailX = bolt.x - bolt.length;

    // Outer neon glow
    ctx.strokeStyle = hexToRgba(bolt.color, bolt.perfect ? 0.42 : 0.3);
    ctx.lineWidth = bolt.radius * (bolt.perfect ? 3.2 : 2.3);
    ctx.beginPath();
    ctx.moveTo(tailX, bolt.y);
    ctx.lineTo(bolt.x, bolt.y);
    ctx.stroke();

    // Inner bright beam
    ctx.strokeStyle = bolt.color;
    ctx.lineWidth = bolt.radius * (bolt.perfect ? 1.7 : 1.25);
    ctx.beginPath();
    ctx.moveTo(tailX + 2, bolt.y);
    ctx.lineTo(bolt.x, bolt.y);
    ctx.stroke();

    // White hot core
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = bolt.perfect ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.moveTo(tailX + 4, bolt.y);
    ctx.lineTo(bolt.x + 1, bolt.y);
    ctx.stroke();

    ctx.restore();
  }

  // Particles (themed shapes)
  for (let i = 0; i < s.particles.length; i++) {
    const p = s.particles[i]!;
    if (!p.active) continue;
    const alpha = 1 - p.age / p.life;
    const rad = p.size * (0.4 + 0.6 * alpha);
    ctx.globalAlpha = clamp01(alpha * (particleStyle === 'bokeh' ? 0.7 : 1));
    ctx.fillStyle = p.color;
    if (particleStyle === 'pixel') {
      ctx.fillRect(p.x - rad * 0.8, p.y - rad * 0.8, rad * 1.6, rad * 1.6);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function renderPopups(ctx: CanvasRenderingContext2D, popups: FloatingPopup[]): void {
  if (typeof ctx.fillText !== 'function') return;
  ctx.save();
  ctx.font = '700 13px ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < popups.length; i++) {
    const pop = popups[i]!;
    if (!pop.active) continue;
    const alpha = 1 - pop.age / pop.life;
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore();
}
