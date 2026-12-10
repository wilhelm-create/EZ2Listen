import type { VisualizerPalette } from '@ez2listen/core';
import {
  renderCosmeticPreview,
  type CosmicPilotId,
  type CosmicShipId,
  type CosmicTrailStyle,
} from './cosmic-runner-render-ship';

export type { CosmicPilotId, CosmicShipId, CosmicTrailStyle } from './cosmic-runner-render-ship';

export const COSMIC_RUNNER_PROGRESS_KEY = 'ez2listen-cosmic-runner-progress';

export interface CosmicShipDef {
  id: CosmicShipId;
  name: string;
  description: string;
  cost: number;
  trailStyle: CosmicTrailStyle;
  primaryColor: string;
  accentColor: string;
}

export interface CosmicPilotDef {
  id: CosmicPilotId;
  name: string;
  description: string;
  cost: number;
  accentColor: string;
}

export const COSMIC_SHIPS: readonly CosmicShipDef[] = [
  {
    id: 'nova-dart',
    name: 'Nova Dart',
    description: 'Sleek swept-wing neon interceptor.',
    cost: 0,
    trailStyle: 'flame',
    primaryColor: '#6366F1',
    accentColor: '#22D3EE',
  },
  {
    id: 'saucer-x',
    name: 'Saucer-X',
    description: 'Classic chrome flying saucer with rotating rim lights.',
    cost: 150,
    trailStyle: 'rings',
    primaryColor: '#94A3B8',
    accentColor: '#4ADE80',
  },
  {
    id: 'manta',
    name: 'Manta Ray',
    description: 'Bio-cyber stingray cruiser with undulating wingtips.',
    cost: 300,
    trailStyle: 'ribbon',
    primaryColor: '#06B6D4',
    accentColor: '#5EEAD4',
  },
  {
    id: 'comet',
    name: 'Comet Pod',
    description: 'Orbital capsule with golden gyro ring and blazing comet tail.',
    cost: 500,
    trailStyle: 'comet',
    primaryColor: '#F472B6',
    accentColor: '#FBBF24',
  },
  {
    id: 'crystal-wing',
    name: 'Crystal Wing',
    description: 'Faceted prism starfighter forged from harmonic quartz.',
    cost: 800,
    trailStyle: 'shards',
    primaryColor: '#38BDF8',
    accentColor: '#BAE6FD',
  },
] as const;

export const COSMIC_PILOTS: readonly CosmicPilotDef[] = [
  {
    id: 'zib',
    name: 'Zib',
    description: 'Big-eyed green star explorer with twin glowing antennae.',
    cost: 0,
    accentColor: '#4ADE80',
  },
  {
    id: 'blorb',
    name: 'Blorb',
    description: 'Cosmic purple cyclops with razor-sharp beat focus.',
    cost: 100,
    accentColor: '#C084FC',
  },
  {
    id: 'kiki',
    name: 'Kiki',
    description: 'Hyper-cheerful pink alien tuned by three antennae.',
    cost: 250,
    accentColor: '#F472B6',
  },
  {
    id: 'robo-x',
    name: 'Robo-X',
    description: 'Autonomous chrome navigator with scanning cyan visor.',
    cost: 400,
    accentColor: '#22D3EE',
  },
] as const;

export interface CosmicProgressStats {
  runs: number;
  bestCombo: number;
  bossesDefeated: number;
  ufosDestroyed: number;
  perfectShots: number;
}

export interface CosmicProgress {
  orbsBank: number;
  unlockedShips: string[];
  unlockedPilots: string[];
  selectedShip: string;
  selectedPilot: string;
  stats: CosmicProgressStats;
}

export interface UnlockCosmeticResult {
  ok: boolean;
  progress: CosmicProgress;
  reason?: 'not_found' | 'already_unlocked' | 'insufficient_orbs';
}

export interface SelectCosmeticResult {
  ok: boolean;
  progress: CosmicProgress;
  reason?: 'not_found' | 'locked';
}

const VALID_SHIP_IDS = new Set<string>(COSMIC_SHIPS.map((s) => s.id));
const VALID_PILOT_IDS = new Set<string>(COSMIC_PILOTS.map((p) => p.id));

function nonNegInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

export function getShipDef(id: string): CosmicShipDef {
  return COSMIC_SHIPS.find((s) => s.id === id) ?? COSMIC_SHIPS[0]!;
}

export function getPilotDef(id: string): CosmicPilotDef {
  return COSMIC_PILOTS.find((p) => p.id === id) ?? COSMIC_PILOTS[0]!;
}

export function createDefaultCosmicProgress(): CosmicProgress {
  return {
    orbsBank: 0,
    unlockedShips: ['nova-dart'],
    unlockedPilots: ['zib'],
    selectedShip: 'nova-dart',
    selectedPilot: 'zib',
    stats: {
      runs: 0,
      bestCombo: 1,
      bossesDefeated: 0,
      ufosDestroyed: 0,
      perfectShots: 0,
    },
  };
}

