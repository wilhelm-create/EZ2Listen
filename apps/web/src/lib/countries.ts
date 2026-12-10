export type CountryRegion =
  | 'Europe'
  | 'Americas'
  | 'Asia & Pacific'
  | 'Middle East & Africa';

export interface CountryOption {
  code: string;
  name: string;
  region: CountryRegion;
}

export const COUNTRY_REGIONS: readonly CountryRegion[] = [
  'Europe',
  'Americas',
  'Asia & Pacific',
  'Middle East & Africa',
] as const;

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  // Europe
  { code: 'RO', name: 'Romania', region: 'Europe' },
  { code: 'MD', name: 'Moldova', region: 'Europe' },
  { code: 'DE', name: 'Germany', region: 'Europe' },
  { code: 'FR', name: 'France', region: 'Europe' },
  { code: 'GB', name: 'United Kingdom', region: 'Europe' },
  { code: 'IT', name: 'Italy', region: 'Europe' },
  { code: 'ES', name: 'Spain', region: 'Europe' },
  { code: 'NL', name: 'Netherlands', region: 'Europe' },
  { code: 'BE', name: 'Belgium', region: 'Europe' },
  { code: 'CH', name: 'Switzerland', region: 'Europe' },
  { code: 'AT', name: 'Austria', region: 'Europe' },
  { code: 'PL', name: 'Poland', region: 'Europe' },
  { code: 'CZ', name: 'Czechia', region: 'Europe' },
  { code: 'HU', name: 'Hungary', region: 'Europe' },
  { code: 'BG', name: 'Bulgaria', region: 'Europe' },
  { code: 'GR', name: 'Greece', region: 'Europe' },
  { code: 'PT', name: 'Portugal', region: 'Europe' },
  { code: 'SE', name: 'Sweden', region: 'Europe' },
  { code: 'NO', name: 'Norway', region: 'Europe' },
  { code: 'DK', name: 'Denmark', region: 'Europe' },
  { code: 'FI', name: 'Finland', region: 'Europe' },
  { code: 'IE', name: 'Ireland', region: 'Europe' },
  { code: 'UA', name: 'Ukraine', region: 'Europe' },
  { code: 'RS', name: 'Serbia', region: 'Europe' },
  { code: 'HR', name: 'Croatia', region: 'Europe' },
  { code: 'SK', name: 'Slovakia', region: 'Europe' },
  { code: 'SI', name: 'Slovenia', region: 'Europe' },
  { code: 'LT', name: 'Lithuania', region: 'Europe' },
  { code: 'LV', name: 'Latvia', region: 'Europe' },
  { code: 'EE', name: 'Estonia', region: 'Europe' },
  { code: 'IS', name: 'Iceland', region: 'Europe' },
  { code: 'LU', name: 'Luxembourg', region: 'Europe' },
  { code: 'CY', name: 'Cyprus', region: 'Europe' },
  { code: 'MT', name: 'Malta', region: 'Europe' },
  { code: 'AL', name: 'Albania', region: 'Europe' },
  { code: 'BA', name: 'Bosnia and Herzegovina', region: 'Europe' },
  { code: 'MK', name: 'North Macedonia', region: 'Europe' },
  { code: 'ME', name: 'Montenegro', region: 'Europe' },
  { code: 'GE', name: 'Georgia', region: 'Europe' },
  { code: 'AM', name: 'Armenia', region: 'Europe' },

  // Americas
  { code: 'US', name: 'United States', region: 'Americas' },
  { code: 'CA', name: 'Canada', region: 'Americas' },
  { code: 'MX', name: 'Mexico', region: 'Americas' },
  { code: 'BR', name: 'Brazil', region: 'Americas' },
  { code: 'AR', name: 'Argentina', region: 'Americas' },
  { code: 'CL', name: 'Chile', region: 'Americas' },
  { code: 'CO', name: 'Colombia', region: 'Americas' },
  { code: 'PE', name: 'Peru', region: 'Americas' },
  { code: 'UY', name: 'Uruguay', region: 'Americas' },
  { code: 'EC', name: 'Ecuador', region: 'Americas' },
  { code: 'VE', name: 'Venezuela', region: 'Americas' },
  { code: 'CR', name: 'Costa Rica', region: 'Americas' },
  { code: 'PA', name: 'Panama', region: 'Americas' },
  { code: 'DO', name: 'Dominican Republic', region: 'Americas' },
  { code: 'PR', name: 'Puerto Rico', region: 'Americas' },
  { code: 'JM', name: 'Jamaica', region: 'Americas' },
  { code: 'CU', name: 'Cuba', region: 'Americas' },
  { code: 'BO', name: 'Bolivia', region: 'Americas' },
  { code: 'PY', name: 'Paraguay', region: 'Americas' },
  { code: 'GT', name: 'Guatemala', region: 'Americas' },

  // Asia & Pacific
  { code: 'JP', name: 'Japan', region: 'Asia & Pacific' },
  { code: 'KR', name: 'South Korea', region: 'Asia & Pacific' },
  { code: 'AU', name: 'Australia', region: 'Asia & Pacific' },
  { code: 'NZ', name: 'New Zealand', region: 'Asia & Pacific' },
  { code: 'IN', name: 'India', region: 'Asia & Pacific' },
  { code: 'SG', name: 'Singapore', region: 'Asia & Pacific' },
  { code: 'TH', name: 'Thailand', region: 'Asia & Pacific' },
  { code: 'ID', name: 'Indonesia', region: 'Asia & Pacific' },
  { code: 'PH', name: 'Philippines', region: 'Asia & Pacific' },
  { code: 'VN', name: 'Vietnam', region: 'Asia & Pacific' },
  { code: 'MY', name: 'Malaysia', region: 'Asia & Pacific' },
  { code: 'TW', name: 'Taiwan', region: 'Asia & Pacific' },
  { code: 'HK', name: 'Hong Kong', region: 'Asia & Pacific' },
  { code: 'PK', name: 'Pakistan', region: 'Asia & Pacific' },
  { code: 'LK', name: 'Sri Lanka', region: 'Asia & Pacific' },
  { code: 'NP', name: 'Nepal', region: 'Asia & Pacific' },
  { code: 'BD', name: 'Bangladesh', region: 'Asia & Pacific' },
  { code: 'CN', name: 'China', region: 'Asia & Pacific' },

  // Middle East & Africa
  { code: 'TR', name: 'Turkey', region: 'Middle East & Africa' },
  { code: 'IL', name: 'Israel', region: 'Middle East & Africa' },
  { code: 'AE', name: 'United Arab Emirates', region: 'Middle East & Africa' },
  { code: 'SA', name: 'Saudi Arabia', region: 'Middle East & Africa' },
  { code: 'QA', name: 'Qatar', region: 'Middle East & Africa' },
  { code: 'KW', name: 'Kuwait', region: 'Middle East & Africa' },
  { code: 'OM', name: 'Oman', region: 'Middle East & Africa' },
  { code: 'JO', name: 'Jordan', region: 'Middle East & Africa' },
  { code: 'LB', name: 'Lebanon', region: 'Middle East & Africa' },
  { code: 'EG', name: 'Egypt', region: 'Middle East & Africa' },
  { code: 'MA', name: 'Morocco', region: 'Middle East & Africa' },
  { code: 'TN', name: 'Tunisia', region: 'Middle East & Africa' },
  { code: 'DZ', name: 'Algeria', region: 'Middle East & Africa' },
  { code: 'ZA', name: 'South Africa', region: 'Middle East & Africa' },
  { code: 'NG', name: 'Nigeria', region: 'Middle East & Africa' },
  { code: 'KE', name: 'Kenya', region: 'Middle East & Africa' },
  { code: 'GH', name: 'Ghana', region: 'Middle East & Africa' },
  { code: 'ET', name: 'Ethiopia', region: 'Middle East & Africa' },
  { code: 'SN', name: 'Senegal', region: 'Middle East & Africa' },
  { code: 'TZ', name: 'Tanzania', region: 'Middle East & Africa' },
] as const;

