export type WelcomePreset = 'sleep' | 'chill' | 'jazz' | 'classical';

const VALID_WELCOME_PRESETS: ReadonlySet<WelcomePreset> = new Set<WelcomePreset>([
  'sleep',
  'chill',
  'jazz',
  'classical',
]);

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
