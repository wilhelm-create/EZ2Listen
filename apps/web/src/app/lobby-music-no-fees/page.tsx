import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SOUNDSCAPE_CONFIGS } from '@ez2listen/core';
import { AlertCircle, ArrowLeft, Monitor, Play, ShieldCheck } from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import { SITE_BASE_URL } from '../../lib/i18n/locales';

const CANONICAL_URL = `${SITE_BASE_URL}/lobby-music-no-fees`;

export const metadata: Metadata = {
  title: 'Royalty-Free Lobby & Reception Ambient Audio (Zero PRO / UCMR-ADA Fees)',
  description:
    'Play 100% procedural Web Audio soundscapes in hotel lobbies, hostels, cafes, and receptions with zero copyrighted recordings and zero UCMR-ADA, ASCAP, BMI, PRS, or GEMA fees.',
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: 'website',
    url: CANONICAL_URL,
    title: 'Royalty-Free Lobby & Reception Ambient Audio | EZ2Listen',
    description:
      'Strictly locked procedural Web Audio soundscapes for commercial lobbies, receptions, and guest spaces.',
    images: ['/opengraph-image'],
  },
  robots: { index: true, follow: true },
};

export default function LobbyMusicNoFeesPage(): React.ReactElement {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'EZ2Listen Lobby-Safe Reception Mode',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web, Windows 11, macOS, iOS, Android',
        isAccessibleForFree: true,
        url: `${SITE_BASE_URL}/?preset=lobby-safe`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Why are EZ2Listen procedural soundscapes exempt from UCMR-ADA / PRO fees?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'In lobby-safe mode (?preset=lobby-safe), EZ2Listen synthesizes pure algorithmic soundscapes (Brown Noise, Pink Noise, Mountain Creek, Soft Rain, Ocean Waves, Warm Fireplace, Cabin Mask, 40Hz Focus) mathematically in real time with zero copyrighted recordings or performing rights repertoire.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are third-party live radio stations covered by the lobby-safe exemption?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Third-party live radio broadcasts contain copyrighted music and may require local public performance licenses (e.g., UCMR-ADA, CREDIDAM, UPFR, ASCAP, BMI, PRS, GEMA) if played in public commercial spaces. Use ?preset=lobby-safe or ez2listen://lobby to lock playback exclusively to procedural soundscapes.',
            },
          },
        ],
      },
    ],
  };

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-lobby-no-fees" data={jsonLd} />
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
              href="/?preset=lobby-safe"
              className="text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              Launch Lobby-Safe Mode
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <section className="apple-glass-card rounded-3xl p-7 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100% Royalty-Free · Zero UCMR-ADA / PRO Risk</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Lobby & Reception Ambient Audio Without Music Licensing Fees
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Run calming nature and acoustic noise soundscapes in your hostel reception, hotel
              lobby, coworking lounge, or café with zero copyrighted tracks, zero ads, and zero
              monthly subscription.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/?preset=lobby-safe"
                className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Locked Lobby-Safe Player</span>
              </Link>
              <Link
                href="/embed?preset=lobby-safe&mode=kiosk&theme=dark"
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Monitor className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Open Reception Kiosk Embed</span>
              </Link>
            </div>
          </section>

          {/* Explicit PRO Legal Disclaimer */}
          <section className="apple-glass-card mt-6 rounded-3xl border border-amber-500/30 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Important Public Performance & PRO Legal Disclaimer
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                  Only EZ2Listen&apos;s 21 mathematical procedural soundscapes (<code>lobbySafe: true</code>)
                  are 100% free of copyrighted sound recordings and performing rights organization
                  (PRO) repertoire such as UCMR-ADA, CREDIDAM, UPFR, ASCAP, BMI, PRS, GEMA, or
                  SACEM. Third-party live internet radio stations in the general directory broadcast
                  copyrighted music owned by third parties and may require local public-performance
                  licenses if played in commercial public spaces. Always use{' '}
                  <code>/?preset=lobby-safe</code>, <code>/embed?preset=lobby-safe</code>, or{' '}
                  <code>ez2listen://lobby</code> on reception PCs to strictly lock playback to
                  royalty-free procedural soundscapes. This information is technical guidance and
                  does not constitute formal legal advice.
                </p>
              </div>
            </div>
          </section>

          <section className="apple-glass-card mt-6 rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              21 Strictly Lobby-Safe Procedural Music &amp; Soundscapes
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SOUNDSCAPE_CONFIGS.map((sc) => (
                <Link
                  key={sc.id}
                  href={`/soundscapes/${sc.id}`}
                  className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 transition hover:bg-white dark:border-white/10 dark:bg-slate-900/65"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{sc.name}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {sc.description}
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
