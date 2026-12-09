import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SOUNDSCAPE_CONFIGS, type SoundscapeConfig } from '@ez2listen/core';
import { ArrowLeft, Layers, Play, ShieldCheck, WifiOff } from 'lucide-react';
import { JsonLdScript } from '../../../components/JsonLdScript';
import { SiteBrandFooter } from '../../../components/SiteBrandFooter';
import { I18nProvider } from '../../../lib/i18n/context';
import { SITE_BASE_URL } from '../../../lib/i18n/locales';

function findSoundscape(slug: string): SoundscapeConfig | null {
  const normalized = slug.trim().toLowerCase();
  return SOUNDSCAPE_CONFIGS.find((s) => s.id === normalized) ?? null;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return SOUNDSCAPE_CONFIGS.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sc = findSoundscape(slug);
  if (!sc) {
    return { title: 'Offline Procedural Soundscapes' };
  }
  const canonicalUrl = `${SITE_BASE_URL}/soundscapes/${sc.id}`;
  const title = `${sc.name} — 0 MB Offline & Royalty-Free Soundscape`;
  const description = `${sc.description}. Synthesized in real time via Web Audio API with 0 MB bandwidth, Airplane Mode support, and 100% lobby-safe PRO-free licensing.`;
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

export default async function SoundscapePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<React.ReactElement> {
  const { slug } = await params;
  const sc = findSoundscape(slug);
  if (!sc) {
    notFound();
  }

  const pageUrl = `${SITE_BASE_URL}/soundscapes/${sc.id}`;
  const companionId = sc.id === 'brown-noise' ? 'soft-rain' : 'brown-noise';
  const mixHref = `/?mix=${encodeURIComponent(`${sc.id}:80,${companionId}:35`)}`;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'EZ2Listen', item: SITE_BASE_URL },
          { '@type': 'ListItem', position: 2, name: sc.name, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `Does ${sc.name} work offline in Airplane Mode?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. ${sc.name} is generated mathematically in your browser using the Web Audio API (0 MB network data) and keeps playing without Wi-Fi or mobile signal once installed as a PWA.`,
            },
          },
          {
            '@type': 'Question',
            name: `Is ${sc.name} safe for commercial lobbies without PRO fees?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. All 21 EZ2Listen procedural soundscapes carry lobbySafe: true with zero copyrighted recordings, avoiding UCMR-ADA, ASCAP, BMI, PRS, and GEMA licensing fees.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id={`ez2listen-jsonld-soundscape-${sc.id}`} data={jsonLd} />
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
              href="/lobby-music-no-fees"
              className="text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              Lobby-Safe Guide
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                <WifiOff className="h-3.5 w-3.5" />
                <span>0 MB Offline · Airplane Mode</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>100% Lobby-Safe · Zero PRO Fees</span>
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {sc.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {sc.description}. Synthesized locally via Web Audio API with zero audio loops, zero
              compressed file downloads, and smooth 10-second sleep timer fade-out.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/?soundscape=${encodeURIComponent(sc.id)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Play {sc.name} (0 MB)</span>
              </Link>
              <Link
                href={mixHref}
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Layers className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Blend in Multi-Layer Mix</span>
              </Link>
            </div>
          </section>

          <section className="apple-glass-card mt-6 rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              All 21 Procedural Offline Soundscapes
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SOUNDSCAPE_CONFIGS.map((item) => (
                <Link
                  key={item.id}
                  href={`/soundscapes/${item.id}`}
                  className={`rounded-2xl border p-4 transition ${
                    item.id === sc.id
                      ? 'border-[#3b6df6]/40 bg-blue-50/80 dark:border-sky-400/40 dark:bg-sky-950/40'
                      : 'border-slate-900/10 bg-white/75 hover:bg-white dark:border-white/10 dark:bg-slate-900/65'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.name}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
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
