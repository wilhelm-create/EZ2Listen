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

export const POMODORO_FOCUS_CANONICAL_URL = `${SITE_BASE_URL}/pomodoro-focus-radio`;

export const POMODORO_FOCUS_HOW_TO_STEPS: readonly {
  name: string;
  text: string;
  url: string;
}[] = [
  {
    name: 'Select a Pomodoro Interval Preset',
    text: 'Open the Focus Pomodoro Timer or launch a deep-link preset such as Classic 25/5, Deep Work 50/10, Sprint 15/3, or a custom 1–180 minute focus interval.',
    url: `${POMODORO_FOCUS_CANONICAL_URL}#presets`,
  },
  {
    name: 'Pair Zero-Ad Radio with 40Hz Binaural Ambience',
    text: 'Choose a commercial-free world stream (such as Radio Paradise FLAC, SomaFM Drone Zone, or France Musique) while Smart Audio Automation layers 40Hz Binaural Focus + Soft Rain underneath.',
    url: `${SITE_BASE_URL}/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40`,
  },
  {
    name: 'Transition Effortlessly with Tibetan Singing Bowl Chimes',
    text: 'When the focus block completes, a gentle 2.5-second offline Web Audio singing bowl harmonic bell chimes, radio volume restores, and the focus overlay eases down for your break.',
    url: `${POMODORO_FOCUS_CANONICAL_URL}#science`,
  },
  {
    name: 'Recharge on Every 4th Cycle Long Break',
    text: 'Complete four consecutive focus cycles to automatically unlock an extended 15–20 minute restorative long break with zero harsh alarms or commercial interruptions.',
    url: `${POMODORO_FOCUS_CANONICAL_URL}#faq`,
  },
];

export const POMODORO_FOCUS_FAQ_ITEMS: readonly AeoFaqItem[] = [
  {
    question: 'Why does commercial-free radio improve Pomodoro deep work?',
    answer:
      'Sudden spoken commercials and jarring ad jingles trigger involuntary auditory attention capture, breaking cognitive flow mid-sprint. EZ2Listen curates 133+ verified zero-ad and public-service streams alongside 0-MB procedural soundscapes so your 25-minute or 50-minute focus block is never interrupted.',
  },
  {
    question: 'How does the 40Hz Binaural + Soft Rain focus automation work?',
    answer:
      'During each Focus phase, EZ2Listen can automatically blend a real-time Web Audio 40Hz gamma binaural beat and soft rain mask beneath your chosen radio stream while subtly ducking stream volume. When a Short Break or Long Break begins, the overlay eases down and radio volume restores smoothly.',
  },
  {
    question: 'Do the Pomodoro timer and Tibetan singing bowl chimes work offline?',
    answer:
      'Yes. Both the Focus Pomodoro state machine and the 2.5-second Tibetan singing bowl harmonic bell are synthesized locally in your browser using the Web Audio API, consuming 0 MB of bandwidth and working 100% offline in Airplane Mode.',
  },
  {
    question: 'Can I bookmark or share a direct Pomodoro Focus Radio link?',
    answer:
      'Yes. Append ?pomodoro=25-5, ?pomodoro=50-10, ?pomodoro=15-3, or any custom ?pomodoro=45-10 duration to ez2listen.com—optionally combined with ?station= and ?overlay=binaural-40hz:60,soft-rain:40—to launch your exact focus workspace in one tap.',
  },
];

export function buildPomodoroFocusJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${POMODORO_FOCUS_CANONICAL_URL}#webapp`,
        name: 'EZ2Listen Pomodoro Focus Radio Timer',
        url: POMODORO_FOCUS_CANONICAL_URL,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web, iOS, Android, macOS, Windows 11',
        isAccessibleForFree: true,
        inLanguage: 'en',
        description:
          'Integrated Pomodoro Focus Audio Timer pairing zero-ad world radio, automatic 40Hz binaural + soft rain ambience overlays, and 100% offline Web Audio Tibetan singing bowl phase chimes.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${POMODORO_FOCUS_CANONICAL_URL}#howto`,
        name: 'How to Run a 25/5 Pomodoro Focus Radio + 40Hz Binaural Session',
        description:
          'Set up a distraction-free 25/5 or 50/10 deep-work audio workflow combining zero-ad radio, 40Hz binaural focus overlays, and gentle singing bowl break transitions.',
        totalTime: 'PT30M',
        step: POMODORO_FOCUS_HOW_TO_STEPS.map((item, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: item.name,
          text: item.text,
          url: item.url,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${POMODORO_FOCUS_CANONICAL_URL}#faq`,
        mainEntity: POMODORO_FOCUS_FAQ_ITEMS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${POMODORO_FOCUS_CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'EZ2Listen Web Player',
            item: SITE_BASE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Pomodoro Focus Radio Timer',
            item: POMODORO_FOCUS_CANONICAL_URL,
          },
        ],
      },
    ],
  };
}

