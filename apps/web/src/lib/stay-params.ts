import {
  isSoundscapeId,
  type EmbedMode,
  type EmbedPreset,
  type SoundscapeId,
} from '@ez2listen/core';

export type { EmbedMode };
export type WelcomePreset = EmbedPreset;

const VALID_WELCOME_PRESETS: ReadonlySet<WelcomePreset> = new Set<WelcomePreset>([
  'sleep',
  'chill',
  'jazz',
  'classical',
  'lobby-safe',
]);

const VALID_EMBED_MODES: ReadonlySet<EmbedMode> = new Set<EmbedMode>([
  'card',
  'kiosk',
  'mini',
]);

const AFFILIATE_PARAM_REGEX = /^[A-Za-z0-9_-]{2,32}$/;
const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;

export const MAX_STAY_NAME_LENGTH = 80;

/**
 * Sanitizes an optional `?stay=<property>` query parameter into safe plain text
 * (strips control chars and HTML angle brackets, collapses whitespace, caps at 80 chars).
 */
export function sanitizeStayName(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return null;
  return cleaned.slice(0, MAX_STAY_NAME_LENGTH);
}

export function parseWelcomePreset(raw: string | null | undefined): WelcomePreset | null {
  if (!raw || typeof raw !== 'string') return null;
  const normalized = raw.trim().toLowerCase() as WelcomePreset;
  return VALID_WELCOME_PRESETS.has(normalized) ? normalized : null;
}

/**
 * Validates referral/ambassador code parameters (`?ref=`, `?amb=`, `?hostRef=`)
 * strictly matching `^[A-Za-z0-9_-]{2,32}$`.
 */
export function sanitizeAffiliateParam(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return AFFILIATE_PARAM_REGEX.test(trimmed) ? trimmed : null;
}

export function parseEmbedMode(raw: string | null | undefined): EmbedMode {
  if (!raw || typeof raw !== 'string') return 'card';
  const normalized = raw.trim().toLowerCase() as EmbedMode;
  return VALID_EMBED_MODES.has(normalized) ? normalized : 'card';
}

export function parseSoundscapeParam(raw: string | null | undefined): SoundscapeId | null {
  if (!raw || typeof raw !== 'string') return null;
  let candidate = raw.trim().toLowerCase();
  if (candidate.startsWith('procedural://soundscape/')) {
    candidate = candidate.slice('procedural://soundscape/'.length);
  } else if (candidate.startsWith('soundscape:')) {
    candidate = candidate.slice('soundscape:'.length);
  }
  return isSoundscapeId(candidate) ? candidate : null;
}

export function parseCountryParam(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const normalized = raw.trim().toUpperCase();
  return COUNTRY_CODE_REGEX.test(normalized) ? normalized : null;
}

export function parseInstallFlag(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}