const COUNTRY_NAME_BY_CODE = new Map<string, string>(
  COUNTRY_OPTIONS.map((country) => [country.code, country.name]),
);

const INVALID_COUNTRY_CODES = new Set<string>([
  'XX',
  'T1',
  'ZZ',
  '00',
  'A1',
  'A2',
  'O1',
]);

const GEO_HEADER_NAMES: readonly string[] = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'x-country-code',
  'x-geo-country',
  'cloudfront-viewer-country',
  'fastly-client-country',
];

const UNAMBIGUOUS_LANGUAGE_TO_COUNTRY: Readonly<Record<string, string>> = {
  ro: 'RO',
  hu: 'HU',
  bg: 'BG',
  pl: 'PL',
  cs: 'CZ',
  sk: 'SK',
  el: 'GR',
  ja: 'JP',
  ko: 'KR',
  tr: 'TR',
  uk: 'UA',
  sv: 'SE',
  no: 'NO',
  nb: 'NO',
  nn: 'NO',
  da: 'DK',
  fi: 'FI',
  it: 'IT',
  nl: 'NL',
  hr: 'HR',
  sr: 'RS',
  sl: 'SI',
  he: 'IL',
  iw: 'IL',
  th: 'TH',
  vi: 'VN',
  id: 'ID',
};

