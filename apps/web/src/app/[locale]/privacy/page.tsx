import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { JsonLdScript } from '../../../components/JsonLdScript';
import { PrivacyPageView } from '../../../components/PrivacyPageView';
import { DEFAULT_LOCALE, isLocale } from '../../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../../lib/seo/json-ld';

interface LocalizedPrivacyPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: LocalizedPrivacyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale) || rawLocale === DEFAULT_LOCALE) {
    return {};
  }
  return buildLocalizedMetadata(rawLocale, '/privacy');
}

export default async function LocalizedPrivacyPage({
  params,
}: LocalizedPrivacyPageProps): Promise<React.ReactElement> {
  const { locale: rawLocale } = await params;

  if (rawLocale === DEFAULT_LOCALE) {
    redirect('/privacy');
  }
  if (!isLocale(rawLocale)) {
    notFound();
  }

  const jsonLd = buildPageJsonLd({
    locale: rawLocale,
    pagePath: '/privacy',
  });

  return (
    <>
      <JsonLdScript id="ez2listen-jsonld-privacy" data={jsonLd} />
      <PrivacyPageView locale={rawLocale} />
    </>
  );
}
