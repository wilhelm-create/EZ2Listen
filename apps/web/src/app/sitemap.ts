import type { MetadataRoute } from 'next';
import { SOUNDSCAPE_CONFIGS } from '@ez2listen/core';
import { ALL_CATEGORIES, LOCAL_RADIO_CATEGORY_ID } from '../lib/categories';
import { COUNTRY_OPTIONS } from '../lib/countries';
import {
  DEFAULT_LOCALE,
  NON_DEFAULT_LOCALES,
  SITE_BASE_URL,
  absoluteSiteUrl,
  buildLanguageAlternatesMap,
  type SitePagePath,
} from '../lib/i18n/locales';

const LOCALIZED_PAGES: readonly {
  pagePath: SitePagePath;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
}[] = [
  { pagePath: '', changeFrequency: 'daily', priority: 1 },
  { pagePath: '/download', changeFrequency: 'weekly', priority: 0.9 },
  { pagePath: '/privacy', changeFrequency: 'monthly', priority: 0.5 },
];

const STATIC_SEO_ROUTES: readonly {
  path: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
}[] = [
  { path: '/lobby-music-no-fees', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/obs-stream-radio', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/airplane-mode-sleep-sounds', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/pomodoro-focus-radio', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/focus-pomodoro-radio', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/world-radio-map', changeFrequency: 'weekly', priority: 0.85 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const page of LOCALIZED_PAGES) {
    const languages = buildLanguageAlternatesMap(page.pagePath);

    entries.push({
      url: absoluteSiteUrl(DEFAULT_LOCALE, page.pagePath),
      lastModified: now,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages },
    });

    for (const loc of NON_DEFAULT_LOCALES) {
      entries.push({
        url: absoluteSiteUrl(loc, page.pagePath),
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages },
      });
    }
  }

  for (const route of STATIC_SEO_ROUTES) {
    entries.push({
      url: `${SITE_BASE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const sc of SOUNDSCAPE_CONFIGS) {
    entries.push({
      url: `${SITE_BASE_URL}/soundscapes/${sc.id}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  for (const cat of ALL_CATEGORIES) {
    if (cat.id === LOCAL_RADIO_CATEGORY_ID) continue;
    entries.push({
      url: `${SITE_BASE_URL}/genre/${cat.id}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  for (const country of COUNTRY_OPTIONS) {
    entries.push({
      url: `${SITE_BASE_URL}/radio/${country.code.toLowerCase()}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }
  return entries;
}
