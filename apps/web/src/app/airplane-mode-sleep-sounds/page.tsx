import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Layers, Moon, Plane, WifiOff } from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import { SITE_BASE_URL } from '../../lib/i18n/locales';

const CANONICAL_URL = `${SITE_BASE_URL}/airplane-mode-sleep-sounds`;

export const metadata: Metadata = {
  title: 'Airplane Mode Offline Sleep Sounds & Flight Cabin Noise (0 MB)',
  description:
    'Block red-eye flight cabin rumble and hostel dorm noise in Airplane Mode with 0 MB procedural Web Audio mixes, smooth 10-second sleep timer fade-out, and offline PWA support.',
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: 'website',
    url: CANONICAL_URL,
    title: 'Airplane Mode Offline Sleep Sounds | EZ2Listen',
    description:
      '0 MB procedural brown noise, pink noise, cabin mask, and multi-layer sleep mixes for flights and hostels.',
    images: ['/opengraph-image'],
  },
  robots: { index: true, follow: true },
};

export default function AirplaneModeSleepSoundsPage(): React.ReactElement {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'EZ2Listen Airplane Mode Sleep PWA',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'iOS, Android, macOS, Windows',
        isAccessibleForFree: true,
        url: `${SITE_BASE_URL}/?mix=cabin-flight:85,brown-noise:40&install=1`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How do EZ2Listen sleep sounds work in Airplane Mode without downloading MP3s?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'EZ2Listen synthesizes Brown Noise, Pink Noise, Cabin Flight, Soft Rain, and Ocean Waves directly in your browser using the Web Audio API—consuming 0 MB of storage or cellular roaming data.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I blend multiple sleep sounds and set a sleep timer?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Open the Multi-Layer Soundscape Mixer to blend up to 3 layers (such as Hostel Dorm Shield or Red-Eye Flight Cabin) and set a Sleep Timer with a smooth 10-second fade-out.',
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-airplane-mode" data={jsonLd} />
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
              href="/?install=1"
              className="text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              Pre-Flight PWA Check
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Plane className="h-3.5 w-3.5" />
              <span>Airplane Mode Ready · 0 MB Bandwidth</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Offline Sleep Sounds for Flights, Trains & Hostel Dorms
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Install EZ2Listen before boarding, run the 1-second Airplane Mode Readiness Check, and
              blend Brown Noise, Pink Noise, and Cabin Mask with zero Wi-Fi and zero ads.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/?mix=cabin-flight:85,brown-noise:40&install=1"
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Plane className="h-4 w-4" />
                <span>Load Red-Eye Flight Cabin Mix + Install</span>
              </Link>
              <Link
                href="/?mix=brown-noise:80,pink-noise:45"
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Moon className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Load Hostel Dorm Shield Mix</span>
              </Link>
            </div>
          </section>

          <section className="apple-glass-card mt-6 grid gap-4 rounded-3xl p-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <WifiOff className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                Zero Roaming Data
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Real-time Web Audio synthesis means non-repeating ambient noise at 0 MB per hour.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <Layers className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                3-Layer Sound Mixer
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Layer soft rain, fireplace crackle, and brown noise with shareable <code>?mix=</code>{' '}
                links.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
              <Moon className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                10-Second Gentle Fade
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Sleep Timer fades out smoothly over 10 seconds so silence never jolts you awake.
              </p>
            </div>
          </section>
        </main>

        <SiteBrandFooter locale="en" />
      </div>
    </I18nProvider>
  );
}
