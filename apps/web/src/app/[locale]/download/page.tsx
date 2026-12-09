import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { DownloadPageView } from '../../../components/DownloadPageView';
import { DEFAULT_LOCALE, isLocale } from '../../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../../lib/i18n/metadata';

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

  return <DownloadPageView locale={rawLocale} />;
}
