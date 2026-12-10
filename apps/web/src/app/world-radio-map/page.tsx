import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { WORLD_RADIO_HUBS, type WorldHubRegion } from '@ez2listen/core';
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  Compass,
  Globe,
  MapPin,
  Play,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import {
  WORLD_RADIO_MAP_CANONICAL_URL,
  WORLD_RADIO_MAP_FAQ_ITEMS,
  WORLD_RADIO_MAP_HOW_TO_STEPS,
  buildWorldRadioMapJsonLd,
} from '../../lib/seo/json-ld';

const REGION_LABELS: Record<WorldHubRegion, string> = {
  americas: 'Americas',
  europe: 'Europe',
  'africa-mideast': 'Africa & Mid-East',
  'asia-pacific': 'Asia-Pacific',
};

export function generateMetadata(): Metadata {
  return {
    title: 'Interactive Day/Night World Radio Map (Live Local Time) | EZ2Listen',
    description:
      'Explore live zero-ad world radio hubs across the solar day/night terminator with real-time HH:MM local city clocks, lossless FLAC streams, and zero external map tiles.',
    alternates: { canonical: WORLD_RADIO_MAP_CANONICAL_URL },
    openGraph: {
      type: 'website',
      url: WORLD_RADIO_MAP_CANONICAL_URL,
      title: 'Interactive Day/Night World Radio Map (Live Local Time) | EZ2Listen',
      description:
        'Live solar terminator world radio map with 22 global city hubs, real-time local clocks, and one-tap zero-ad radio playback.',
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Interactive Day/Night World Radio Map (Live Local Time) | EZ2Listen',
      description:
        'Follow sunlight and midnight across 22 global radio hubs with pure inline SVG solar math and zero external map tiles.',
      images: ['/opengraph-image'],
    },
    robots: { index: true, follow: true },
  };
}

export default function WorldRadioMapPage(): React.ReactElement {
  const jsonLd = buildWorldRadioMapJsonLd();

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-world-radio-map" data={jsonLd} />
      <div className="ez-pastel-canvas min-h-screen overflow-x-hidden text-slate-900 dark:text-slate-100">
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Back to Web Player</span>
            </Link>
            <Link
              href="/?worldmap=1"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>Open Live World Map</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Hero + 40-60 word AEO Direct Answer Summary */}
          <section className="apple-glass-card rounded-3xl p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Globe className="h-3.5 w-3.5" />
              <span>Live Solar Terminator · Real-Time Local Clocks · 0 External Tiles</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Interactive Day/Night World Radio Map (Local Time)
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              The EZ2Listen Interactive Day/Night World Radio Map plots Earth’s real-time solar
              terminator across {WORLD_RADIO_HUBS.length} global music hubs using pure local
              astronomy math and inline SVG. See where it is morning, twilight, or midnight with
              live HH:MM local city clocks, then tune into verified zero-ad and lossless FLAC
              streams in one tap—with zero external map tiles or tracking.
            </p>

            <ul className="mt-4 grid gap-2 text-xs text-slate-700 dark:text-slate-200 sm:grid-cols-2 sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b6df6] dark:bg-sky-400" />
                <span>Pure local NOAA solar terminator &amp; subsolar math with 0 external map tile requests.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b6df6] dark:bg-sky-400" />
                <span>{WORLD_RADIO_HUBS.length} global radio hubs with live IANA HH:MM local clocks &amp; UTC time-scrub preview.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b6df6] dark:bg-sky-400" />
                <span>One-tap playback of verified zero-ad public radio &amp; lossless FLAC streams.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b6df6] dark:bg-sky-400" />
                <span>Direct hub deep-links (/?worldmap=tokyo) and full Commercial Lobby-Safe mode support.</span>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/?worldmap=1"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Interactive World Map</span>
              </Link>
              <Link
                href="/?worldmap=tokyo"
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Compass className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Jump to Tokyo Hub</span>
              </Link>
            </div>
          </section>

          {/* Global Radio Hub Preview Cards */}
          <section id="hubs" aria-labelledby="world-map-hubs-heading" className="mt-8">
            <div className="mb-4 px-1">
              <h2
                id="world-map-hubs-heading"
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
              >
                {WORLD_RADIO_HUBS.length} Global Radio Hubs by Region &amp; Time Zone
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Tap any city hub to open the live solar map pre-selected on that time zone and
                stream its curated zero-ad stations.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WORLD_RADIO_HUBS.map((hub) => (
                <div
                  key={hub.id}
                  className="apple-glass-card flex flex-col justify-between rounded-3xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                        <MapPin className="h-3 w-3" />
                        <span>{REGION_LABELS[hub.region]}</span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {hub.countryCode}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {hub.city}, {hub.country}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {hub.tagline}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>{hub.ianaTimeZone}</span>
                    </p>
                  </div>

                  <div className="mt-4">
                    <Link
                      href={`/?worldmap=${hub.id}`}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6] sm:rounded-full"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Open {hub.city} on Map</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Solar Astronomy & Privacy Highlights */}
          <section
            id="how-it-works"
            aria-labelledby="world-map-science-heading"
            className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8"
          >
            <h2
              id="world-map-science-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Pure Solar Math &amp; Privacy-First Design
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Sun className="h-5 w-5 text-amber-500" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Real-Time Solar Terminator
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Computes solar declination, equation of time, and subsolar coordinates across
                  equinoxes and solstices locally in TypeScript.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Clock className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Live HH:MM Local Clocks
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Match your mood to distant time zones—stream sunrise jazz in Sydney or midnight
                  ambient in Tokyo while seeing each city’s exact local time.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <ShieldCheck className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Zero External Map Tiles
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Rendered as a crisp inline SVG vector globe with zero third-party map API calls,
                  zero tile tracking, and instant mobile responsiveness.
                </p>
              </div>
            </div>
          </section>

          {/* HowTo Workflow */}
          <section className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              How the Day/Night World Radio Map Works
            </h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {WORLD_RADIO_MAP_HOW_TO_STEPS.map((step, index) => (
                <li
                  key={step.name}
                  className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#3b6df6]/12 text-xs font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                    {index + 1}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    {step.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQ Accordion */}
          <section
            id="faq"
            aria-labelledby="world-map-faq-heading"
            className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8"
          >
            <h2
              id="world-map-faq-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-2.5">
              {WORLD_RADIO_MAP_FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-slate-900/10 bg-white/75 px-4 py-3 dark:border-white/10 dark:bg-slate-900/65"
                >
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-900 dark:text-white">
                    <span>{item.question}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-1 pt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <SiteBrandFooter locale="en" />
      </div>
    </I18nProvider>
  );
}
