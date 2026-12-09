import React from 'react';
import type { Metadata } from 'next';
import { JsonLdScript } from '../../components/JsonLdScript';
import { PrivacyPageView } from '../../components/PrivacyPageView';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../lib/seo/json-ld';

export function generateMetadata(): Metadata {
  return buildLocalizedMetadata(DEFAULT_LOCALE, '/privacy');
}

export default function PrivacyPage(): React.ReactElement {
  const jsonLd = buildPageJsonLd({
    locale: DEFAULT_LOCALE,
    pagePath: '/privacy',
  });

  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <JsonLdScript id="ez2listen-jsonld-privacy" data={jsonLd} />
      <PrivacyPageView locale={DEFAULT_LOCALE} />
    </I18nProvider>
  );
}