export function sanitizeCosmicProgress(raw: unknown): CosmicProgress {
  const base = createDefaultCosmicProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  const obj = raw as Record<string, unknown>;
  const orbsBank = nonNegInt(obj.orbsBank, 0);

  const unlockedShipsSet = new Set<string>(['nova-dart']);
  if (Array.isArray(obj.unlockedShips)) {
    for (const item of obj.unlockedShips) {
      if (typeof item === 'string' && VALID_SHIP_IDS.has(item)) {
        unlockedShipsSet.add(item);
      }
    }
  }

  const unlockedPilotsSet = new Set<string>(['zib']);
  if (Array.isArray(obj.unlockedPilots)) {
    for (const item of obj.unlockedPilots) {
      if (typeof item === 'string' && VALID_PILOT_IDS.has(item)) {
        unlockedPilotsSet.add(item);
      }
    }
  }

  const unlockedShips = Array.from(unlockedShipsSet);
  const unlockedPilots = Array.from(unlockedPilotsSet);

  const selectedShip =
    typeof obj.selectedShip === 'string' && unlockedShipsSet.has(obj.selectedShip)
      ? obj.selectedShip
      : 'nova-dart';
  const selectedPilot =
    typeof obj.selectedPilot === 'string' && unlockedPilotsSet.has(obj.selectedPilot)
      ? obj.selectedPilot
      : 'zib';

  const rawStats =
    obj.stats && typeof obj.stats === 'object' && !Array.isArray(obj.stats)
      ? (obj.stats as Record<string, unknown>)
      : {};

  return {
    orbsBank,
    unlockedShips,
    unlockedPilots,
    selectedShip,
    selectedPilot,
    stats: {
      runs: nonNegInt(rawStats.runs, 0),
      bestCombo: Math.max(1, nonNegInt(rawStats.bestCombo, 1)),
      bossesDefeated: nonNegInt(rawStats.bossesDefeated, 0),
      ufosDestroyed: nonNegInt(rawStats.ufosDestroyed, 0),
      perfectShots: nonNegInt(rawStats.perfectShots, 0),
    },
  };
}

export function loadCosmicProgress(): CosmicProgress {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return createDefaultCosmicProgress();
  }
  try {
    const raw = window.localStorage.getItem(COSMIC_RUNNER_PROGRESS_KEY);
    if (!raw) return createDefaultCosmicProgress();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeCosmicProgress(parsed);
  } catch {
    return createDefaultCosmicProgress();
  }
}

export function saveCosmicProgress(progress: CosmicProgress): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    const normalized = sanitizeCosmicProgress(progress);
    window.localStorage.setItem(COSMIC_RUNNER_PROGRESS_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore quota or restricted storage errors
  }
}

export function depositRunOrbs(
  progress: CosmicProgress,
  orbs: number,
  runStats?: Partial<CosmicProgressStats>,
): CosmicProgress {
  const safe = sanitizeCosmicProgress(progress);
  const gainedOrbs = nonNegInt(orbs, 0);

  return {
    ...safe,
    orbsBank: safe.orbsBank + gainedOrbs,
    stats: {
      runs: safe.stats.runs + nonNegInt(runStats?.runs, 0),
      bestCombo: Math.max(safe.stats.bestCombo, nonNegInt(runStats?.bestCombo, 1)),
      bossesDefeated: safe.stats.bossesDefeated + nonNegInt(runStats?.bossesDefeated, 0),
      ufosDestroyed: safe.stats.ufosDestroyed + nonNegInt(runStats?.ufosDestroyed, 0),
      perfectShots: safe.stats.perfectShots + nonNegInt(runStats?.perfectShots, 0),
    },
  };
}

export function tryUnlock(
  progress: CosmicProgress,
  kind: 'ship' | 'pilot',
  id: string,
): UnlockCosmeticResult {
  const safe = sanitizeCosmicProgress(progress);

  if (kind === 'ship') {
    const ship = COSMIC_SHIPS.find((s) => s.id === id);
    if (!ship) {
      return { ok: false, progress: safe, reason: 'not_found' };
    }
    if (safe.unlockedShips.includes(id)) {
      return { ok: false, progress: safe, reason: 'already_unlocked' };
    }
    if (safe.orbsBank < ship.cost) {
      return { ok: false, progress: safe, reason: 'insufficient_orbs' };
    }
    return {
      ok: true,
      progress: {
        ...safe,
        orbsBank: safe.orbsBank - ship.cost,
        unlockedShips: [...safe.unlockedShips, ship.id],
      },
    };
  }

  const pilot = COSMIC_PILOTS.find((p) => p.id === id);
  if (!pilot) {
    return { ok: false, progress: safe, reason: 'not_found' };
  }
  if (safe.unlockedPilots.includes(id)) {
    return { ok: false, progress: safe, reason: 'already_unlocked' };
  }
  if (safe.orbsBank < pilot.cost) {
    return { ok: false, progress: safe, reason: 'insufficient_orbs' };
  }
  return {
    ok: true,
    progress: {
      ...safe,
      orbsBank: safe.orbsBank - pilot.cost,
      unlockedPilots: [...safe.unlockedPilots, pilot.id],
    },
  };
}

export function selectCosmetic(
  progress: CosmicProgress,
  kind: 'ship' | 'pilot',
  id: string,
): SelectCosmeticResult {
  const safe = sanitizeCosmicProgress(progress);

  if (kind === 'ship') {
    if (!VALID_SHIP_IDS.has(id)) {
      return { ok: false, progress: safe, reason: 'not_found' };
    }
    if (!safe.unlockedShips.includes(id)) {
      return { ok: false, progress: safe, reason: 'locked' };
    }
    return {
      ok: true,
      progress: {
        ...safe,
        selectedShip: id,
      },
    };
  }

  if (!VALID_PILOT_IDS.has(id)) {
    return { ok: false, progress: safe, reason: 'not_found' };
  }
  if (!safe.unlockedPilots.includes(id)) {
    return { ok: false, progress: safe, reason: 'locked' };
  }
  return {
    ok: true,
    progress: {
      ...safe,
      selectedPilot: id,
    },
  };
}

export function previewDraw(
  ctx: CanvasRenderingContext2D,
  kind: 'ship' | 'pilot',
  id: string,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  palette?: VisualizerPalette,
): void {
  renderCosmeticPreview(ctx, kind, id, x, y, scale, timeSec, palette);
}
