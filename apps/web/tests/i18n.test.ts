import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  type EmbedPreset,
} from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    setMuted: vi.fn(),
    setVolume: vi.fn(),
    setEqBands: vi.fn(),
    setEqBandGain: vi.fn(),
    cancelSleepFadeOut: vi.fn(),
    startSleepFadeOut: vi.fn(),
    subscribe: vi.fn(() => () => {}),
    setMediaSessionNavigationHandlers: vi.fn(),
    updateMediaSessionMetadata: vi.fn(),
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import sitemap from '../src/app/sitemap';
import { DownloadPageView } from '../src/components/DownloadPageView';
import { EmbedPlayerWidget } from '../src/components/EmbedPlayerWidget';
import { LanguageSwitcher } from '../src/components/LanguageSwitcher';
import { PrivacyPageView } from '../src/components/PrivacyPageView';
import { I18nProvider } from '../src/lib/i18n/context';
import { getStationDisplayName } from '../src/lib/i18n/display';
import {
  LOCALES,
  LOCALE_META,
  NON_DEFAULT_LOCALES,
  SITE_BASE_URL,
  ez2stayUrl,
  publicPath,
  type SitePagePath,
} from '../src/lib/i18n/locales';
import { DICTIONARIES, getDictionary } from '../src/lib/i18n/messages';
import { EN_DICTIONARY } from '../src/lib/i18n/messages/en';

const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i;
const FORBIDDEN_PRICE_POINTS_REGEX = /(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i;
const FORBIDDEN_YOURADIO_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;
const ROMANIAN_CEDILLA_REGEX = /[\u015f\u0163\u015e\u0162]/;

const EMBED_PRESETS: readonly EmbedPreset[] = ['sleep', 'chill', 'jazz', 'classical', 'lobby-safe'];
const SITE_PAGE_PATHS: readonly SitePagePath[] = ['', '/download', '/privacy'];

function collectLeafEntries(
  value: unknown,
  prefix = '',
): Array<{ path: string; value: unknown }> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const entries: Array<{ path: string; value: unknown }> = [];
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      entries.push(...collectLeafEntries(child, nextPrefix));
    }
    return entries;
  }
  return [{ path: prefix, value }];
}

function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return [...matches].sort();
}

function computeTranslationDiffRatio(
  enSection: unknown,
  locSection: unknown,
): { total: number; different: number } {
  const enLeaves = collectLeafEntries(enSection);
  const locMap = new Map(collectLeafEntries(locSection).map((item) => [item.path, item.value]));
  let total = 0;
  let different = 0;
  for (const item of enLeaves) {
    if (typeof item.value !== 'string') continue;
    total += 1;
    if (locMap.get(item.path) !== item.value) {
      different += 1;
    }
  }
  return { total, different };
}

afterEach(() => {
  cleanup();
});