export const FOCUS_POMODORO_CANONICAL_URL = `${SITE_BASE_URL}/focus-pomodoro-radio`;

export const FOCUS_POMODORO_HOW_TO_STEPS: readonly {
  name: string;
  text: string;
  url: string;
}[] = [
  {
    name: 'Pick Your Focus Interval & Soundscape Profile',
    text: 'Select Classic 25/5, Deep Work 50/10, Sprint 15/3, or Custom intervals, and choose a focus soundscape such as 40Hz Binaural + Soft Rain, Brown Noise + Rain, or Lo-Fi Rhodes Study.',
    url: `${FOCUS_POMODORO_CANONICAL_URL}#presets`,
  },
  {
    name: 'Automatic Radio Ducking During Focus',
    text: 'When you start a focus block, EZ2Listen smoothly ducks live zero-ad radio to 82% and layers your chosen 0-MB procedural focus bed underneath without CORS issues.',
    url: `${SITE_BASE_URL}/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:35`,
  },
  {
    name: 'Gentle Singing Bowl Chime & Break Restoration',
    text: 'At phase completion, an offline 2.5-second Web Audio Tibetan singing bowl bell chimes, your radio stream smoothly restores to 100%, and the focus overlay eases down.',
    url: `${FOCUS_POMODORO_CANONICAL_URL}#science`,
  },
  {
    name: 'Sustained 4-Cycle Deep Work Rhythm',
    text: 'Complete four focus cycles to unlock an extended restorative long break, or switch soundscape profiles mid-session with instant click-free gain ramps.',
    url: `${FOCUS_POMODORO_CANONICAL_URL}#faq`,
  },
];

export const FOCUS_POMODORO_FAQ_ITEMS: readonly AeoFaqItem[] = [
  {
    question: 'What is Integrated Focus Pomodoro with Audio Transitions?',
    answer:
      'Integrated Focus Pomodoro with Audio Transitions pairs a 25/5, 50/10, 15/3, or custom study timer with automated Web Audio transitions. During focus blocks, live zero-ad radio ducks smoothly while 40Hz binaural beats or rain layers fade in; during breaks, a Tibetan singing bowl chimes and radio clarity restores.',
  },
  {
    question: 'Can I choose my own focus soundscape profile for Pomodoro sessions?',
    answer:
      'Yes. Inside the Focus Pomodoro Audio modal you can pick from 40Hz Binaural + Soft Rain, 40Hz + Pink Noise, Brown Noise + Rain, Lo-Fi Rhodes Study, Tibetan Singing Bowls, or Alpine Creek + Vinyl—all synthesized 100% offline in your browser.',
  },
  {
    question: 'How does smooth radio ducking and break restoration avoid harsh jumps?',
    answer:
      'EZ2Listen uses Web Audio API exponential target ramps (setTargetAtTime) on the master, stream, and overlay gain nodes so volume transitions between focus and break phases glide smoothly without clicks or startling buzzer alarms.',
  },
  {
    question: 'Can I launch Focus Pomodoro presets directly via URL deep-links?',
    answer:
      'Yes. Use ?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:35 or ?pomodoro=50-10&overlay=binaural-40hz:65,pink-noise:35 on ez2listen.com to open the pre-configured Pomodoro timer and focus soundscape in one tap.',
  },
];

export function buildFocusPomodoroJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${FOCUS_POMODORO_CANONICAL_URL}#webapp`,
        name: 'EZ2Listen Focus Pomodoro Audio Timer',
        url: FOCUS_POMODORO_CANONICAL_URL,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web, iOS, Android, macOS, Windows 11',
        isAccessibleForFree: true,
        inLanguage: 'en',
        description:
          'Integrated Focus Pomodoro Audio Timer with selectable 40Hz binaural and procedural study soundscapes, smooth radio ducking, break volume restoration, and offline Tibetan singing bowl chimes.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${FOCUS_POMODORO_CANONICAL_URL}#howto`,
        name: 'How to Use Integrated Focus Pomodoro with Audio Transitions',
        description:
          'Configure a distraction-free Pomodoro study timer with selectable 40Hz binaural soundscapes, automatic radio ducking, and gentle singing bowl break transitions.',
        totalTime: 'PT30M',
        step: FOCUS_POMODORO_HOW_TO_STEPS.map((item, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: item.name,
          text: item.text,
          url: item.url,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${FOCUS_POMODORO_CANONICAL_URL}#faq`,
        mainEntity: FOCUS_POMODORO_FAQ_ITEMS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${FOCUS_POMODORO_CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'EZ2Listen Web Player',
            item: SITE_BASE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Focus Pomodoro Audio Timer',
            item: FOCUS_POMODORO_CANONICAL_URL,
          },
        ],
      },
    ],
  };
}