const TIMEZONE_TO_COUNTRY: Readonly<Record<string, string>> = {
  // Europe
  'Europe/Bucharest': 'RO',
  'Europe/Chisinau': 'MD',
  'Europe/Berlin': 'DE',
  'Europe/Busingen': 'DE',
  'Europe/Paris': 'FR',
  'Europe/London': 'GB',
  'Europe/Rome': 'IT',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Europe/Amsterdam': 'NL',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Sofia': 'BG',
  'Europe/Athens': 'GR',
  'Europe/Lisbon': 'PT',
  'Atlantic/Madeira': 'PT',
  'Atlantic/Azores': 'PT',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Dublin': 'IE',
  'Europe/Brussels': 'BE',
  'Europe/Kyiv': 'UA',
  'Europe/Kiev': 'UA',
  'Europe/Belgrade': 'RS',
  'Europe/Zagreb': 'HR',
  'Europe/Bratislava': 'SK',
  'Europe/Ljubljana': 'SI',
  'Europe/Vilnius': 'LT',
  'Europe/Riga': 'LV',
  'Europe/Tallinn': 'EE',
  'Atlantic/Reykjavik': 'IS',
  'Europe/Luxembourg': 'LU',
  'Asia/Nicosia': 'CY',
  'Europe/Malta': 'MT',
  'Europe/Tirane': 'AL',
  'Europe/Sarajevo': 'BA',
  'Europe/Skopje': 'MK',
  'Europe/Podgorica': 'ME',
  'Europe/Istanbul': 'TR',
  'Asia/Istanbul': 'TR',

  // Americas
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Detroit': 'US',
  'America/Anchorage': 'US',
  'America/Indiana/Indianapolis': 'US',
  'America/Boise': 'US',
  'America/Juneau': 'US',
  'America/Nome': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/St_Johns': 'CA',
  'America/Regina': 'CA',
  'America/Mexico_City': 'MX',
  'America/Cancun': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Fortaleza': 'BR',
  'America/Recife': 'BR',
  'America/Manaus': 'BR',
  'America/Belem': 'BR',
  'America/Buenos_Aires': 'AR',
  'America/Santiago': 'CL',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',

  // Asia & Pacific
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Pacific/Auckland': 'NZ',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Singapore': 'SG',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN',
  'Asia/Taipei': 'TW',
  'Asia/Hong_Kong': 'HK',

  // Middle East & Africa
  'Asia/Dubai': 'AE',
  'Asia/Jerusalem': 'IL',
  'Asia/Tel_Aviv': 'IL',
  'Africa/Johannesburg': 'ZA',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
};

export function normalizeCountryCode(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (INVALID_COUNTRY_CODES.has(code)) return null;
  return code;
}

export function getCountryName(code: string | null | undefined): string {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return 'Local Radio';

  const known = COUNTRY_NAME_BY_CODE.get(normalized);
  if (known) return known;

  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
      const resolved = displayNames.of(normalized);
      if (resolved && resolved !== normalized && resolved.toLowerCase() !== 'unknown region') {
        return resolved;
      }
    }
  } catch {
    // Fallback to normalized country code below.
  }

  return normalized;
}

