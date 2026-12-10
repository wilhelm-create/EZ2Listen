import type { VisualizerPalette } from '@ez2listen/core';
import { hexToRgba } from './cosmic-runner-themes';

export type CosmicShipId = 'nova-dart' | 'saucer-x' | 'manta' | 'comet' | 'crystal-wing';
export type CosmicPilotId = 'zib' | 'blorb' | 'kiki' | 'robo-x';
export type CosmicTrailStyle = 'flame' | 'rings' | 'ribbon' | 'comet' | 'shards';

export interface RenderShipOptions {
  shipId: CosmicShipId | string;
  pilotId: CosmicPilotId | string;
  shipX: number;
  shipY: number;
  shipW: number;
  shipH: number;
  shipTilt: number;
  shipVy: number;
  invulnTimer: number;
  shield: boolean;
  muzzleFlash?: number;
  timeSec: number;
  palette: Required<VisualizerPalette>;
  reducedMotion: boolean;
}

const DEFAULT_PALETTE: Required<VisualizerPalette> = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

function normalizeShipId(id: string): CosmicShipId {
  switch (id) {
    case 'saucer-x':
    case 'manta':
    case 'comet':
    case 'crystal-wing':
    case 'nova-dart':
      return id;
    default:
      return 'nova-dart';
  }
}

function normalizePilotId(id: string): CosmicPilotId {
  switch (id) {
    case 'blorb':
    case 'kiki':
    case 'robo-x':
    case 'zib':
      return id;
    default:
      return 'zib';
  }
}

