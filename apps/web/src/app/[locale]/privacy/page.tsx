import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { PrivacyPageView } from '../../../components/PrivacyPageView';
import { DEFAULT_LOCALE, isLocale } from '../../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../../lib/i18n/metadata';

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

  return <PrivacyPageView locale={rawLocale} />;
}
