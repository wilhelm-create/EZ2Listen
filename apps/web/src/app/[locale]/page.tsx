import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { JsonLdScript } from '../../components/JsonLdScript';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { loadHomePageData } from '../../lib/home-page-data';
import { DEFAULT_LOCALE, isLocale } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../lib/seo/json-ld';
import { parseWelcomePreset, sanitizeStayName } from '../../lib/stay-params';

interface LocalizedHomePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    stay?: string;
    preset?: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale) || rawLocale === DEFAULT_LOCALE) {
    return {};
  }
  return buildLocalizedMetadata(rawLocale, '');
}

export default async function LocalizedHomePage({
  params,
  searchParams,
}: LocalizedHomePageProps): Promise<React.ReactElement> {
  const [{ locale: rawLocale }, resolvedSearchParams, homeData] = await Promise.all([
    params,
    searchParams,
    loadHomePageData(),
  ]);

  if (rawLocale === DEFAULT_LOCALE) {
    redirect('/');
  }
  if (!isLocale(rawLocale)) {
    notFound();
  }

  const initialStayName = sanitizeStayName(resolvedSearchParams.stay);
  const initialPreset = parseWelcomePreset(resolvedSearchParams.preset);
  const faqItems = getAeoFaqItems(rawLocale, 'home');
  const jsonLd = buildPageJsonLd({
    locale: rawLocale,
    pagePath: '',
    faqItems,
  });

  return (
    <>
      <JsonLdScript id="ez2listen-jsonld-home" data={jsonLd} />
      <WebPlayerShell
        initialStations={homeData.initialStations}
        initialStayName={initialStayName}
        initialPreset={initialPreset}
        initialDetectedCountryCode={homeData.initialDetectedCountryCode}
        initialLocalStations={homeData.initialLocalStations}
        beforeFooter={<AeoKnowledgeSection locale={rawLocale} variant="home" />}
      />
    </>
  );
}
