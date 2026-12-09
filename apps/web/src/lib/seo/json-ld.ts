import {
  getAudiophilePublicStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  getWorldExpandedStations,
} from '@ez2listen/core';
import {
  LOCALES,
  LOCALE_META,
  SITE_BASE_URL,
  absoluteSiteUrl,
  type Locale,
  type SitePagePath,
} from '../i18n/locales';
import { getDictionary } from '../i18n/messages';
import { EZ2LISTEN_BRAND, getSameAsUrls } from './brand';

export interface AeoFaqItem {
  question: string;
  answer: string;
}

const WIN_LATEST_DOWNLOAD_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.2.0-x64.exe';

function buildPageTitleAndDescription(
  locale: Locale,
  pagePath: SitePagePath,
): { title: string; description: string } {
  const meta = getDictionary(locale).meta;
  if (pagePath === '/download') {
    return { title: meta.downloadTitle, description: meta.downloadDescription };
  }
  if (pagePath === '/privacy') {
    return { title: meta.privacyTitle, description: meta.privacyDescription };
  }
  return { title: meta.siteTitleDefault, description: meta.siteDescription };
}

function buildBreadcrumbList(locale: Locale, pagePath: SitePagePath, pageUrl: string): Record<string, unknown> {
  const dict = getDictionary(locale);
  const items: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: EZ2LISTEN_BRAND.name,
      item: absoluteSiteUrl(locale, ''),
    },
  ];

  if (pagePath === '/download') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: dict.common.navDownload,
      item: pageUrl,
    });
  } else if (pagePath === '/privacy') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: dict.common.navPrivacy,
      item: pageUrl,
    });
  }

  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items,
  };
}

function buildHomeFeaturedItemList(): Record<string, unknown> {
  const flagshipFlacStations = [
    ...getRadioParadiseStations(),
    ...getAudiophilePublicStations().filter((station) =>
      station.streams.some((stream) => stream.codec === 'FLAC'),
    ),
    ...getWorldExpandedStations().filter((station) =>
      station.streams.some((stream) => stream.codec === 'FLAC'),
    ),
  ];
  const soundscapes = getSoundscapeStations();
  const combined = [...flagshipFlacStations, ...soundscapes];

  return {
    '@type': 'ItemList',
    '@id': `${SITE_BASE_URL}/#featured-streams`,
    name: `Flagship Lossless FLAC Radio Stations & ${soundscapes.length} Offline Soundscapes & 0-MB Generative Music`,
    numberOfItems: combined.length,
    itemListElement: combined.map((station, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: station.name,
      description: station.description,
      url: station.externalWebUrl ?? SITE_BASE_URL,
    })),
  };
}

export function buildPageJsonLd(options: {
  locale: Locale;
  pagePath: SitePagePath;
  faqItems?: readonly AeoFaqItem[];
}): Record<string, unknown> {
  const { locale, pagePath, faqItems } = options;
  const pageUrl = absoluteSiteUrl(locale, pagePath);
  const { title, description } = buildPageTitleAndDescription(locale, pagePath);
  const sameAs = getSameAsUrls();
  const logoObject = {
    '@type': 'ImageObject',
    url: `${SITE_BASE_URL}/icons/icon-512.png`,
    width: 512,
    height: 512,
  };

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${SITE_BASE_URL}/#organization`,
      name: EZ2LISTEN_BRAND.legalName,
      legalName: EZ2LISTEN_BRAND.legalName,
      alternateName: EZ2LISTEN_BRAND.name,
      taxID: EZ2LISTEN_BRAND.taxId,
      identifier: EZ2LISTEN_BRAND.tradeRegister,
      email: `mailto:${EZ2LISTEN_BRAND.email}`,
      url: EZ2LISTEN_BRAND.url,
      logo: logoObject,
      sameAs,
      areaServed: 'Worldwide',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: EZ2LISTEN_BRAND.email,
        availableLanguage: [...LOCALES],
      },
    },
    {
      '@type': 'Brand',
      '@id': `${SITE_BASE_URL}/#brand`,
      name: EZ2LISTEN_BRAND.name,
      alternateName: EZ2LISTEN_BRAND.handle,
      url: EZ2LISTEN_BRAND.url,
      logo: logoObject,
      sameAs,
      slogan: 'Zero-Ad World Radio & Offline Sleep Soundscapes',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_BASE_URL}/#website`,
      name: EZ2LISTEN_BRAND.name,
      url: EZ2LISTEN_BRAND.url,
      inLanguage: LOCALE_META[locale].intlTag,
      publisher: { '@id': `${SITE_BASE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_BASE_URL}/?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: LOCALE_META[locale].intlTag,
      isPartOf: { '@id': `${SITE_BASE_URL}/#website` },
      about: { '@id': `${SITE_BASE_URL}/#brand` },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_BASE_URL}/#webapp`,
      name: EZ2LISTEN_BRAND.name,
      url: EZ2LISTEN_BRAND.url,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web, iOS, Android, macOS, Windows 11',
      browserRequirements: 'Requires JavaScript and Web Audio API',
      isAccessibleForFree: true,
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      softwareVersion: '1.2.0',
      inLanguage: LOCALES.map((loc) => LOCALE_META[loc].intlTag),
      publisher: { '@id': `${SITE_BASE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    },
    buildBreadcrumbList(locale, pagePath, pageUrl),
  ];

  if (pagePath === '/download') {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${SITE_BASE_URL}/download#software`,
      name: 'EZ2Listen Windows 11 Native Studio',
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Windows 11',
      softwareVersion: '1.2.0',
      isAccessibleForFree: true,
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      downloadUrl: WIN_LATEST_DOWNLOAD_URL,
      installUrl: pageUrl,
      releaseNotes: `${EZ2LISTEN_BRAND.githubUrl}/releases/latest`,
      publisher: { '@id': `${SITE_BASE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    });
  }

  if (pagePath === '') {
    graph.push(buildHomeFeaturedItemList());
  }

  if (faqItems && faqItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
