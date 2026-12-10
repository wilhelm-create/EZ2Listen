import {
  computePassportSummary,
  type ListeningPassportStats,
  type ListeningPassportSummary,
} from './passport';

export const EXPLORER_MIN_COUNTRY_MINUTES = 5;

export type PassportLevelId =
  | 'listener'
  | 'frequent_flyer'
  | 'globe_trotter'
  | 'signal_hunter'
  | 'world_ambassador'
  | 'radio_legend';

export interface PassportLevelDefinition {
  level: number;
  id: PassportLevelId;
  minXp: number;
}

export const PASSPORT_LEVELS: readonly PassportLevelDefinition[] = [
  { level: 1, id: 'listener', minXp: 0 },
  { level: 2, id: 'frequent_flyer', minXp: 100 },
  { level: 3, id: 'globe_trotter', minXp: 350 },
  { level: 4, id: 'signal_hunter', minXp: 900 },
  { level: 5, id: 'world_ambassador', minXp: 2000 },
  { level: 6, id: 'radio_legend', minXp: 5000 },
] as const;

export type PassportBadgeId =
  | 'first_hour'
  | 'marathon_10h'
  | 'country_hopper_3'
  | 'euro_tour_10'
  | 'global_nomad_25'
  | 'streak_3'
  | 'streak_7'
  | 'zero_mb_hero';

export type PassportShowcaseBadgeId = 'newcomer' | PassportBadgeId;

export const PASSPORT_BADGE_RARITY_ORDER: readonly PassportBadgeId[] = [
  'global_nomad_25',
  'marathon_10h',
  'euro_tour_10',
  'streak_7',
  'zero_mb_hero',
  'country_hopper_3',
  'streak_3',
  'first_hour',
] as const;

export interface PassportBadgeDefinition {
  id: PassportBadgeId;
  target: number;
  metric: 'minutes' | 'countries' | 'streak' | 'mbSaved';
}

export const PASSPORT_BADGE_DEFINITIONS: readonly PassportBadgeDefinition[] = [
  { id: 'first_hour', target: 60, metric: 'minutes' },
  { id: 'marathon_10h', target: 600, metric: 'minutes' },
  { id: 'country_hopper_3', target: 3, metric: 'countries' },
  { id: 'euro_tour_10', target: 10, metric: 'countries' },
  { id: 'global_nomad_25', target: 25, metric: 'countries' },
  { id: 'streak_3', target: 3, metric: 'streak' },
  { id: 'streak_7', target: 7, metric: 'streak' },
  { id: 'zero_mb_hero', target: 100, metric: 'mbSaved' },
] as const;

export interface PassportLevelInfo {
  level: number;
  id: PassportLevelId;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number | null;
  progressPct: number;
}

export interface PassportBadgeStatus {
  id: PassportBadgeId;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface PassportCompetitionProfile {
  summary: ListeningPassportSummary;
  xp: number;
  level: PassportLevelInfo;
  badges: PassportBadgeStatus[];
  unlockedBadgeIds: PassportBadgeId[];
  qualifiedCountriesCount: number;
}

export interface PassportChallengeSnapshot {
  v: 1;
  name: string;
  minutes: number;
  hours: string;
  countries: number;
  streak: number;
  mbSaved: number;
  xp: number;
  level: number;
  levelId: PassportLevelId;
  badges: PassportBadgeId[];
  createdAt: string;
}

export interface DecodedPassportChallenge {
  snapshot: PassportChallengeSnapshot;
  signature?: string;
}

export type PassportDuelMetricKey = 'minutes' | 'countries' | 'streak' | 'xp';

export interface PassportDuelMetricComparison {
  key: PassportDuelMetricKey;
  localValue: number;
  challengerValue: number;
  winner: 'local' | 'challenger' | 'tie';
}

export interface PassportDuelComparison {
  metrics: PassportDuelMetricComparison[];
  localWins: number;
  challengerWins: number;
  ties: number;
  verdict: 'win' | 'loss' | 'tie';
  localProfile: PassportCompetitionProfile;
}

const VALID_BADGE_IDS = new Set<string>(PASSPORT_BADGE_DEFINITIONS.map((b) => b.id));
const VALID_LEVEL_IDS = new Set<string>(PASSPORT_LEVELS.map((l) => l.id));

export function sanitizeChallengerName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  return cleaned.length >= 2 ? cleaned : 'Listener';
}

export function countQualifiedExplorerCountries(
  stats: ListeningPassportStats,
  minMinutes: number = EXPLORER_MIN_COUNTRY_MINUTES,
): number {
  let count = 0;
  for (const minutes of Object.values(stats.countryMinutes ?? {})) {
    if (typeof minutes === 'number' && Number.isFinite(minutes) && minutes >= minMinutes) {
      count += 1;
    }
  }
  return count;
}

