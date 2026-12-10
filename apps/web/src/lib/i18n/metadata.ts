import type { Metadata } from 'next';
import {
  LOCALES,
  LOCALE_META,
  absoluteSiteUrl,
  buildPageAlternates,
  type Locale,
  type SitePagePath,
} from './locales';
import { getDictionary } from './messages';
import { EZ2LISTEN_BRAND, getVerificationMetadata } from '../seo/brand';

const LOCALIZED_KEYWORDS: Record<Locale, string[]> = {
  en: [
    'EZ2Listen',
    'ad-free world radio',
    'lossless FLAC radio',
    'offline sleep soundscapes',
    'brown noise',
    'pink noise',
    'airplane mode sleep audio',
    'Windows 11 radio app',
    'PWA radio player',
  ],
  ro: [
    'EZ2Listen',
    'radio fără reclame',
    'radio FLAC lossless',
    'peisaje sonore offline pentru somn',
    'zgomot brun',
    'zgomot roz',
    'mod avion somn',
    'aplicație radio Windows 11',
  ],
  es: [
    'EZ2Listen',
    'radio mundial sin anuncios',
    'radio FLAC sin pérdida',
    'paisajes sonoros para dormir sin conexión',
    'ruido marrón',
    'ruido rosa',
    'radio Windows 11',
  ],
  de: [
    'EZ2Listen',
    'werbefreies Weltradio',
    'verlustfreies FLAC Radio',
    'Offline Schlaf-Klangwelten',
    'braunes Rauschen',
    'rosa Rauschen',
    'Windows 11 Radio App',
  ],
  fr: [
    'EZ2Listen',
    'radio mondiale sans publicité',
    'radio FLAC sans perte',
    'paysages sonores hors ligne pour dormir',
    'bruit brun',
    'bruit rose',
    'application radio Windows 11',
  ],
  it: [
    'EZ2Listen',
    'radio mondiale senza pubblicità',
    'radio FLAC lossless',
    'paesaggi sonori offline per dormire',
    'rumore marrone',
    'rumore rosa',
    'audio offline modalità aereo',
    'app radio Windows 11',
  ],
  pt: [
    'EZ2Listen',
    'rádio mundial sem anúncios',
    'rádio FLAC sem perdas',
    'paisagens sonoras offline para dormir',
    'ruído castanho',
    'ruído rosa',
    'áudio offline modo de avião',
    'aplicação rádio Windows 11',
  ],
  pl: [
    'EZ2Listen',
    'radio światowe bez reklam',
    'radio FLAC bezstratne',
    'dźwięki do snu offline',
    'brązowy szum',
    'różowy szum',
    'audio do snu w trybie samolotowym',
    'aplikacja radiowa Windows 11',
  ],
  el: [
    'EZ2Listen',
    'παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις',
    'ραδιόφωνο FLAC χωρίς απώλειες',
    'ηχοτοπία ύπνου εκτός σύνδεσης',
    'καφέ θόρυβος',
    'ροζ θόρυβος',
    'ήχος ύπνου σε λειτουργία πτήσης',
    'εφαρμογή ραδιοφώνου Windows 11',
  ],
  cs: [
    'EZ2Listen',
    'světové rádio bez reklam',
    'bezztrátové FLAC rádio',
    'offline zvukové kulisy pro spánek',
    'hnědý šum',
    'růžový šum',
    'zvuky pro spánek v režimu letadlo',
    'rádiová aplikace pro Windows 11',
  ],
  hr: [
    'EZ2Listen',
    'svjetski radio bez oglasa',
    'FLAC radio bez gubitaka',
    'izvanmrežne zvučne kulise za spavanje',
    'smeđi šum',
    'ružičasti šum',
    'zvuk za spavanje u zrakoplovnom načinu',
    'Windows 11 radio aplikacija',
  ],
  nl: [
    'EZ2Listen',
    'reclamevrije wereldradio',
    'lossless FLAC-radio',
    'offline slaapgeluiden',
    'bruine ruis',
    'roze ruis',
    'vliegtuigmodus slaapaudio',
    'Windows 11 radio-app',
  ],
  hu: [
    'EZ2Listen',
    'reklámmentes világrádió',
    'veszteségmentes FLAC rádió',
    'offline alvási hangterek',
    'barna zaj',
    'rózsaszín zaj',
    'repülőgép-üzemmódú alvóhangok',
    'Windows 11 rádióalkalmazás',
  ],
  bg: [
    'EZ2Listen',
    'световно радио без реклами',
    'FLAC радио без загуба',
    'офлайн звукови пейзажи за сън',
    'кафяв шум',
    'розов шум',
    'аудио за сън в самолетен режим',
    'радио приложение за Windows 11',
  ],
  ru: [
    'EZ2Listen',
    'мировое радио без рекламы',
    'FLAC радио без потерь',
    'офлайн-звуки для сна',
    'коричневый шум',
    'розовый шум',
    'звуки для сна в авиарежиме',
    'радиоприложение для Windows 11',
  ],
  tr: [
    'EZ2Listen',
    'reklamsız dünya radyosu',
    'kayıpsız FLAC radyo',
    'çevrimdışı uyku ses ortamları',
    'kahverengi gürültü',
    'pembe gürültü',
    'uçak modu uyku sesi',
    'Windows 11 radyo uygulaması',
  ],
  uk: [
    'EZ2Listen',
    'світове радіо без реклами',
    'FLAC радіо без втрат',
    'офлайн-звуки для сну',
    'коричневий шум',
    'рожевий шум',
    'звуки для сну в авіарежимі',
    'радіозастосунок Windows 11',
  ],
  sv: [
    'EZ2Listen',
    'reklamfri världsradio',
    'förlustfri FLAC-radio',
    'offline sömnljudlandskap',
    'brunt brus',
    'rosa brus',
    'flygplansläge sömnljud',
    'Windows 11 radioapp',
  ],
  da: [
    'EZ2Listen',
    'reklamefri verdensradio',
    'tabsfri FLAC-radio',
    'offline lydlandskaber til søvn',
    'brun støj',
    'lyserød støj',
    'flytilstand søvnlyd',
    'Windows 11 radio-app',
  ],
};

