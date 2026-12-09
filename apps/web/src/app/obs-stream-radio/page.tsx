import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Download, Radio, ShieldCheck, Tv } from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import { SITE_BASE_URL } from '../../lib/i18n/locales';

const CANONICAL_URL = `${SITE_BASE_URL}/obs-stream-radio`;

export const metadata: Metadata = {
  title: 'OBS Studio Browser Source Radio & Now-Playing Overlay (Windows 11)',
  description:
    'Add a sleek Liquid-Glass OBS Browser Source overlay and automatic now-playing.txt export to Twitch, YouTube, and Kick streams with EZ2Listen Desktop.',
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: 'website',
    url: CANONICAL_URL,
    title: 'OBS Stream Radio Overlay & Now Playing | EZ2Listen',
    description:
      'Localhost 127.0.0.1 OBS Browser Source overlay, now-playing.txt export, and DMCA-safe procedural break presets.',
    images: ['/opengraph-image'],
  },
  robots: { index: true, follow: true },
};

export default function ObsStreamRadioPage(): React.ReactElement {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'EZ2Listen Desktop Studio for OBS',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Windows 11',
        isAccessibleForFree: true,
        downloadUrl: `${SITE_BASE_URL}/download`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does EZ2Listen export Now Playing metadata to OBS Studio?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'EZ2Listen Desktop runs a local 127.0.0.1 proxy server with /obs-overlay (a ready-to-paste OBS Browser Source), /obs-now-playing JSON, and automatic now-playing.txt file export.',
            },
          },
          {
            '@type': 'Question',
            name: 'How can streamers keep VODs DMCA-safe during breaks?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Use EZ2Listen procedural soundscapes (Brown Noise, Soft Rain, 40Hz Focus, Warm Fireplace) as your break-bridge audio—they are synthesized locally with zero copyrighted recordings.',
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-obs" data={jsonLd} />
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
              Download EZ2Listen.exe
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Tv className="h-3.5 w-3.5" />
              <span>OBS Browser Source · 127.0.0.1 · Zero-Ad</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Zero-Config OBS Studio Radio & Now-Playing Overlay
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Stream cleanly on Twitch, YouTube, or Kick with a built-in localhost OBS Browser
              Source (<code>127.0.0.1:&lt;port&gt;/obs-overlay</code>), automatic{' '}
              <code>now-playing.txt</code> export, 5-minute DVR rewind, and procedural DMCA-safe
              break soundscapes.
            </p>

            <div className="mt-5 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-900/70">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Install on Windows 11 via Winget:
              </p>
              <code className="mt-1 block font-mono text-xs font-semibold text-[#3b6df6] dark:text-sky-300 sm:text-sm">
                winget install EchipaDeTocilari.EZ2Listen
              </code>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Download className="h-4 w-4" />
                <span>Download Windows 11 Studio</span>
              </Link>
              <Link
                href="/?preset=lobby-safe"
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Try DMCA-Safe Procedural Mixes</span>
              </Link>
            </div>
          </section>

          <section className="apple-glass-card mt-6 grid gap-4 rounded-3xl p-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <Tv className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                1-Click Browser Source
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Copy the local <code>/obs-overlay</code> URL directly from EZ2Listen Settings into
                OBS Studio for live glass-card track updates.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <Radio className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                !radio Chat Command
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Share the exact station and track name in chat via local{' '}
                <code>now-playing.txt</code> and <code>/obs-now-playing</code> JSON.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <ShieldCheck className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                VOD-Safe Procedural Audio
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Switch to procedural soundscapes during BRB scenes so your VODs stay mute-free.
              </p>
            </div>
          </section>
        </main>

        <SiteBrandFooter locale="en" />
      </div>
    </I18nProvider>
  );
}
