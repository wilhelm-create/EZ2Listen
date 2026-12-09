import React from 'react';
import type { Metadata } from 'next';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { JsonLdScript } from '../../components/JsonLdScript';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { loadHomePageData } from '../../lib/home-page-data';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../lib/seo/json-ld';
import { parseWelcomePreset, sanitizeStayName } from '../../lib/stay-params';

interface HomePageProps {
  searchParams: Promise<{
    stay?: string;
    preset?: string;
  }>;
}

export function generateMetadata(): Metadata {
  return buildLocalizedMetadata(DEFAULT_LOCALE, '');
}

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.ReactElement> {
  const [params, homeData] = await Promise.all([searchParams, loadHomePageData()]);
  const initialStayName = sanitizeStayName(params.stay);
  const initialPreset = parseWelcomePreset(params.preset);
  const faqItems = getAeoFaqItems(DEFAULT_LOCALE, 'home');
  const jsonLd = buildPageJsonLd({
    locale: DEFAULT_LOCALE,
    pagePath: '',
    faqItems,
  });

  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <JsonLdScript id="ez2listen-jsonld-home" data={jsonLd} />
      <WebPlayerShell
        initialStations={homeData.initialStations}
        initialStayName={initialStayName}
        initialPreset={initialPreset}
        initialDetectedCountryCode={homeData.initialDetectedCountryCode}
        initialLocalStations={homeData.initialLocalStations}
        beforeFooter={<AeoKnowledgeSection locale={DEFAULT_LOCALE} variant="home" />}
      />
    </I18nProvider>
  );
}
