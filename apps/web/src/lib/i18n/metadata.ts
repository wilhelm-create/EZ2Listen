import type { Metadata } from 'next';
import {
  absoluteSiteUrl,
  buildPageAlternates,
  LOCALE_META,
  type Locale,
  type SitePagePath,
} from './locales';
import { getDictionary } from './messages';

export function buildLocalizedMetadata(locale: Locale, pagePath: SitePagePath): Metadata {
  const meta = getDictionary(locale).meta;
  const locMeta = LOCALE_META[locale];
  const alternates = buildPageAlternates(locale, pagePath);
  const url = absoluteSiteUrl(locale, pagePath);

  if (pagePath === '/download') {
    return {
      title: meta.downloadTitle,
      description: meta.downloadDescription,
      alternates,
      openGraph: {
        title: meta.downloadTitle,
        description: meta.downloadDescription,
        locale: locMeta.ogLocale,
        url,
      },
      twitter: {
        title: meta.downloadTitle,
        description: meta.downloadDescription,
      },
    };
  }

  if (pagePath === '/privacy') {
    return {
      title: meta.privacyTitle,
      description: meta.privacyDescription,
      alternates,
      openGraph: {
        title: meta.privacyTitle,
        description: meta.privacyDescription,
        locale: locMeta.ogLocale,
        url,
      },
      twitter: {
        title: meta.privacyTitle,
        description: meta.privacyDescription,
      },
    };
  }

  return {
    title: {
      absolute: meta.siteTitleDefault,
    },
    description: meta.siteDescription,
    alternates,
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      locale: locMeta.ogLocale,
      url,
    },
    twitter: {
      title: meta.twitterTitle,
      description: meta.twitterDescription,
    },
  };
}