export function buildLocalizedMetadata(locale: Locale, pagePath: SitePagePath): Metadata {
  const meta = getDictionary(locale).meta;
  const locMeta = LOCALE_META[locale];
  const alternates = buildPageAlternates(locale, pagePath);
  const url = absoluteSiteUrl(locale, pagePath);
  const alternateLocale = LOCALES.filter((loc) => loc !== locale).map(
    (loc) => LOCALE_META[loc].ogLocale,
  );
  const verification = getVerificationMetadata();

  const baseMetadata: Omit<Metadata, 'title' | 'description' | 'openGraph' | 'twitter'> = {
    keywords: LOCALIZED_KEYWORDS[locale],
    authors: [{ name: EZ2LISTEN_BRAND.name, url: EZ2LISTEN_BRAND.url }],
    creator: EZ2LISTEN_BRAND.name,
    publisher: EZ2LISTEN_BRAND.legalName,
    category: 'music',
    alternates,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    ...(verification ? { verification } : {}),
  };

  if (pagePath === '/download') {
    return {
      ...baseMetadata,
      title: meta.downloadTitle,
      description: meta.downloadDescription,
      openGraph: {
        type: 'website',
        siteName: EZ2LISTEN_BRAND.name,
        title: meta.downloadTitle,
        description: meta.downloadDescription,
        locale: locMeta.ogLocale,
        alternateLocale,
        url,
        images: ['/opengraph-image'],
      },
      twitter: {
        card: 'summary_large_image',
        site: EZ2LISTEN_BRAND.handle,
        creator: EZ2LISTEN_BRAND.handle,
        title: meta.downloadTitle,
        description: meta.downloadDescription,
        images: ['/twitter-image'],
      },
    };
  }

  if (pagePath === '/privacy') {
    return {
      ...baseMetadata,
      title: meta.privacyTitle,
      description: meta.privacyDescription,
      openGraph: {
        type: 'website',
        siteName: EZ2LISTEN_BRAND.name,
        title: meta.privacyTitle,
        description: meta.privacyDescription,
        locale: locMeta.ogLocale,
        alternateLocale,
        url,
        images: ['/opengraph-image'],
      },
      twitter: {
        card: 'summary_large_image',
        site: EZ2LISTEN_BRAND.handle,
        creator: EZ2LISTEN_BRAND.handle,
        title: meta.privacyTitle,
        description: meta.privacyDescription,
        images: ['/twitter-image'],
      },
    };
  }

  return {
    ...baseMetadata,
    title: {
      absolute: meta.siteTitleDefault,
    },
    description: meta.siteDescription,
    openGraph: {
      type: 'website',
      siteName: EZ2LISTEN_BRAND.name,
      title: meta.ogTitle,
      description: meta.ogDescription,
      locale: locMeta.ogLocale,
      alternateLocale,
      url,
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      site: EZ2LISTEN_BRAND.handle,
      creator: EZ2LISTEN_BRAND.handle,
      title: meta.twitterTitle,
      description: meta.twitterDescription,
      images: ['/twitter-image'],
    },
  };
}
