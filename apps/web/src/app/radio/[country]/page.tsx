import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
} from '@ez2listen/core';
import { ArrowLeft, Globe, Play, Radio } from 'lucide-react';
import { JsonLdScript } from '../../../components/JsonLdScript';
import { SiteBrandFooter } from '../../../components/SiteBrandFooter';
import {
  COUNTRY_OPTIONS,
  countryCodeToFlag,
  type CountryOption,
} from '../../../lib/countries';
import { I18nProvider } from '../../../lib/i18n/context';
import { SITE_BASE_URL } from '../../../lib/i18n/locales';

function resolveCountryOption(rawParam: string): CountryOption | null {
  const cleaned = decodeURIComponent(rawParam).trim().toLowerCase();
  const byCode = COUNTRY_OPTIONS.find((c) => c.code.toLowerCase() === cleaned);
  if (byCode) return byCode;
  const bySlug = COUNTRY_OPTIONS.find(
    (c) => c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleaned,
  );
  return bySlug ?? null;
}

export function generateStaticParams(): Array<{ country: string }> {
  return COUNTRY_OPTIONS.map((c) => ({ country: c.code.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const matched = resolveCountryOption(country);
  if (!matched) {
    return { title: 'Country Radio Directory' };
  }
  const canonicalUrl = `${SITE_BASE_URL}/radio/${matched.code.toLowerCase()}`;
  const title = `Ad-Free Radio Stations in ${matched.name} (${matched.code}) — Live Online`;
  const description = `Listen to live radio stations from ${matched.name} (${matched.region}) plus lossless FLAC zero-ad world streams and offline sleep soundscapes free on EZ2Listen.`;
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title,
      description,
      images: ['/opengraph-image'],
    },
    robots: { index: true, follow: true },
  };
}

export default async function CountryRadioPage({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<React.ReactElement> {
  const { country } = await params;
  const matched = resolveCountryOption(country);
  if (!matched) {
    notFound();
  }

  const flag = countryCodeToFlag(matched.code);
  const catalogStations = [
    ...getCuratedZeroAdStations(),
    ...getRadioParadiseStations(),
    ...(matched.code === 'RO' ? getRomaniaFallbackStations() : []),
  ].filter((s) => s.countryCode?.toUpperCase() === matched.code);

  const regionalPeers = COUNTRY_OPTIONS.filter(
    (c) => c.region === matched.region && c.code !== matched.code,
  ).slice(0, 10);

  const pageUrl = `${SITE_BASE_URL}/radio/${matched.code.toLowerCase()}`;
  const playerHref = `/?country=${encodeURIComponent(matched.code)}&cat=local-radio`;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'EZ2Listen', item: SITE_BASE_URL },
          { '@type': 'ListItem', position: 2, name: `${matched.name} Radio`, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `How do I listen to live radio stations in ${matched.name} without an account?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Open ${pageUrl} and tap Listen Live in ${matched.name} to launch EZ2Listen pre-filtered to ${matched.code} with zero sign-up, zero tracking, and direct origin streaming.`,
            },
          },
          {
            '@type': 'Question',
            name: `Does EZ2Listen work offline when traveling to ${matched.name}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. EZ2Listen includes 8 procedural Web Audio sleep and travel soundscapes plus downloadable Travel Music Packs that play with 0 MB mobile data in Airplane Mode.',
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id={`ez2listen-jsonld-country-${matched.code.toLowerCase()}`} data={jsonLd} />
      <div className="ez-pastel-canvas min-h-screen text-slate-900 dark:text-slate-100">
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Web Player</span>
            </Link>
            <Link
              href="/download"
              className="text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              PWA & Windows 11 App
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Globe className="h-3.5 w-3.5" />
              <span>
                {flag} {matched.region} · {matched.code}
              </span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Live Radio Stations in {matched.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Stream public, cultural, and community radio from {matched.name} directly from
              official station origins alongside curated zero-ad FLAC broadcasts and offline
              travel soundscapes — free with zero accounts.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={playerHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Open {matched.name} Stations in Player</span>
              </Link>
              <Link
                href="/airplane-mode-sleep-sounds"
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <span>Offline Flight & Sleep Audio</span>
              </Link>
            </div>
          </section>

          {catalogStations.length > 0 ? (
            <section className="apple-glass-card mt-6 rounded-3xl p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Featured Streams in {matched.name}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {catalogStations.map((station) => (
                  <Link
                    key={station.id}
                    href={`/?station=${encodeURIComponent(station.slug || station.id)}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-4 transition hover:bg-white dark:border-white/10 dark:bg-slate-900/65"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {station.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {station.description ?? station.brandName ?? matched.name}
                      </p>
                    </div>
                    <Radio className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section className="apple-glass-card mt-6 rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              More Countries in {matched.region}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {regionalPeers.map((peer) => (
                <Link
                  key={peer.code}
                  href={`/radio/${peer.code.toLowerCase()}`}
                  className="apple-glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200"
                >
                  {countryCodeToFlag(peer.code)} {peer.name}
                </Link>
              ))}
            </div>
          </section>
        </main>

        <SiteBrandFooter locale="en" />
      </div>
    </I18nProvider>
  );
}
