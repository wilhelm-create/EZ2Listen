import type { Metadata } from 'next';

export const SITE_BASE_URL = 'https://ez2listen.com';

export const ALL_TARGET_LOCALES = [
  'en',
  'ro',
  'es',
  'de',
  'fr',
  'it',
  'pt',
  'pl',
  'el',
  'cs',
  'hr',
  'nl',
  'hu',
  'bg',
  'ru',
  'tr',
  'uk',
  'sv',
  'da',
  'fi',
  'sk',
  'sr',
  'ja',
  'zh',
  'ko',
  'vi',
  'id',
  'hi',
  'bn',
  'ar',
  'he',
  'fa',
] as const;

export type TargetLocale = (typeof ALL_TARGET_LOCALES)[number];

export const LOCALES = ['en', 'ro', 'es', 'de', 'fr', 'it', 'pt', 'pl', 'el', 'cs', 'hr', 'nl', 'hu', 'bg', 'ru', 'tr', 'uk', 'sv', 'da', 'fi', 'sk', 'sr', 'ja', 'zh', 'ko', 'vi', 'id', 'hi', 'bn', 'ar', 'he', 'fa'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const NON_DEFAULT_LOCALES: readonly Locale[] = LOCALES.filter(
  (loc) => loc !== DEFAULT_LOCALE,
);

export const LOCALE_COOKIE = 'ez2listen_locale';

export interface LocaleMeta {
  code: TargetLocale;
  nativeName: string;
  shortLabel: string;
  intlTag: string;
  ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    nativeName: 'English',
    shortLabel: 'EN',
    intlTag: 'en-US',
    ogLocale: 'en_US',
  },
  ro: {
    code: 'ro',
    nativeName: 'Română',
    shortLabel: 'RO',
    intlTag: 'ro-RO',
    ogLocale: 'ro_RO',
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    shortLabel: 'ES',
    intlTag: 'es-ES',
    ogLocale: 'es_ES',
  },
  de: {
    code: 'de',
    nativeName: 'Deutsch',
    shortLabel: 'DE',
    intlTag: 'de-DE',
    ogLocale: 'de_DE',
  },
  fr: {
    code: 'fr',
    nativeName: 'Français',
    shortLabel: 'FR',
    intlTag: 'fr-FR',
    ogLocale: 'fr_FR',
  },
  it: {
    code: 'it',
    nativeName: 'Italiano',
    shortLabel: 'IT',
    intlTag: 'it-IT',
    ogLocale: 'it_IT',
  },
  pt: {
    code: 'pt',
    nativeName: 'Português',
    shortLabel: 'PT',
    intlTag: 'pt-PT',
    ogLocale: 'pt_PT',
  },
  pl: {
    code: 'pl',
    nativeName: 'Polski',
    shortLabel: 'PL',
    intlTag: 'pl-PL',
    ogLocale: 'pl_PL',
  },
  el: {
    code: 'el',
    nativeName: 'Ελληνικά',
    shortLabel: 'EL',
    intlTag: 'el-GR',
    ogLocale: 'el_GR',
  },
  cs: {
    code: 'cs',
    nativeName: 'Čeština',
    shortLabel: 'CS',
    intlTag: 'cs-CZ',
    ogLocale: 'cs_CZ',
  },
  hr: {
    code: 'hr',
    nativeName: 'Hrvatski',
    shortLabel: 'HR',
    intlTag: 'hr-HR',
    ogLocale: 'hr_HR',
  },
  nl: {
    code: 'nl',
    nativeName: 'Nederlands',
    shortLabel: 'NL',
    intlTag: 'nl-NL',
    ogLocale: 'nl_NL',
  },
  hu: {
    code: 'hu',
    nativeName: 'Magyar',
    shortLabel: 'HU',
    intlTag: 'hu-HU',
    ogLocale: 'hu_HU',
  },
  bg: {
    code: 'bg',
    nativeName: 'Български',
    shortLabel: 'BG',
    intlTag: 'bg-BG',
    ogLocale: 'bg_BG',
  },
  ru: {
    code: 'ru',
    nativeName: 'Русский',
    shortLabel: 'RU',
    intlTag: 'ru-RU',
    ogLocale: 'ru_RU',
  },
  tr: {
    code: 'tr',
    nativeName: 'Türkçe',
    shortLabel: 'TR',
    intlTag: 'tr-TR',
    ogLocale: 'tr_TR',
  },
  uk: {
    code: 'uk',
    nativeName: 'Українська',
    shortLabel: 'UK',
    intlTag: 'uk-UA',
    ogLocale: 'uk_UA',
  },
  sv: {
    code: 'sv',
    nativeName: 'Svenska',
    shortLabel: 'SV',
    intlTag: 'sv-SE',
    ogLocale: 'sv_SE',
  },
  da: {
    code: 'da',
    nativeName: 'Dansk',
    shortLabel: 'DA',
    intlTag: 'da-DK',
    ogLocale: 'da_DK',
  },
  fi: {
    code: 'fi',
    nativeName: 'Suomi',
    shortLabel: 'FI',
    intlTag: 'fi-FI',
    ogLocale: 'fi_FI',
  },
  sk: {
    code: 'sk',
    nativeName: 'Slovenčina',
    shortLabel: 'SK',
    intlTag: 'sk-SK',
    ogLocale: 'sk_SK',
  },
  sr: {
    code: 'sr',
    nativeName: 'Српски',
    shortLabel: 'SR',
    intlTag: 'sr-Cyrl-RS',
    ogLocale: 'sr_RS',
  },
  ja: {
    code: 'ja',
    nativeName: '日本語',
    shortLabel: 'JA',
    intlTag: 'ja-JP',
    ogLocale: 'ja_JP',
  },
  zh: {
    code: 'zh',
    nativeName: '中文',
    shortLabel: 'ZH',
    intlTag: 'zh-CN',
    ogLocale: 'zh_CN',
  },
  ko: {
    code: 'ko',
    nativeName: '한국어',
    shortLabel: 'KO',
    intlTag: 'ko-KR',
    ogLocale: 'ko_KR',
  },
  vi: {
    code: 'vi',
    nativeName: 'Tiếng Việt',
    shortLabel: 'VI',
    intlTag: 'vi-VN',
    ogLocale: 'vi_VN',
  },
  id: {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    shortLabel: 'ID',
    intlTag: 'id-ID',
    ogLocale: 'id_ID',
  },
  hi: {
    code: 'hi',
    nativeName: 'हिन्दी',
    shortLabel: 'HI',
    intlTag: 'hi-IN',
    ogLocale: 'hi_IN',
  },
  bn: {
    code: 'bn',
    nativeName: 'বাংলা',
    shortLabel: 'BN',
    intlTag: 'bn-BD',
    ogLocale: 'bn_BD',
  },
  ar: {
    code: 'ar',
    nativeName: 'العربية',
    shortLabel: 'AR',
    intlTag: 'ar-u-nu-latn',
    ogLocale: 'ar_AR',
  },
  he: {
    code: 'he',
    nativeName: 'עברית',
    shortLabel: 'HE',
    intlTag: 'he-IL',
    ogLocale: 'he_IL',
  },
  fa: {
    code: 'fa',
    nativeName: 'فارسی',
    shortLabel: 'FA',
    intlTag: 'fa-IR',
    ogLocale: 'fa_IR',
  },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export type SitePagePath = '' | '/download' | '/privacy';

export function publicPath(locale: Locale, pagePath: SitePagePath = ''): string {
  if (locale === DEFAULT_LOCALE) {
    return pagePath || '/';
  }
  return `/${locale}${pagePath}`;
}

export function absoluteSiteUrl(locale: Locale, pagePath: SitePagePath = ''): string {
  const path = publicPath(locale, pagePath);
  return path === '/' ? SITE_BASE_URL : `${SITE_BASE_URL}${path}`;
}

const RTL_LOCALES: ReadonlySet<string> = new Set(['ar', 'he', 'fa']);

export function getLocaleDirection(locale: string): 'ltr' | 'rtl' {
  return RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';
}

const EZ2STAY_MARKETING_LOCALES: ReadonlySet<string> = new Set([
  'ro',
  'es',
  'de',
  'fr',
  'it',
  'pt',
  'pl',
  'el',
  'cs',
  'hr',
]);

export function ez2stayUrl(locale: Locale): string {
  return EZ2STAY_MARKETING_LOCALES.has(locale)
    ? `https://ez2stay.com/${locale}`
    : 'https://ez2stay.com';
}

export function buildLanguageAlternatesMap(
  pagePath: SitePagePath = '',
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteSiteUrl(loc, pagePath);
  }
  languages['x-default'] = absoluteSiteUrl(DEFAULT_LOCALE, pagePath);
  return languages;
}

export function buildPageAlternates(
  locale: Locale,
  pagePath: SitePagePath = '',
): Metadata['alternates'] {
  return {
    canonical: absoluteSiteUrl(locale, pagePath),
    languages: buildLanguageAlternatesMap(pagePath),
  };
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
  );
}

export function getLocalizedCountryName(
  countryCode: string,
  locale: Locale,
  fallbackName: string,
): string {
  const normalized = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) {
    return fallbackName;
  }
  if (locale === 'en' && fallbackName) {
    return fallbackName;
  }
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const displayNames = new Intl.DisplayNames([LOCALE_META[locale].intlTag], {
        type: 'region',
      });
      const resolved = displayNames.of(normalized);
      if (
        resolved &&
        resolved !== normalized &&
        resolved.toLowerCase() !== 'unknown region'
      ) {
        return resolved;
      }
    }
  } catch {
    // Fall back to provided name below.
  }
  return fallbackName;
}
