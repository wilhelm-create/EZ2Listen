import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../../components/AeoKnowledgeSection';
import { DownloadPageView } from '../../../components/DownloadPageView';
import { JsonLdScript } from '../../../components/JsonLdScript';
import { DEFAULT_LOCALE, isLocale } from '../../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../../lib/seo/json-ld';

interface LocalizedDownloadPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: LocalizedDownloadPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale) || rawLocale === DEFAULT_LOCALE) {
    return {};
  }
  return buildLocalizedMetadata(rawLocale, '/download');
}

export default async function LocalizedDownloadPage({
  params,
}: LocalizedDownloadPageProps): Promise<React.ReactElement> {
  const { locale: rawLocale } = await params;

  if (rawLocale === DEFAULT_LOCALE) {
    redirect('/download');
  }
  if (!isLocale(rawLocale)) {
    notFound();
  }

  const faqItems = getAeoFaqItems(rawLocale, 'download');
  const jsonLd = buildPageJsonLd({
    locale: rawLocale,
    pagePath: '/download',
    faqItems,
  });

  return (
    <>
      <JsonLdScript id="ez2listen-jsonld-download" data={jsonLd} />
      <DownloadPageView
        locale={rawLocale}
        beforeFooter={<AeoKnowledgeSection locale={rawLocale} variant="download" />}
      />
    </>
  );
}