describe('i18n dictionary integrity across all LOCALES', () => {
  const enLeaves = collectLeafEntries(EN_DICTIONARY);
  const enLeafMap = new Map(enLeaves.map((entry) => [entry.path, entry.value]));

  it.each(LOCALES)('has complete non-empty leaves and bindingLanguageNote parity for "%s"', (loc) => {
    const dict = DICTIONARIES[loc];
    expect(dict).toBeDefined();

    const locLeaves = collectLeafEntries(dict);
    const locLeafMap = new Map(locLeaves.map((entry) => [entry.path, entry.value]));

    expect([...locLeafMap.keys()].sort()).toEqual([...enLeafMap.keys()].sort());

    for (const { path, value } of locLeaves) {
      if (path === 'privacyPage.bindingLanguageNote') {
        if (loc === 'en') {
          expect(value, `${loc}.${path}`).toBeNull();
        } else {
          expect(typeof value, `${loc}.${path}`).toBe('string');
          expect((value as string).trim().length, `${loc}.${path}`).toBeGreaterThan(0);
        }
        continue;
      }

      expect(typeof value, `${loc}.${path}`).toBe('string');
      expect((value as string).trim().length, `${loc}.${path}`).toBeGreaterThan(0);

      if (loc === 'ro') {
        expect(value as string, `${loc}.${path} must use ș/ț, not ş/ţ`).not.toMatch(
          ROMANIAN_CEDILLA_REGEX,
        );
      }
    }
  });

  it.each(LOCALES)('preserves exact {placeholder} parity with EN_DICTIONARY for "%s"', (loc) => {
    const locLeafMap = new Map(
      collectLeafEntries(DICTIONARIES[loc]).map((entry) => [entry.path, entry.value]),
    );

    for (const { path, value } of enLeaves) {
      if (typeof value !== 'string') continue;
      const locValue = locLeafMap.get(path);
      expect(typeof locValue, `${loc}.${path}`).toBe('string');
      expect(extractPlaceholders(locValue as string), `${loc}.${path}`).toEqual(
        extractPlaceholders(value),
      );
    }
  });

  it.each(NON_DEFAULT_LOCALES)(
    'translates core strings in meta, player, downloadPage, privacyPage, and footer for "%s"',
    (loc) => {
      const dict = DICTIONARIES[loc];

      // Core representative strings per section must differ from English
      expect(dict.meta.siteTitleDefault).not.toBe(EN_DICTIONARY.meta.siteTitleDefault);
      expect(dict.meta.downloadTitle).not.toBe(EN_DICTIONARY.meta.downloadTitle);
      expect(dict.meta.privacyTitle).not.toBe(EN_DICTIONARY.meta.privacyTitle);

      expect(dict.player.radioSubtitle).not.toBe(EN_DICTIONARY.player.radioSubtitle);
      expect(dict.player.stayWelcomePrefix).not.toBe(EN_DICTIONARY.player.stayWelcomePrefix);
      expect(dict.player.installApp).not.toBe(EN_DICTIONARY.player.installApp);

      expect(dict.downloadPage.heroTitle).not.toBe(EN_DICTIONARY.downloadPage.heroTitle);
      expect(dict.downloadPage.downloadWinCta).not.toBe(EN_DICTIONARY.downloadPage.downloadWinCta);
      expect(dict.downloadPage.ossCta).not.toBe(EN_DICTIONARY.downloadPage.ossCta);

      expect(dict.privacyPage.heading).not.toBe(EN_DICTIONARY.privacyPage.heading);
      expect(dict.privacyPage.storageHeading).not.toBe(EN_DICTIONARY.privacyPage.storageHeading);
      expect(dict.privacyPage.operatorHeading).not.toBe(EN_DICTIONARY.privacyPage.operatorHeading);

      expect(dict.footer.builtAndSponsoredBy).not.toBe(EN_DICTIONARY.footer.builtAndSponsoredBy);
      expect(dict.footer.ez2stayTagline).not.toBe(EN_DICTIONARY.footer.ez2stayTagline);
      expect(dict.footer.navPrivacy).not.toBe(EN_DICTIONARY.footer.navPrivacy);

      // Overall section translation ratios (allows intentional loanwords/proper names like "Radio")
      for (const sectionName of [
        'meta',
        'player',
        'downloadPage',
        'privacyPage',
        'footer',
      ] as const) {
        const stats = computeTranslationDiffRatio(
          EN_DICTIONARY[sectionName],
          dict[sectionName],
        );
        expect(stats.total).toBeGreaterThan(0);
        expect(stats.different / stats.total, `${loc}.${sectionName}`).toBeGreaterThanOrEqual(0.75);
      }
    },
  );

  it.each(LOCALES)(
    'complies with forbidden-string rules across dictionary leaves for "%s"',
    (loc) => {
      const dict = DICTIONARIES[loc];
      const leaves = collectLeafEntries(dict);
      for (const { path, value } of leaves) {
        if (typeof value !== 'string') continue;
        expect(value, `${loc}.${path}`).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
        expect(value, `${loc}.${path}`).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
        expect(value, `${loc}.${path}`).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
      }
    },
  );
});