export function computePassportXp(
  stats: ListeningPassportStats,
  summary: ListeningPassportSummary,
): number {
  const qualifiedCountries = countQualifiedExplorerCountries(stats);
  const minutesXp = Math.max(0, Math.floor(summary.totalListeningMinutes));
  const countryXp = qualifiedCountries * 25;
  const streakXp = Math.max(0, Math.floor(summary.currentStreakDays)) * 15;
  const zeroMbXp = Math.floor(Math.max(0, summary.estimatedMbSaved) / 5);
  const communityXp = Math.max(0, Math.floor(stats.communityXp ?? 0));
  return minutesXp + countryXp + streakXp + zeroMbXp + communityXp;
}

export function computePassportLevel(xpInput: number): PassportLevelInfo {
  const xp = Math.max(0, Math.floor(Number.isFinite(xpInput) ? xpInput : 0));
  let current = PASSPORT_LEVELS[0];
  let next: PassportLevelDefinition | null = PASSPORT_LEVELS[1] ?? null;

  for (let i = 0; i < PASSPORT_LEVELS.length; i += 1) {
    const candidate = PASSPORT_LEVELS[i];
    if (xp >= candidate.minXp) {
      current = candidate;
      next = PASSPORT_LEVELS[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      id: current.id,
      xp,
      currentLevelXp: current.minXp,
      nextLevelXp: null,
      progressPct: 100,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));

  return {
    level: current.level,
    id: current.id,
    xp,
    currentLevelXp: current.minXp,
    nextLevelXp: next.minXp,
    progressPct,
  };
}

export function computePassportBadges(
  _stats: ListeningPassportStats,
  summary: ListeningPassportSummary,
): PassportBadgeStatus[] {
  return PASSPORT_BADGE_DEFINITIONS.map((def) => {
    let progress = 0;
    if (def.metric === 'minutes') {
      progress = Math.max(0, Math.floor(summary.totalListeningMinutes));
    } else if (def.metric === 'countries') {
      progress = Math.max(0, Math.floor(summary.countriesVisitedCount));
    } else if (def.metric === 'streak') {
      progress = Math.max(0, Math.floor(summary.currentStreakDays));
    } else if (def.metric === 'mbSaved') {
      progress = Math.max(0, Math.floor(summary.estimatedMbSaved));
    }

    return {
      id: def.id,
      unlocked: progress >= def.target,
      progress: Math.min(progress, def.target),
      target: def.target,
    };
  });
}

export function computePassportCompetitionProfile(
  stats: ListeningPassportStats,
  nowDate: Date = new Date(),
): PassportCompetitionProfile {
  const summary = computePassportSummary(stats, nowDate);
  const xp = computePassportXp(stats, summary);
  const level = computePassportLevel(xp);
  const badges = computePassportBadges(stats, summary);
  const unlockedBadgeIds = badges.filter((b) => b.unlocked).map((b) => b.id);
  const qualifiedCountriesCount = countQualifiedExplorerCountries(stats);

  return {
    summary,
    xp,
    level,
    badges,
    unlockedBadgeIds,
    qualifiedCountriesCount,
  };
}

export function getActiveShowcaseBadgeId(
  profile: PassportCompetitionProfile,
): PassportShowcaseBadgeId {
  const unlocked = new Set(profile.unlockedBadgeIds);
  for (const badgeId of PASSPORT_BADGE_RARITY_ORDER) {
    if (unlocked.has(badgeId)) {
      return badgeId;
    }
  }
  return 'newcomer';
}

export function createPassportChallengeSnapshot(
  name: string,
  stats: ListeningPassportStats,
  nowDate: Date = new Date(),
): PassportChallengeSnapshot {
  const profile = computePassportCompetitionProfile(stats, nowDate);
  return {
    v: 1,
    name: sanitizeChallengerName(name),
    minutes: profile.summary.totalListeningMinutes,
    hours: profile.summary.totalHours,
    countries: profile.summary.countriesVisitedCount,
    streak: profile.summary.currentStreakDays,
    mbSaved: profile.summary.estimatedMbSaved,
    xp: profile.xp,
    level: profile.level.level,
    levelId: profile.level.id,
    badges: profile.unlockedBadgeIds,
    createdAt: nowDate.toISOString(),
  };
}

function encodeUtf8Base64Url(text: string): string {
  if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  return Buffer.from(text, 'utf8').toString('base64url');
}

function decodeUtf8Base64Url(encoded: string): string | null {
  try {
    if (typeof TextDecoder !== 'undefined' && typeof atob === 'function') {
      const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    return Buffer.from(encoded, 'base64url').toString('utf8');
  } catch {
    return null;
  }
}

export function encodePassportChallenge(snapshot: PassportChallengeSnapshot): string {
  return encodeUtf8Base64Url(JSON.stringify(snapshot));
}

function clampSafeInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export function decodePassportChallenge(rawToken: string): DecodedPassportChallenge | null {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  const dotIndex = trimmed.indexOf('.');
  const payloadPart = dotIndex >= 0 ? trimmed.slice(0, dotIndex) : trimmed;
  const signaturePart = dotIndex >= 0 ? trimmed.slice(dotIndex + 1) : undefined;
  if (!payloadPart || (signaturePart !== undefined && !/^[A-Za-z0-9_-]{16,128}$/.test(signaturePart))) {
    return null;
  }

  const json = decodeUtf8Base64Url(payloadPart);
  if (!json) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  if (record.v !== 1 || typeof record.name !== 'string') {
    return null;
  }

  const minutes = clampSafeInt(record.minutes, 0, 5_000_000);
  const countries = clampSafeInt(record.countries, 0, 300);
  const streak = clampSafeInt(record.streak, 0, 3650);
  const mbSaved = clampSafeInt(record.mbSaved, 0, 10_000_000);
  const xp = clampSafeInt(record.xp, 0, 10_000_000);
  const level = clampSafeInt(record.level, 1, PASSPORT_LEVELS.length);

  if (
    minutes === null ||
    countries === null ||
    streak === null ||
    mbSaved === null ||
    xp === null ||
    level === null
  ) {
    return null;
  }

  const levelId: PassportLevelId =
    typeof record.levelId === 'string' && VALID_LEVEL_IDS.has(record.levelId)
      ? (record.levelId as PassportLevelId)
      : computePassportLevel(xp).id;

  const hours =
    typeof record.hours === 'string' && record.hours.trim().length > 0
      ? record.hours.trim().slice(0, 16)
      : (minutes / 60).toFixed(1);

  const badges: PassportBadgeId[] = Array.isArray(record.badges)
    ? record.badges.filter(
        (id): id is PassportBadgeId => typeof id === 'string' && VALID_BADGE_IDS.has(id),
      )
    : [];

  const createdAt =
    typeof record.createdAt === 'string' && !Number.isNaN(Date.parse(record.createdAt))
      ? record.createdAt
      : new Date().toISOString();

  return {
    snapshot: {
      v: 1,
      name: sanitizeChallengerName(record.name),
      minutes,
      hours,
      countries,
      streak,
      mbSaved,
      xp,
      level,
      levelId,
      badges: Array.from(new Set(badges)),
      createdAt,
    },
    ...(signaturePart ? { signature: signaturePart } : {}),
  };
}

export function comparePassportChallenge(
  localStats: ListeningPassportStats,
  challenger: PassportChallengeSnapshot,
  nowDate: Date = new Date(),
): PassportDuelComparison {
  const localProfile = computePassportCompetitionProfile(localStats, nowDate);
  const pairs: Array<{ key: PassportDuelMetricKey; localValue: number; challengerValue: number }> = [
    {
      key: 'minutes',
      localValue: localProfile.summary.totalListeningMinutes,
      challengerValue: challenger.minutes,
    },
    {
      key: 'countries',
      localValue: localProfile.summary.countriesVisitedCount,
      challengerValue: challenger.countries,
    },
    {
      key: 'streak',
      localValue: localProfile.summary.currentStreakDays,
      challengerValue: challenger.streak,
    },
    {
      key: 'xp',
      localValue: localProfile.xp,
      challengerValue: challenger.xp,
    },
  ];

  let localWins = 0;
  let challengerWins = 0;
  let ties = 0;

  const metrics: PassportDuelMetricComparison[] = pairs.map((pair) => {
    let winner: 'local' | 'challenger' | 'tie' = 'tie';
    if (pair.localValue > pair.challengerValue) {
      winner = 'local';
      localWins += 1;
    } else if (pair.localValue < pair.challengerValue) {
      winner = 'challenger';
      challengerWins += 1;
    } else {
      ties += 1;
    }
    return {
      key: pair.key,
      localValue: pair.localValue,
      challengerValue: pair.challengerValue,
      winner,
    };
  });

  const verdict: 'win' | 'loss' | 'tie' =
    localWins > challengerWins ? 'win' : localWins < challengerWins ? 'loss' : 'tie';

  return {
    metrics,
    localWins,
    challengerWins,
    ties,
    verdict,
    localProfile,
  };
}