export function countryCodeToFlag(code: string | null | undefined): string {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return '🌍';
  return String.fromCodePoint(
    0x1f1e6 + normalized.charCodeAt(0) - 65,
    0x1f1e6 + normalized.charCodeAt(1) - 65,
  );
}

function extractCountryFromLocaleTag(rawTag: string): string | null {
  const trimmed = rawTag.trim();
  if (!trimmed || trimmed === '*') return null;

  const parts = trimmed.split(/[-_]/).filter(Boolean);
  if (parts.length === 0) return null;

  // First check explicit region subtag (e.g. ro-RO -> RO, de-AT -> AT, zh-Hant-TW -> TW)
  for (let i = 1; i < parts.length; i += 1) {
    const part = parts[i] ?? '';
    if (part.length === 2) {
      const regionCode = normalizeCountryCode(part);
      if (regionCode) return regionCode;
    }
  }

  // Fallback to unambiguous single-language tag (e.g. ro -> RO, ja -> JP)
  const primaryLang = (parts[0] ?? '').toLowerCase();
  return UNAMBIGUOUS_LANGUAGE_TO_COUNTRY[primaryLang] ?? null;
}

function parseAcceptLanguageHeader(headerValue: string): string | null {
  const entries = headerValue
    .split(',')
    .map((segment, index) => {
      const [rawTag, ...params] = segment.split(';');
      let q = 1;
      for (const param of params) {
        const match = /^\s*q\s*=\s*([0-9]+(?:\.[0-9]+)?)\s*$/i.exec(param);
        if (match?.[1]) {
          const parsed = Number.parseFloat(match[1]);
          if (Number.isFinite(parsed)) {
            q = parsed;
          }
        }
      }
      return {
        tag: (rawTag ?? '').trim(),
        q,
        index,
      };
    })
    .filter((item) => item.tag.length > 0 && item.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const entry of entries) {
    const matched = extractCountryFromLocaleTag(entry.tag);
    if (matched) return matched;
  }

  return null;
}

export function detectCountryFromHeaders(headers: Headers): {
  countryCode: string | null;
  source: 'geo-header' | 'accept-language' | 'none';
} {
  for (const headerName of GEO_HEADER_NAMES) {
    const candidate = normalizeCountryCode(headers.get(headerName));
    if (candidate) {
      return {
        countryCode: candidate,
        source: 'geo-header',
      };
    }
  }

  const acceptLanguage = headers.get('accept-language');
  if (acceptLanguage) {
    const fromLanguage = parseAcceptLanguageHeader(acceptLanguage);
    if (fromLanguage) {
      return {
        countryCode: fromLanguage,
        source: 'accept-language',
      };
    }
  }

  return {
    countryCode: null,
    source: 'none',
  };
}

function mapTimezoneToCountry(timeZone: string): string | null {
  const direct = TIMEZONE_TO_COUNTRY[timeZone];
  if (direct) return direct;
  if (timeZone.startsWith('America/Argentina/')) return 'AR';
  if (timeZone.startsWith('Australia/')) return 'AU';
  return null;
}

export function detectCountryFromBrowserSignals(): string | null {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (typeof timeZone === 'string' && timeZone.length > 0) {
        const tzCountry = mapTimezoneToCountry(timeZone);
        if (tzCountry) return tzCountry;
      }
    }
  } catch {
    // Ignore Intl errors in restricted environments.
  }

  try {
    if (typeof navigator !== 'undefined') {
      const candidates: string[] = [];
      if (Array.isArray(navigator.languages)) {
        candidates.push(...navigator.languages);
      }
      if (typeof navigator.language === 'string' && navigator.language.length > 0) {
        candidates.push(navigator.language);
      }
      for (const lang of candidates) {
        const mapped = extractCountryFromLocaleTag(lang);
        if (mapped) return mapped;
      }
    }
  } catch {
    // Ignore navigator errors.
  }

  return null;
}