describe('Localized page & widget rendering across all LOCALES', () => {
  it.each(LOCALES)(
    'DownloadPageView renders localized content, GitHub release links, and technical invariants for "%s"',
    (loc) => {
      const dict = getDictionary(loc);
      const { container } = render(
        React.createElement(
          I18nProvider,
          { locale: loc },
          React.createElement(DownloadPageView, { locale: loc }),
        ),
      );
      const text = container.textContent ?? '';
      const html = container.innerHTML;

      expect(text).toContain(dict.downloadPage.heroTitle);
      expect(text).toContain(dict.downloadPage.packagesHeading);
      expect(text).toContain(dict.downloadPage.ossTitle);
      expect(text).toContain(dict.common.backToRadio);
      expect(text).toContain(dict.common.navPrivacy);

      expect(text).toContain('EZ2Listen.exe');
      expect(text).toContain('127.0.0.1');
      expect(text).toContain('Ctrl+Alt+L');
      expect(text).toContain('now-playing.txt');
      expect(text).toContain('EZ2Stay');
      expect(html).toContain(ez2stayUrl(loc));

      expect(html).toContain(
        'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.2.0-x64.exe',
      );
      expect(html).toContain(
        'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.2.0-x64.exe',
      );
      expect(html).toContain(
        'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/SHA256SUMS.txt',
      );
      expect(html).toContain('https://github.com/wilhelm-create/EZ2Listen');

      expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
    },
  );

  it.each(LOCALES)(
    'PrivacyPageView renders operator legal details and bindingLanguageNote rules for "%s"',
    (loc) => {
      const dict = getDictionary(loc);
      const { container } = render(
        React.createElement(
          I18nProvider,
          { locale: loc },
          React.createElement(PrivacyPageView, { locale: loc }),
        ),
      );
      const text = container.textContent ?? '';

      expect(text).toContain(dict.privacyPage.heading);
      expect(text).toContain('ECHIPA DE TOCILARI S.R.L.');
      expect(text).toContain('47591744');
      expect(text).toContain('J40/2298/2023');
      expect(text).toContain('contact@ez2listen.com');
      expect(text).toContain('ez2stay.com');
      expect(text).toContain('drive.appdata');
      expect(text).toContain('ez2listen-profile-v1.json');

      const noteEl = screen.queryByRole('note');
      if (loc === 'en') {
        expect(noteEl).toBeNull();
      } else {
        expect(noteEl).not.toBeNull();
        expect(noteEl?.textContent).toContain(dict.privacyPage.bindingLanguageNote as string);
      }

      expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
    },
  );

  it.each(LOCALES)(
    'EmbedPlayerWidget renders localized presets, welcome banner, and station names for "%s"',
    (loc) => {
      const dict = getDictionary(loc);
      const soundscapes = getSoundscapeStations();
      const mixedStations = [
        ...soundscapes,
        ...getRadioParadiseStations(),
        ...getCuratedZeroAdStations(),
      ];

      for (const preset of EMBED_PRESETS) {
        cleanup();
        render(
          React.createElement(EmbedPlayerWidget, {
            config: {
              preset,
              theme: 'guide2026',
              lang: loc,
              compact: false,
            },
            stations: mixedStations,
            stayName: 'Popcorn Hostel',
          }),
        );

        const banner = screen.getByRole('status');
        expect(banner.textContent).toContain(dict.embed.welcomePrefix);
        expect(banner.textContent).toContain('Popcorn Hostel');
        expect(banner.textContent).toContain(dict.embed.welcomeSuffix);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          dict.embed.presets[preset].label,
        );
        expect(screen.getByText(dict.embed.presets[preset].description)).toBeTruthy();

        const expectedBadge =
          preset === 'lobby-safe' ? dict.embed.lobbySafeBadge : dict.embed.zeroAdsBadge;
        expect(screen.getByText(expectedBadge)).toBeTruthy();

        const stationButtons = screen.getAllByRole('listitem');
        expect(stationButtons.length).toBeGreaterThan(0);
        if (preset === 'lobby-safe') {
          const localizedSoundscapes = new Set(
            soundscapes.map((station) => getStationDisplayName(station, dict)),
          );
          for (const btn of stationButtons) {
            expect(localizedSoundscapes.has(btn.textContent ?? '')).toBe(true);
          }
        }
      }
    },
  );
});

describe('sitemap() and LanguageSwitcher i18n routing', () => {
  it('sitemap() includes default routes and all NON_DEFAULT_LOCALES routes with hreflang alternates, excluding noindex /embed', () => {
    const entries = sitemap();
    const urls = new Set(entries.map((entry) => entry.url));

    expect(urls.has(SITE_BASE_URL)).toBe(true);
    expect(urls.has(`${SITE_BASE_URL}/download`)).toBe(true);
    expect(urls.has(`${SITE_BASE_URL}/privacy`)).toBe(true);
    expect(urls.has(`${SITE_BASE_URL}/embed`)).toBe(false);

    for (const loc of NON_DEFAULT_LOCALES) {
      expect(urls.has(`${SITE_BASE_URL}/${loc}`)).toBe(true);
      expect(urls.has(`${SITE_BASE_URL}/${loc}/download`)).toBe(true);
      expect(urls.has(`${SITE_BASE_URL}/${loc}/privacy`)).toBe(true);
    }

    const homeEntry = entries.find((entry) => entry.url === SITE_BASE_URL);
    expect(homeEntry?.alternates?.languages).toBeDefined();
    expect(homeEntry?.alternates?.languages?.['x-default']).toBe(SITE_BASE_URL);
    for (const loc of LOCALES) {
      const expected = loc === 'en' ? SITE_BASE_URL : `${SITE_BASE_URL}/${loc}`;
      expect(homeEntry?.alternates?.languages?.[loc]).toBe(expected);
    }
  });

  it.each(LOCALES)(
    'LanguageSwitcher renders all active LOCALES and links to publicPath(target, pagePath) for "%s"',
    (activeLocale) => {
      const dict = getDictionary(activeLocale);

      for (const pagePath of SITE_PAGE_PATHS) {
        cleanup();
        render(
          React.createElement(
            I18nProvider,
            { locale: activeLocale },
            React.createElement(LanguageSwitcher, {
              locale: activeLocale,
              pagePath,
            }),
          ),
        );

        const trigger = screen.getByRole('button', { name: dict.common.selectLanguage });
        expect(trigger.textContent).toContain(LOCALE_META[activeLocale].shortLabel);

        fireEvent.click(trigger);

        const menuItems = screen.getAllByRole('menuitem');
        expect(menuItems.length).toBe(LOCALES.length);

        for (const target of LOCALES) {
          const meta = LOCALE_META[target];
          const item = menuItems.find((el) => el.textContent?.includes(meta.nativeName));
          expect(item, `Missing menu item for ${target}`).toBeDefined();
          expect(item?.getAttribute('href')).toBe(publicPath(target, pagePath));
        }
      }
    },
  );
});
