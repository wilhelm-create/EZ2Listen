import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
} from '@ez2listen/core';
import { ArrowLeft, Disc3, Play, Radio } from 'lucide-react';
import { JsonLdScript } from '../../../components/JsonLdScript';
import { SiteBrandFooter } from '../../../components/SiteBrandFooter';
import {
  ALL_CATEGORIES,
  LOCAL_RADIO_CATEGORY_ID,
  getCategoryById,
  getStationsForCategory,
  type CategoryDef,
  type CategoryId,
} from '../../../lib/categories';
import { I18nProvider } from '../../../lib/i18n/context';
import { SITE_BASE_URL } from '../../../lib/i18n/locales';

const INDEXABLE_GENRE_CATEGORIES: readonly CategoryDef[] = ALL_CATEGORIES.filter(
  (c) => c.id !== LOCAL_RADIO_CATEGORY_ID,
);

export function generateStaticParams(): Array<{ slug: string }> {
  return INDEXABLE_GENRE_CATEGORIES.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryById(slug as CategoryId);
  if (!cat || cat.id === LOCAL_RADIO_CATEGORY_ID) {
    return { title: 'Radio Genre Directory' };
  }
  const canonicalUrl = `${SITE_BASE_URL}/genre/${cat.id}`;
  const title = `Ad-Free ${cat.title} Internet Radio — Lossless & Pure Streams`;
  const description = `${cat.subtitle}. Stream curated zero-ad ${cat.title.toLowerCase()} radio stations free on EZ2Listen with 10-band EQ, zero accounts, and zero telemetry.`;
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

export default async function GenreRadioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<React.ReactElement> {
  const { slug } = await params;
  const cat = getCategoryById(slug as CategoryId);
  if (!cat || cat.id === LOCAL_RADIO_CATEGORY_ID) {
    notFound();
  }

  const catalog = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
  ];
  const matchedStations = getStationsForCategory(catalog, cat.id);
  const relatedGenres = INDEXABLE_GENRE_CATEGORIES.filter((c) => c.id !== cat.id).slice(0, 12);

  const pageUrl = `${SITE_BASE_URL}/genre/${cat.id}`;
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'EZ2Listen', item: SITE_BASE_URL },
          { '@type': 'ListItem', position: 2, name: cat.title, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `Is ${cat.title} radio on EZ2Listen free and ad-free?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. EZ2Listen prioritizes listener-supported and public-service ${cat.title} streams with zero injected audio commercials, zero accounts, and optional Ad-Shield fallback.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id={`ez2listen-jsonld-genre-${cat.id}`} data={jsonLd} />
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
              Download Windows 11 App
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Disc3 className="h-3.5 w-3.5" />
              <span>{cat.group ?? 'Curated Radio Genre'}</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {cat.title} Radio — Pure, Zero-Ad Streams
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {cat.subtitle}. Open the live {cat.title} tuner directly in EZ2Listen with instant
              browser playback, 10-band EQ presets, and zero tracking.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/?cat=${encodeURIComponent(cat.id)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Listen to {cat.title} Live</span>
              </Link>
            </div>
          </section>

          {matchedStations.length > 0 ? (
            <section className="apple-glass-card mt-6 rounded-3xl p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Curated {cat.title} Stations
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matchedStations.slice(0, 12).map((station) => (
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
                        {station.description ?? station.brandName ?? cat.title}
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
              Explore More Genres
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedGenres.map((genre) => (
                <Link
                  key={genre.id}
                  href={`/genre/${genre.id}`}
                  className="apple-glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200"
                >
                  {genre.title}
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