export function drawPilotCharacter(
  ctx: CanvasRenderingContext2D,
  pilotId: CosmicPilotId,
  cx: number,
  cy: number,
  r: number,
  t: number,
): void {
  if (pilotId === 'blorb') {
    // Purple cyclops alien with crest + big single eye
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.16, cy - r * 0.42);
    ctx.lineTo(cx, cy - r * 0.78);
    ctx.lineTo(cx + r * 0.16, cy - r * 0.42);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#C084FC';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.06, r * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Huge sclera
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(cx + r * 0.04, cy - r * 0.1, r * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Iris + pupil
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(cx + r * 0.06, cy - r * 0.1, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Specular glint
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.16, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (pilotId === 'kiki') {
    // Pink alien with 3 bobbing antennae
    const bob = Math.sin(t * 7.5) * r * 0.05;
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    const tips: Array<[number, number]> = [
      [cx - r * 0.34, cy - r * 0.74 + bob],
      [cx, cy - r * 0.84 - bob * 0.6],
      [cx + r * 0.34, cy - r * 0.74 + bob],
    ];
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.2, cy - r * 0.36);
    ctx.lineTo(tips[0]![0], tips[0]![1]);
    ctx.moveTo(cx, cy - r * 0.42);
    ctx.lineTo(tips[1]![0], tips[1]![1]);
    ctx.moveTo(cx + r * 0.2, cy - r * 0.36);
    ctx.lineTo(tips[2]![0], tips[2]![1]);
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    for (const [tx, ty] of tips) {
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(1.4, r * 0.09), 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.06, r * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.22, cy + r * 0.06, r * 0.09, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.24, cy + r * 0.06, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling eyes
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.arc(cx - r * 0.13, cy - r * 0.08, r * 0.11, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.17, cy - r * 0.08, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - r * 0.15, cy - r * 0.12, r * 0.045, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.15, cy - r * 0.12, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (pilotId === 'robo-x') {
    // Chrome/slate robot alien with scanning cyan LED visor
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = Math.max(1.3, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.44);
    ctx.lineTo(cx, cy - r * 0.76);
    ctx.stroke();
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.78, Math.max(1.6, r * 0.1), 0, Math.PI * 2);
    ctx.fill();

    // Ear bolts
    ctx.fillStyle = '#64748B';
    ctx.fillRect(cx - r * 0.52, cy - r * 0.18, r * 0.12, r * 0.22);
    ctx.fillRect(cx + r * 0.4, cy - r * 0.18, r * 0.12, r * 0.22);

    // Metallic head
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.07, r * 0.43, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark visor strip
    ctx.fillStyle = '#020617';
    ctx.fillRect(cx - r * 0.34, cy - r * 0.2, r * 0.68, r * 0.2);

    // Scanning cyan eye LED
    const scanOffset = Math.sin(t * 6.5) * r * 0.2;
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(cx + scanOffset, cy - r * 0.1, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Default: 'zib' - Cute green big-eyed alien
  ctx.strokeStyle = '#4ADE80';
  ctx.lineWidth = Math.max(1.3, r * 0.09);
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.22, cy - r * 0.36);
  ctx.lineTo(cx - r * 0.38, cy - r * 0.72);
  ctx.moveTo(cx + r * 0.2, cy - r * 0.36);
  ctx.lineTo(cx + r * 0.35, cy - r * 0.72);
  ctx.stroke();
  ctx.fillStyle = '#BBF7D0';
  ctx.beginPath();
  ctx.arc(cx - r * 0.38, cy - r * 0.74, Math.max(1.5, r * 0.1), 0, Math.PI * 2);
  ctx.arc(cx + r * 0.35, cy - r * 0.74, Math.max(1.5, r * 0.1), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.08, r * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(cx - r * 0.14, cy - r * 0.1, r * 0.13, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.18, cy - r * 0.1, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - r * 0.17, cy - r * 0.14, r * 0.045, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.15, cy - r * 0.14, r * 0.045, 0, Math.PI * 2);
  ctx.fill();
}

function drawGlassDome(
  ctx: CanvasRenderingContext2D,
  domeX: number,
  domeY: number,
  domeR: number,
  tintHex: string,
): void {
  const domeGrad = ctx.createRadialGradient(
    domeX - domeR * 0.2,
    domeY - domeR * 0.4,
    1,
    domeX,
    domeY,
    domeR,
  );
  domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  domeGrad.addColorStop(0.55, hexToRgba(tintHex, 0.22));
  domeGrad.addColorStop(1, hexToRgba(tintHex, 0.4));
  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(domeX, domeY + domeR * 0.12, domeR, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawShipHullAndDomePos(
  ctx: CanvasRenderingContext2D,
  shipId: CosmicShipId,
  halfW: number,
  halfH: number,
  shipVy: number,
  t: number,
  palette: Required<VisualizerPalette>,
  reducedMotion: boolean,
): { domeX: number; domeY: number; domeR: number; domeTint: string } {
  const flameFlicker = 0.82 + 0.24 * Math.sin(t * 42);
  const thrustBoost = shipVy < -35 ? 1.45 : 1.0;

  if (shipId === 'saucer-x') {
    // Classic Flying Saucer
    const flameLen = halfW * 0.7 * flameFlicker * thrustBoost;
    const thrGrad = ctx.createRadialGradient(-halfW * 0.4, halfH * 0.25, 1, -halfW * 0.4, halfH * 0.25, flameLen);
    thrGrad.addColorStop(0, 'rgba(34, 211, 238, 0.85)');
    thrGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = thrGrad;
    ctx.beginPath();
    ctx.arc(-halfW * 0.45, halfH * 0.18, flameLen * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Lower emitter ring
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, halfH * 0.22, halfW * 0.56, halfH * 0.22, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, halfH * 0.22, halfH * 0.34, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Main disc
    const discGrad = ctx.createLinearGradient(0, -halfH * 0.4, 0, halfH * 0.4);
    discGrad.addColorStop(0, '#E2E8F0');
    discGrad.addColorStop(0.5, '#64748B');
    discGrad.addColorStop(1, '#1E293B');
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = reducedMotion ? 0 : 10;
    ctx.fillStyle = discGrad;
    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, halfW * 0.96, halfH * 0.36, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, halfH * 0.55, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Rotating rim lights
    for (let b = 0; b < 6; b++) {
      const ang = (t * 5.2 + (b * Math.PI * 2) / 6) % (Math.PI * 2);
      if (Math.sin(ang) > -0.3) {
        const lx = Math.cos(ang) * halfW * 0.78;
        const ly = Math.sin(ang) * halfH * 0.16;
        ctx.fillStyle = b % 2 === 0 ? '#4ADE80' : palette.tertiary;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return { domeX: 0, domeY: -halfH * 0.22, domeR: halfH * 0.56, domeTint: '#A5F3FC' };
  }

  if (shipId === 'manta') {
    // Cyber Stingray Manta Wing
    const wingRipple = Math.sin(t * 9) * halfH * 0.1;
    const flameLen = halfW * 0.78 * flameFlicker * thrustBoost;
    const tailGrad = ctx.createLinearGradient(-halfW * 0.65, 0, -halfW * 0.65 - flameLen, 0);
    tailGrad.addColorStop(0, '#A5F3FC');
    tailGrad.addColorStop(0.45, '#2DD4BF');
    tailGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.strokeStyle = tailGrad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.6, -halfH * 0.22);
    ctx.lineTo(-halfW * 0.65 - flameLen, -halfH * 0.12 + wingRipple);
    ctx.moveTo(-halfW * 0.6, halfH * 0.22);
    ctx.lineTo(-halfW * 0.65 - flameLen, halfH * 0.12 - wingRipple);
    ctx.stroke();

    const hullGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    hullGrad.addColorStop(0, '#0F766E');
    hullGrad.addColorStop(0.5, '#06B6D4');
    hullGrad.addColorStop(1, '#CCFBF1');

    ctx.shadowColor = '#2DD4BF';
    ctx.shadowBlur = reducedMotion ? 0 : 10;
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#5EEAD4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(halfW * 0.96, 0);
    ctx.bezierCurveTo(
      halfW * 0.42,
      -halfH * 0.42,
      -halfW * 0.18,
      -halfH * 1.08 + wingRipple,
      -halfW * 0.82,
      -halfH * 0.92 + wingRipple,
    );
    ctx.quadraticCurveTo(-halfW * 0.42, -halfH * 0.24, -halfW * 0.85, 0);
    ctx.quadraticCurveTo(-halfW * 0.42, halfH * 0.24, -halfW * 0.82, halfH * 0.92 - wingRipple);
    ctx.bezierCurveTo(
      -halfW * 0.18,
      halfH * 1.08 - wingRipple,
      halfW * 0.42,
      halfH * 0.42,
      halfW * 0.96,
      0,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Bio-neon wing veins
    ctx.strokeStyle = palette.tertiary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(halfW * 0.4, 0);
    ctx.lineTo(-halfW * 0.55, -halfH * 0.65 + wingRipple * 0.6);
    ctx.moveTo(halfW * 0.4, 0);
    ctx.lineTo(-halfW * 0.55, halfH * 0.65 - wingRipple * 0.6);
    ctx.stroke();

    return { domeX: halfW * 0.1, domeY: -halfH * 0.24, domeR: halfH * 0.52, domeTint: '#5EEAD4' };
  }

  if (shipId === 'comet') {
    // Round retro pod with long golden/magenta flame tail & gyro ring
    const flameLen = halfW * 1.45 * flameFlicker * thrustBoost;
    const outerTail = ctx.createLinearGradient(-halfW * 0.4, 0, -halfW * 0.4 - flameLen, 0);
    outerTail.addColorStop(0, '#FEF08A');
    outerTail.addColorStop(0.3, '#FB923C');
    outerTail.addColorStop(0.7, '#EC4899');
    outerTail.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = outerTail;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.35, -halfH * 0.48);
    ctx.quadraticCurveTo(-halfW * 0.8 - flameLen * 0.55, -halfH * 0.18, -halfW * 0.4 - flameLen, 0);
    ctx.quadraticCurveTo(-halfW * 0.8 - flameLen * 0.55, halfH * 0.18, -halfW * 0.35, halfH * 0.48);
    ctx.closePath();
    ctx.fill();

    // Inner bright flame core
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.38, -halfH * 0.2);
    ctx.lineTo(-halfW * 0.38 - flameLen * 0.45, 0);
    ctx.lineTo(-halfW * 0.38, halfH * 0.2);
    ctx.closePath();
    ctx.fill();

    // Orbital gyro ring
    ctx.save();
    ctx.rotate(Math.sin(t * 2.5) * 0.25 + 0.35);
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, halfW * 0.62, halfH * 0.85, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, halfH * 0.72, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();

    // Round pod hull
    const podR = halfH * 0.66;
    const podGrad = ctx.createRadialGradient(-podR * 0.25, -podR * 0.25, 2, 0, 0, podR);
    podGrad.addColorStop(0, '#FDF4FF');
    podGrad.addColorStop(0.5, '#F472B6');
    podGrad.addColorStop(1, '#7E22CE');
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = reducedMotion ? 0 : 10;
    ctx.fillStyle = podGrad;
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, halfH * 0.08, podR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    return { domeX: halfW * 0.06, domeY: -halfH * 0.26, domeR: halfH * 0.56, domeTint: '#FDE047' };
  }

  if (shipId === 'crystal-wing') {
    // Faceted crystalline starfighter
    const flameLen = halfW * 0.85 * flameFlicker * thrustBoost;
    const shardFlame = ctx.createLinearGradient(-halfW * 0.7, 0, -halfW * 0.7 - flameLen, 0);
    shardFlame.addColorStop(0, '#FFFFFF');
    shardFlame.addColorStop(0.4, '#60A5FA');
    shardFlame.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = shardFlame;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.68, -halfH * 0.24);
    ctx.lineTo(-halfW * 0.7 - flameLen, 0);
    ctx.lineTo(-halfW * 0.68, halfH * 0.24);
    ctx.closePath();
    ctx.fill();

    // Outer crystal wing silhouette
    const crysGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    crysGrad.addColorStop(0, '#4338CA');
    crysGrad.addColorStop(0.5, '#38BDF8');
    crysGrad.addColorStop(1, '#E0F2FE');

    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = reducedMotion ? 0 : 12;
    ctx.fillStyle = crysGrad;
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW * 0.22, -halfH * 0.45);
    ctx.lineTo(-halfW * 0.28, -halfH * 0.96);
    ctx.lineTo(-halfW * 0.86, -halfH * 0.56);
    ctx.lineTo(-halfW * 0.62, 0);
    ctx.lineTo(-halfW * 0.86, halfH * 0.56);
    ctx.lineTo(-halfW * 0.28, halfH * 0.96);
    ctx.lineTo(halfW * 0.22, halfH * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Facet inner crystal lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(-halfW * 0.62, 0);
    ctx.moveTo(halfW * 0.22, -halfH * 0.45);
    ctx.lineTo(-halfW * 0.62, 0);
    ctx.lineTo(halfW * 0.22, halfH * 0.45);
    ctx.moveTo(-halfW * 0.28, -halfH * 0.96);
    ctx.lineTo(halfW * 0.1, -halfH * 0.05);
    ctx.lineTo(-halfW * 0.28, halfH * 0.96);
    ctx.stroke();

    return { domeX: halfW * 0.06, domeY: -halfH * 0.26, domeR: halfH * 0.54, domeTint: '#BAE6FD' };
  }

  // Default: 'nova-dart'
  const flameLen = halfW * 0.85 * flameFlicker * thrustBoost;
  const flameGrad = ctx.createLinearGradient(-halfW * 0.82, 0, -halfW * 0.82 - flameLen, 0);
  flameGrad.addColorStop(0, '#FFFFFF');
  flameGrad.addColorStop(0.35, palette.secondary);
  flameGrad.addColorStop(0.75, palette.primary);
  flameGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.78, -halfH * 0.34);
  ctx.lineTo(-halfW * 0.82 - flameLen, 0);
  ctx.lineTo(-halfW * 0.78, halfH * 0.34);
  ctx.closePath();
  ctx.fill();

  const hullGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
  hullGrad.addColorStop(0, '#312E81');
  hullGrad.addColorStop(0.5, '#6366F1');
  hullGrad.addColorStop(1, '#E0E7FF');

  ctx.shadowColor = palette.secondary;
  ctx.shadowBlur = reducedMotion ? 0 : 12;
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = palette.secondary;
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.moveTo(halfW, 0);
  ctx.quadraticCurveTo(halfW * 0.35, -halfH * 0.52, -halfW * 0.45, -halfH * 0.46);
  ctx.lineTo(-halfW * 0.92, -halfH * 0.9);
  ctx.lineTo(-halfW * 0.68, -halfH * 0.22);
  ctx.lineTo(-halfW * 0.82, 0);
  ctx.lineTo(-halfW * 0.68, halfH * 0.22);
  ctx.lineTo(-halfW * 0.92, halfH * 0.9);
  ctx.lineTo(-halfW * 0.45, halfH * 0.46);
  ctx.quadraticCurveTo(halfW * 0.35, halfH * 0.52, halfW, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = palette.tertiary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.5, halfH * 0.18);
  ctx.lineTo(halfW * 0.65, halfH * 0.08);
  ctx.stroke();

  return { domeX: halfW * 0.06, domeY: -halfH * 0.28, domeR: halfH * 0.58, domeTint: '#22D3EE' };
}

/**
 * Renders the player spaceship, pilot, muzzle flash, and optional shield bubble.
 */
export function renderShipAndPilot(
  ctx: CanvasRenderingContext2D,
  opts: RenderShipOptions,
): void {
  const shipId = normalizeShipId(opts.shipId);
  const pilotId = normalizePilotId(opts.pilotId);
  const t = opts.timeSec;

  ctx.save();
  ctx.translate(opts.shipX, opts.shipY);

  if (opts.invulnTimer > 0 && Math.floor(opts.invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.36;
  }

  ctx.rotate(opts.shipTilt);

  const halfW = opts.shipW * 0.5;
  const halfH = opts.shipH * 0.5;

  const dome = drawShipHullAndDomePos(
    ctx,
    shipId,
    halfW,
    halfH,
    opts.shipVy,
    t,
    opts.palette,
    opts.reducedMotion,
  );

  // Pilot inside glass dome
  drawPilotCharacter(ctx, pilotId, dome.domeX, dome.domeY, dome.domeR, t);
  drawGlassDome(ctx, dome.domeX, dome.domeY, dome.domeR, dome.domeTint);

  // Muzzle flash when firing laser
  if (opts.muzzleFlash && opts.muzzleFlash > 0) {
    const fAlpha = Math.min(1, opts.muzzleFlash);
    const noseX = halfW + 4;
    const flashGrad = ctx.createRadialGradient(noseX, 0, 1, noseX, 0, halfH * 0.75);
    flashGrad.addColorStop(0, `rgba(255, 255, 255, ${fAlpha})`);
    flashGrad.addColorStop(0.5, hexToRgba(opts.palette.secondary, fAlpha * 0.65));
    flashGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = flashGrad;
    ctx.beginPath();
    ctx.arc(noseX, 0, halfH * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // Active Hex Cyan Shield Bubble
  if (opts.shield) {
    ctx.save();
    ctx.rotate(-opts.shipTilt + t * 1.4);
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

/**
 * Draws a ship or pilot cosmetic preview onto a hangar canvas.
 */
export function renderCosmeticPreview(
  ctx: CanvasRenderingContext2D,
  kind: 'ship' | 'pilot',
  id: string,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  palette?: VisualizerPalette,
  pilotId: string = 'zib',
): void {
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const resolvedPalette: Required<VisualizerPalette> = {
    primary: palette?.primary?.trim() || DEFAULT_PALETTE.primary,
    secondary: palette?.secondary?.trim() || DEFAULT_PALETTE.secondary,
    tertiary: palette?.tertiary?.trim() || DEFAULT_PALETTE.tertiary,
  };

  if (kind === 'ship') {
    const shipH = 38 * safeScale;
    const shipW = shipH * 1.48;
    renderShipAndPilot(ctx, {
      shipId: normalizeShipId(id),
      pilotId: normalizePilotId(pilotId),
      shipX: x,
      shipY: y + Math.sin(t * 2.4) * 2 * safeScale,
      shipW,
      shipH,
      shipTilt: Math.sin(t * 1.8) * 0.06,
      shipVy: -45,
      invulnTimer: 0,
      shield: false,
      timeSec: t,
      palette: resolvedPalette,
      reducedMotion: false,
    });
    return;
  }

  // Pilot portrait preview
  const normalizedPilot = normalizePilotId(id);
  const r = 24 * safeScale;
  ctx.save();
  ctx.translate(x, y + r * 0.18);

  // Subtle holographic ring backdrop
  const halo = ctx.createRadialGradient(0, -r * 0.1, r * 0.2, 0, -r * 0.1, r * 1.25);
  halo.addColorStop(0, hexToRgba(resolvedPalette.secondary, 0.25));
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -r * 0.1, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  drawPilotCharacter(ctx, normalizedPilot, 0, 0, r, t);
  drawGlassDome(ctx, 0, 0, r * 1.05, resolvedPalette.secondary);

  ctx.restore();
}