const COUNTRY_CAPITAL_COORDINATES: Readonly<Record<string, { lat: number; lon: number }>> = {
  // Europe
  RO: { lat: 44.4, lon: 26.1 },
  MD: { lat: 47.0, lon: 28.9 },
  DE: { lat: 52.5, lon: 13.4 },
  FR: { lat: 48.9, lon: 2.4 },
  GB: { lat: 51.5, lon: -0.1 },
  IT: { lat: 41.9, lon: 12.5 },
  ES: { lat: 40.4, lon: -3.7 },
  NL: { lat: 52.4, lon: 4.9 },
  BE: { lat: 50.8, lon: 4.4 },
  CH: { lat: 46.9, lon: 7.4 },
  AT: { lat: 48.2, lon: 16.4 },
  PL: { lat: 52.2, lon: 21.0 },
  CZ: { lat: 50.1, lon: 14.4 },
  HU: { lat: 47.5, lon: 19.0 },
  BG: { lat: 42.7, lon: 23.3 },
  GR: { lat: 38.0, lon: 23.7 },
  PT: { lat: 38.7, lon: -9.1 },
  SE: { lat: 59.3, lon: 18.1 },
  NO: { lat: 59.9, lon: 10.8 },
  DK: { lat: 55.7, lon: 12.6 },
  FI: { lat: 60.2, lon: 24.9 },
  IE: { lat: 53.3, lon: -6.3 },
  UA: { lat: 50.5, lon: 30.5 },
  RS: { lat: 44.8, lon: 20.5 },
  HR: { lat: 45.8, lon: 16.0 },
  SK: { lat: 48.1, lon: 17.1 },
  SI: { lat: 46.1, lon: 14.5 },
  LT: { lat: 54.7, lon: 25.3 },
  LV: { lat: 56.9, lon: 24.1 },
  EE: { lat: 59.4, lon: 24.8 },
  IS: { lat: 64.1, lon: -21.9 },
  LU: { lat: 49.6, lon: 6.1 },
  CY: { lat: 35.2, lon: 33.4 },
  MT: { lat: 35.9, lon: 14.5 },
  AL: { lat: 41.3, lon: 19.8 },
  BA: { lat: 43.9, lon: 18.4 },
  MK: { lat: 42.0, lon: 21.4 },
  ME: { lat: 42.4, lon: 19.3 },
  GE: { lat: 41.7, lon: 44.8 },
  AM: { lat: 40.2, lon: 44.5 },

  // Americas
  US: { lat: 38.9, lon: -77.0 },
  CA: { lat: 45.4, lon: -75.7 },
  MX: { lat: 19.4, lon: -99.1 },
  BR: { lat: -15.8, lon: -47.9 },
  AR: { lat: -34.6, lon: -58.4 },
  CL: { lat: -33.4, lon: -70.7 },
  CO: { lat: 4.7, lon: -74.1 },
  PE: { lat: -12.0, lon: -77.0 },
  UY: { lat: -34.9, lon: -56.2 },
  EC: { lat: -0.2, lon: -78.5 },
  VE: { lat: 10.5, lon: -66.9 },
  CR: { lat: 9.9, lon: -84.1 },
  PA: { lat: 9.0, lon: -79.5 },
  DO: { lat: 18.5, lon: -69.9 },
  PR: { lat: 18.5, lon: -66.1 },
  JM: { lat: 18.0, lon: -76.8 },
  CU: { lat: 23.1, lon: -82.4 },
  BO: { lat: -16.5, lon: -68.1 },
  PY: { lat: -25.3, lon: -57.6 },
  GT: { lat: 14.6, lon: -90.5 },

  // Asia & Pacific
  JP: { lat: 35.7, lon: 139.7 },
  KR: { lat: 37.6, lon: 127.0 },
  AU: { lat: -35.3, lon: 149.1 },
  NZ: { lat: -41.3, lon: 174.8 },
  IN: { lat: 28.6, lon: 77.2 },
  SG: { lat: 1.3, lon: 103.8 },
  TH: { lat: 13.8, lon: 100.5 },
  ID: { lat: -6.2, lon: 106.8 },
  PH: { lat: 14.6, lon: 121.0 },
  VN: { lat: 21.0, lon: 105.8 },
  MY: { lat: 3.1, lon: 101.7 },
  TW: { lat: 25.0, lon: 121.6 },
  HK: { lat: 22.3, lon: 114.2 },
  PK: { lat: 33.7, lon: 73.0 },
  LK: { lat: 6.9, lon: 79.9 },
  NP: { lat: 27.7, lon: 85.3 },
  BD: { lat: 23.8, lon: 90.4 },
  CN: { lat: 39.9, lon: 116.4 },

  // Middle East & Africa
  TR: { lat: 39.9, lon: 32.9 },
  IL: { lat: 31.8, lon: 35.2 },
  AE: { lat: 24.5, lon: 54.4 },
  SA: { lat: 24.7, lon: 46.7 },
  QA: { lat: 25.3, lon: 51.5 },
  KW: { lat: 29.4, lon: 48.0 },
  OM: { lat: 23.6, lon: 58.4 },
  JO: { lat: 32.0, lon: 35.9 },
  LB: { lat: 33.9, lon: 35.5 },
  EG: { lat: 30.0, lon: 31.2 },
  MA: { lat: 34.0, lon: -6.8 },
  TN: { lat: 36.8, lon: 10.2 },
  DZ: { lat: 36.8, lon: 3.1 },
  ZA: { lat: -25.7, lon: 28.2 },
  NG: { lat: 9.1, lon: 7.5 },
  KE: { lat: -1.3, lon: 36.8 },
  GH: { lat: 5.6, lon: -0.2 },
  ET: { lat: 9.0, lon: 38.7 },
  SN: { lat: 14.7, lon: -17.4 },
  TZ: { lat: -6.2, lon: 35.7 },
};

