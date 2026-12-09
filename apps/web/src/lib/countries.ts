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
