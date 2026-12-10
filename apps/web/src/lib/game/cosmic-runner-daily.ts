import { COSMIC_THEME_IDS, type CosmicThemeId } from './cosmic-runner-themes';

export interface CosmicDailyChallenge {
  dateKey: string;
  seed: number;
  bpm: number;
  profile: CosmicThemeId;
  durationHintSec: number;
}

function hashFnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0 || 0x9e3779b9;
}

function nextUint32(state: number): number {
  let x = (state + 0x6d2b79f5) | 0;
  x = Math.imul(x ^ (x >>> 15), 1 | x);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return (x ^ (x >>> 14)) >>> 0;
}

/**
 * Returns the UTC calendar date string in YYYY-MM-DD format.
 */
export function getUtcDateKey(date: Date = new Date()): string {
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const year = safeDate.getUTCFullYear();
  const month = String(safeDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(safeDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes a deterministic daily challenge configuration from a YYYY-MM-DD dateKey.
 */
export function getCosmicDailyChallenge(dateKey: string): CosmicDailyChallenge {
  const normalizedKey = dateKey.trim() || getUtcDateKey();
  const seed = hashFnv1a32(`ez2listen-cosmic-daily:${normalizedKey}`);

  const r1 = nextUint32(seed);
  const r2 = nextUint32(r1);
  const r3 = nextUint32(r2);

  // BPM deterministically in [100, 140]
  const bpm = 100 + (r1 % 41);
  const profile = COSMIC_THEME_IDS[r2 % COSMIC_THEME_IDS.length] ?? 'synthwave';
  // Duration hint between 90s and 135s in 15s increments
  const durationHintSec = 90 + (r3 % 4) * 15;

  return {
    dateKey: normalizedKey,
    seed,
    bpm,
    profile,
    durationHintSec,
  };
}

/**
 * Deterministic boss arrival time in daily mode (60.0s .. 73.0s).
 * Warning ('boss_incoming') begins 2s earlier (58.0s .. 71.0s).
 */
export function getDailyBossTriggerSec(seed: number): number {
  const r = nextUint32(seed >>> 0);
  return 60 + (r % 13001) / 1000;
}
