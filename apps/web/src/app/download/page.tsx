import React from 'react';
import type { Metadata } from 'next';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { DownloadPageView } from '../../components/DownloadPageView';
import { JsonLdScript } from '../../components/JsonLdScript';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../lib/seo/json-ld';

export function generateMetadata(): Metadata {
  return buildLocalizedMetadata(DEFAULT_LOCALE, '/download');
}

export default function DownloadPage(): React.ReactElement {
  const faqItems = getAeoFaqItems(DEFAULT_LOCALE, 'download');
  const jsonLd = buildPageJsonLd({
    locale: DEFAULT_LOCALE,
    pagePath: '/download',
    faqItems,
  });

  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <JsonLdScript id="ez2listen-jsonld-download" data={jsonLd} />
      <DownloadPageView
        locale={DEFAULT_LOCALE}
        beforeFooter={<AeoKnowledgeSection locale={DEFAULT_LOCALE} variant="download" />}
      />
    </I18nProvider>
  );
}