const DEFAULT_FALLBACK_COORDINATES = { lat: 38.9, lon: -77.0 } as const;

export function getCountryCapitalCoordinates(
  code: string | null | undefined,
): { lat: number; lon: number } | null {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return null;
  const coords = COUNTRY_CAPITAL_COORDINATES[normalized];
  return coords ? { lat: coords.lat, lon: coords.lon } : null;
}

export function resolveFallbackWeatherCoordinates(
  preferredCountryCode?: string | null,
  detectedCountryCode?: string | null,
): { lat: number; lon: number } {
  const fromPreferred = getCountryCapitalCoordinates(preferredCountryCode);
  if (fromPreferred) return fromPreferred;

  const fromDetected = getCountryCapitalCoordinates(detectedCountryCode);
  if (fromDetected) return fromDetected;

  const fromBrowser = getCountryCapitalCoordinates(detectCountryFromBrowserSignals());
  if (fromBrowser) return fromBrowser;

  return { ...DEFAULT_FALLBACK_COORDINATES };
}

export type CountrySortMode = 'alphabetical' | 'tourism' | 'population';

export interface CountryMetrics {
  annualTouristsMillions: number;
  populationMillions: number;
}

export const COUNTRY_METRICS_BY_CODE: Readonly<Record<string, CountryMetrics>> = {
  // Europe
  RO: { annualTouristsMillions: 13.0, populationMillions: 19.0 },
  MD: { annualTouristsMillions: 0.4, populationMillions: 2.5 },
  DE: { annualTouristsMillions: 35.0, populationMillions: 84.0 },
  FR: { annualTouristsMillions: 100.0, populationMillions: 68.0 },
  GB: { annualTouristsMillions: 37.0, populationMillions: 68.0 },
  IT: { annualTouristsMillions: 57.0, populationMillions: 59.0 },
  ES: { annualTouristsMillions: 85.0, populationMillions: 48.0 },
  NL: { annualTouristsMillions: 20.0, populationMillions: 18.0 },
  BE: { annualTouristsMillions: 9.0, populationMillions: 11.7 },
  CH: { annualTouristsMillions: 12.0, populationMillions: 8.9 },
  AT: { annualTouristsMillions: 31.0, populationMillions: 9.1 },
  PL: { annualTouristsMillions: 19.0, populationMillions: 37.0 },
  CZ: { annualTouristsMillions: 14.0, populationMillions: 10.9 },
  HU: { annualTouristsMillions: 13.0, populationMillions: 9.6 },
  BG: { annualTouristsMillions: 12.0, populationMillions: 6.4 },
  GR: { annualTouristsMillions: 33.0, populationMillions: 10.4 },
  PT: { annualTouristsMillions: 22.0, populationMillions: 10.5 },
  SE: { annualTouristsMillions: 7.5, populationMillions: 10.5 },
  NO: { annualTouristsMillions: 5.7, populationMillions: 5.5 },
  DK: { annualTouristsMillions: 15.0, populationMillions: 5.9 },
  FI: { annualTouristsMillions: 3.3, populationMillions: 5.6 },
  IE: { annualTouristsMillions: 10.5, populationMillions: 5.3 },
  UA: { annualTouristsMillions: 4.0, populationMillions: 37.0 },
  RS: { annualTouristsMillions: 2.1, populationMillions: 6.6 },
  HR: { annualTouristsMillions: 17.0, populationMillions: 3.9 },
  SK: { annualTouristsMillions: 5.5, populationMillions: 5.4 },
  SI: { annualTouristsMillions: 5.0, populationMillions: 2.1 },
  LT: { annualTouristsMillions: 2.5, populationMillions: 2.9 },
  LV: { annualTouristsMillions: 2.0, populationMillions: 1.9 },
  EE: { annualTouristsMillions: 3.2, populationMillions: 1.4 },
  IS: { annualTouristsMillions: 2.2, populationMillions: 0.4 },
  LU: { annualTouristsMillions: 1.1, populationMillions: 0.67 },
  CY: { annualTouristsMillions: 3.8, populationMillions: 1.3 },
  MT: { annualTouristsMillions: 3.0, populationMillions: 0.54 },
  AL: { annualTouristsMillions: 10.1, populationMillions: 2.8 },
  BA: { annualTouristsMillions: 1.7, populationMillions: 3.2 },
  MK: { annualTouristsMillions: 0.7, populationMillions: 1.8 },
  ME: { annualTouristsMillions: 2.5, populationMillions: 0.62 },
  GE: { annualTouristsMillions: 6.2, populationMillions: 3.7 },
  AM: { annualTouristsMillions: 2.3, populationMillions: 2.8 },

  // Americas
  US: { annualTouristsMillions: 66.0, populationMillions: 340.0 },
  CA: { annualTouristsMillions: 18.0, populationMillions: 41.0 },
  MX: { annualTouristsMillions: 42.0, populationMillions: 129.0 },
  BR: { annualTouristsMillions: 6.0, populationMillions: 212.0 },
  AR: { annualTouristsMillions: 7.3, populationMillions: 46.0 },
  CL: { annualTouristsMillions: 3.7, populationMillions: 19.6 },
  CO: { annualTouristsMillions: 5.8, populationMillions: 52.0 },
  PE: { annualTouristsMillions: 2.5, populationMillions: 34.0 },
  UY: { annualTouristsMillions: 3.8, populationMillions: 3.4 },
  EC: { annualTouristsMillions: 1.4, populationMillions: 18.0 },
  VE: { annualTouristsMillions: 1.2, populationMillions: 28.0 },
  CR: { annualTouristsMillions: 2.5, populationMillions: 5.2 },
  PA: { annualTouristsMillions: 1.9, populationMillions: 4.5 },
  DO: { annualTouristsMillions: 10.3, populationMillions: 11.3 },
  PR: { annualTouristsMillions: 5.1, populationMillions: 3.2 },
  JM: { annualTouristsMillions: 2.9, populationMillions: 2.8 },
  CU: { annualTouristsMillions: 2.4, populationMillions: 11.0 },
  BO: { annualTouristsMillions: 1.0, populationMillions: 12.4 },
  PY: { annualTouristsMillions: 1.2, populationMillions: 6.9 },
  GT: { annualTouristsMillions: 2.6, populationMillions: 18.1 },

  // Asia & Pacific
  JP: { annualTouristsMillions: 25.0, populationMillions: 124.0 },
  KR: { annualTouristsMillions: 11.0, populationMillions: 52.0 },
  AU: { annualTouristsMillions: 7.2, populationMillions: 27.0 },
  NZ: { annualTouristsMillions: 3.0, populationMillions: 5.2 },
  IN: { annualTouristsMillions: 9.2, populationMillions: 1442.0 },
  SG: { annualTouristsMillions: 13.6, populationMillions: 5.9 },
  TH: { annualTouristsMillions: 28.0, populationMillions: 72.0 },
  ID: { annualTouristsMillions: 11.7, populationMillions: 280.0 },
  PH: { annualTouristsMillions: 5.4, populationMillions: 118.0 },
  VN: { annualTouristsMillions: 12.6, populationMillions: 100.0 },
  MY: { annualTouristsMillions: 20.0, populationMillions: 34.0 },
  TW: { annualTouristsMillions: 6.5, populationMillions: 23.4 },
  HK: { annualTouristsMillions: 17.0, populationMillions: 7.5 },
  PK: { annualTouristsMillions: 1.5, populationMillions: 245.0 },
  LK: { annualTouristsMillions: 1.5, populationMillions: 22.0 },
  NP: { annualTouristsMillions: 1.0, populationMillions: 31.0 },
  BD: { annualTouristsMillions: 0.6, populationMillions: 173.0 },
  CN: { annualTouristsMillions: 35.0, populationMillions: 1410.0 },

  // Middle East & Africa
  TR: { annualTouristsMillions: 55.0, populationMillions: 85.0 },
  IL: { annualTouristsMillions: 3.0, populationMillions: 9.8 },
  AE: { annualTouristsMillions: 24.0, populationMillions: 9.6 },
  SA: { annualTouristsMillions: 17.0, populationMillions: 37.0 },
  QA: { annualTouristsMillions: 4.0, populationMillions: 2.7 },
  KW: { annualTouristsMillions: 0.3, populationMillions: 4.3 },
  OM: { annualTouristsMillions: 4.0, populationMillions: 4.6 },
  JO: { annualTouristsMillions: 5.3, populationMillions: 11.3 },
  LB: { annualTouristsMillions: 1.7, populationMillions: 5.4 },
  EG: { annualTouristsMillions: 15.0, populationMillions: 114.0 },
  MA: { annualTouristsMillions: 14.0, populationMillions: 38.0 },
  TN: { annualTouristsMillions: 9.4, populationMillions: 12.5 },
  DZ: { annualTouristsMillions: 2.5, populationMillions: 46.0 },
  ZA: { annualTouristsMillions: 8.5, populationMillions: 61.0 },
  NG: { annualTouristsMillions: 0.5, populationMillions: 229.0 },
  KE: { annualTouristsMillions: 2.1, populationMillions: 56.0 },
  GH: { annualTouristsMillions: 1.1, populationMillions: 34.0 },
  ET: { annualTouristsMillions: 0.9, populationMillions: 129.0 },
  SN: { annualTouristsMillions: 1.7, populationMillions: 18.0 },
  TZ: { annualTouristsMillions: 1.8, populationMillions: 68.0 },
};

