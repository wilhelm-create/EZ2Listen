import type { MetadataRoute } from 'next';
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

  entries.push({
    url: `${SITE_BASE_URL}/embed`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  });

  return entries;
}
