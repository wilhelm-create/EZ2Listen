import React from 'react';
import type { Metadata } from 'next';
import { DownloadPageView } from '../../components/DownloadPageView';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';

export function generateMetadata(): Metadata {
  return buildLocalizedMetadata(DEFAULT_LOCALE, '/download');
}

export default function DownloadPage(): React.ReactElement {
  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <DownloadPageView locale={DEFAULT_LOCALE} />
    </I18nProvider>
  );
}