const DEFAULT_COUNTRY_METRICS: CountryMetrics = {
  annualTouristsMillions: 1.0,
  populationMillions: 5.0,
};

export function getCountryMetrics(code: string | null | undefined): CountryMetrics {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return DEFAULT_COUNTRY_METRICS;
  return COUNTRY_METRICS_BY_CODE[normalized] ?? DEFAULT_COUNTRY_METRICS;
}

export function formatCompactMillions(millions: number): string {
  if (!Number.isFinite(millions) || millions <= 0) return '0';
  if (millions >= 1000) {
    return `${(millions / 1000).toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (millions >= 10) {
    return `${Math.round(millions)}M`;
  }
  if (millions >= 1) {
    return `${Number(millions.toFixed(1))}M`;
  }
  return `${Math.round(millions * 1000)}K`;
}

export function sortCountryOptions<T extends { code: string; name: string }>(
  countries: readonly T[],
  mode: CountrySortMode,
): T[] {
  const copy = [...countries];
  if (mode === 'alphabetical') {
    return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy.sort((a, b) => {
    const metricsA = getCountryMetrics(a.code);
    const metricsB = getCountryMetrics(b.code);
    const valueA =
      mode === 'tourism' ? metricsA.annualTouristsMillions : metricsA.populationMillions;
    const valueB =
      mode === 'tourism' ? metricsB.annualTouristsMillions : metricsB.populationMillions;
    if (valueB !== valueA) return valueB - valueA;
    return a.name.localeCompare(b.name);
  });
}
