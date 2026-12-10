import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  Bell,
  Brain,
  ChevronDown,
  Clock,
  Headphones,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Timer,
  Volume2,
} from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import {
  FOCUS_POMODORO_CANONICAL_URL,
  FOCUS_POMODORO_FAQ_ITEMS,
  FOCUS_POMODORO_HOW_TO_STEPS,
  buildFocusPomodoroJsonLd,
} from '../../lib/seo/json-ld';

interface FocusPresetCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

const FOCUS_PRESET_CARDS: readonly FocusPresetCard[] = [
  {
    id: 'classic-40hz-rain',
    badge: '25/5 Classic · Default Profile',
    title: '40Hz Binaural + Soft Rain',
    description:
      'Ducks zero-ad radio to 82% and layers 40Hz gamma entrainment with soft rain during focus, then chimes a Tibetan bowl and restores full radio on break.',
    href: '/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:35',
    ctaLabel: 'Launch 25/5 + 40Hz Rain',
  },
  {
    id: 'deep-40hz-pink',
    badge: '50/10 Deep Work · Acoustic Mask',
    title: '40Hz + Pink Noise Study',
    description:
      'Extended 50-minute coding or writing block pairing 40Hz binaural focus waves with balanced pink noise to mask sudden room transients.',
    href: '/?pomodoro=50-10&overlay=binaural-40hz:65,pink-noise:35',
    ctaLabel: 'Launch 50/10 + 40Hz Pink',
  },
  {
    id: 'sprint-brown-rain',
    badge: '15/3 Rapid Sprint · Warm Mask',
    title: 'Brown Noise + Soft Rain',
    description:
      'Low-frequency brown noise and gentle forest rain for fast 15-minute inbox, reading, and review sprints with smooth break restoration.',
    href: '/?pomodoro=15-3&overlay=brown-noise:70,soft-rain:40',
    ctaLabel: 'Launch 15/3 + Brown Rain',
  },
  {
    id: 'offline-lofi-rhodes',
    badge: '50/10 · 0 MB Offline Rhodes',
    title: 'Lo-Fi Rhodes Study (0 MB)',
    description:
      '100% offline Web Audio generative Rhodes electric piano chords for airplane mode, trains, and zero-bandwidth deep work.',
    href: '/?pomodoro=50-10&mix=gen-lofi-rhodes:70',
    ctaLabel: 'Launch 0-MB Lo-Fi Rhodes',
  },
];

export function generateMetadata(): Metadata {
  return {
    title: 'Focus Pomodoro Radio & 40Hz Binaural Study Audio | EZ2Listen',
    description:
      'Free Focus Pomodoro Audio Timer with smooth radio ducking, selectable 40Hz binaural & rain soundscapes, break volume restoration, and offline Tibetan singing bowl chimes.',
    alternates: { canonical: FOCUS_POMODORO_CANONICAL_URL },
    openGraph: {
      type: 'website',
      url: FOCUS_POMODORO_CANONICAL_URL,
      title: 'Focus Pomodoro Radio & 40Hz Binaural Study Audio | EZ2Listen',
      description:
        'Integrated Focus Pomodoro timer with smooth Web Audio transitions, selectable 40Hz binaural study beds, and zero-ad world radio.',
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Focus Pomodoro Radio & 40Hz Binaural Study Audio | EZ2Listen',
      description:
        'Run 25/5 or 50/10 study blocks with automatic radio ducking, 40Hz binaural soundscapes, and offline Tibetan singing bowl transitions.',
      images: ['/opengraph-image'],
    },
    robots: { index: true, follow: true },
  };
}

export default function FocusPomodoroRadioPage(): React.ReactElement {
  const jsonLd = buildFocusPomodoroJsonLd();

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-focus-pomodoro" data={jsonLd} />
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
              href="/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:35"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              <Timer className="h-3.5 w-3.5 shrink-0" />
              <span>Open Focus Timer</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Hero + AEO Direct Answer Summary */}
          <section className="apple-glass-card rounded-3xl p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Headphones className="h-3.5 w-3.5" />
              <span>Focus Pomodoro Audio · Smooth Gain Ramps · 0 MB Offline</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Focus Pomodoro Radio &amp; 40Hz Binaural Study Audio
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              EZ2Listen Focus Pomodoro combines a 25/5, 50/10, or custom study timer with smooth
              audio transitions. During focus blocks, live zero-ad radio gently ducks while your
              chosen 40Hz binaural or rain soundscape layers in. On breaks, a 2.5-second offline
              Tibetan singing bowl chimes and full radio clarity restores.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:35"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start 25/5 + 40Hz Rain</span>
              </Link>
              <Link
                href="/?pomodoro=50-10&overlay=binaural-40hz:65,pink-noise:35"
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Sparkles className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Start 50/10 Deep Work</span>
              </Link>
            </div>
          </section>

          {/* One-Tap Preset Deep-Link Cards */}
          <section id="presets" aria-labelledby="focus-presets-heading" className="mt-8">
            <div className="mb-4 px-1">
              <h2
                id="focus-presets-heading"
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
              >
                One-Tap Focus Pomodoro Audio Presets
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Launch any interval and procedural focus soundscape in one tap—zero ads, zero
                accounts, and instant offline synthesis.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {FOCUS_PRESET_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="apple-glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                      <Clock className="h-3 w-3" />
                      <span>{card.badge}</span>
                    </span>
                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5">
                    <Link
                      href={card.href}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#3b6df6] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6] sm:w-auto sm:rounded-full sm:px-5"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{card.ctaLabel}</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Acoustic Science & Smooth Transitions */}
          <section
            id="science"
            aria-labelledby="focus-science-heading"
            className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8"
          >
            <h2
              id="focus-science-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Acoustic Science &amp; Smooth Audio Transitions
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Brain className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  40Hz Gamma &amp; Noise Masking
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Switch between 40Hz Binaural + Soft Rain, Pink Noise, Brown Noise, Lo-Fi Rhodes,
                  and Alpine Creek to mask distractions cleanly.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Volume2 className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Click-Free Gain Ramps
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Web Audio target ramps smoothly duck radio streams to 82% on focus start and
                  restore 100% clarity when breaks begin.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Bell className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Offline Singing Bowl Bell
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Synthesizes a warm 2.5-second Tibetan singing bowl harmonic chime locally via Web
                  Audio with zero jarring alarms.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Zero-CORS Independent Overlay
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Procedural soundscapes run in an independent Web Audio graph beneath any live
                    radio stream without CORS interference.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    100% Zero Commercials
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Every curated station and procedural study bed is ad-free, keeping your working
                    memory unbroken through 4-cycle sessions.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* HowTo Workflow */}
          <section className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              How Integrated Focus Pomodoro Audio Works
            </h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {FOCUS_POMODORO_HOW_TO_STEPS.map((step, index) => (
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
            aria-labelledby="focus-faq-heading"
            className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8"
          >
            <h2
              id="focus-faq-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-2.5">
              {FOCUS_POMODORO_FAQ_ITEMS.map((item) => (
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
