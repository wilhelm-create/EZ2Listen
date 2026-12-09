import React from 'react';
import type { Metadata } from 'next';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { DownloadPageView } from '../../components/DownloadPageView';
import { JsonLdScript } from '../../components/JsonLdScript';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildLocalizedMetadata } from '../../lib/i18n/metadata';
import { buildPageJsonLd } from '../../lib/seo/json-ld';
import { WingetInstallCard } from './WingetInstallCard';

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

  // Enrich the SoftwareApplication graph node with Winget, Scoop, OBS overlay & Windows Reception Kiosk details
  const graph = Array.isArray(jsonLd['@graph'])
    ? (jsonLd['@graph'] as Array<Record<string, unknown>>)
    : [];
  const softwareNode = graph.find((node) => node['@type'] === 'SoftwareApplication');
  if (softwareNode) {
    softwareNode.description =
      'Zero-ad Windows 11 radio & procedural soundscape studio with Winget (winget install EchipaDeTocilari.EZ2Listen), Scoop manifest, localhost OBS Browser Source overlay, and ez2listen://lobby Windows Reception Kiosk mode.';
    softwareNode.featureList = [
      'winget install EchipaDeTocilari.EZ2Listen & Scoop bucket manifest',
      'Windows Reception Kiosk mode via ez2listen://lobby (Lobby-Safe PRO-Free procedural soundscapes)',
      'Localhost OBS Browser Source overlay (127.0.0.1/obs-overlay) & now-playing.txt export',
      '10-band Parametric EQ, 5-minute live DVR, and 30s pre-roll clip recorder',
    ];
  }

  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <JsonLdScript id="ez2listen-jsonld-download" data={jsonLd} />
      <DownloadPageView
        locale={DEFAULT_LOCALE}
        beforeFooter={
          <>
            <WingetInstallCard />
            <AeoKnowledgeSection locale={DEFAULT_LOCALE} variant="download" />
          </>
        }
      />
    </I18nProvider>
  );
}
