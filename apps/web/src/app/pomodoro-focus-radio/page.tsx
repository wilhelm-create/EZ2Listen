import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  Bell,
  Brain,
  ChevronDown,
  Clock,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Timer,
  WifiOff,
} from 'lucide-react';
import { JsonLdScript } from '../../components/JsonLdScript';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { I18nProvider } from '../../lib/i18n/context';
import { SITE_BASE_URL } from '../../lib/i18n/locales';

const CANONICAL_URL = `${SITE_BASE_URL}/pomodoro-focus-radio`;

interface FocusPresetLaunchCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

const PRESET_LAUNCH_CARDS: readonly FocusPresetLaunchCard[] = [
  {
    id: 'classic-25-5',
    badge: '25 min Focus · 5 min Break',
    title: 'Classic 25/5 + 40Hz & Soft Rain',
    description:
      'Pairs any zero-ad radio station with a 40Hz Binaural Focus and Soft Rain overlay that automatically eases down on break.',
    href: '/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40',
    ctaLabel: 'Launch 25/5 Focus Radio',
  },
  {
    id: 'deep-50-10',
    badge: '50 min Deep Work · 10 min Break',
    title: 'Deep Work 50/10 + 40Hz Gamma Layer',
    description:
      'Extended engineering, writing, and study block with continuous 40Hz gamma entrainment and warm singing bowl transitions.',
    href: '/?pomodoro=50-10&overlay=binaural-40hz:65',
    ctaLabel: 'Launch 50/10 Deep Work',
  },
  {
    id: 'sprint-15-3',
    badge: '15 min Sprint · 3 min Break',
    title: 'Rapid Sprint 15/3 + Rain & Pink Noise',
    description:
      'Fast-momentum focus intervals ideal for inbox triage, code reviews, and quick study drills without ad distractions.',
    href: '/?pomodoro=15-3&overlay=soft-rain:45,pink-noise:35',
    ctaLabel: 'Launch 15/3 Sprint',
  },
  {
    id: 'offline-0mb',
    badge: '100% Offline · 0 MB Data',
    title: 'Airplane-Mode 50/10 Procedural Mix',
    description:
      'Zero network traffic: pure Web Audio 40Hz Focus + Pink Noise synthesis with offline Tibetan singing bowl bell chimes.',
    href: '/?pomodoro=50-10&mix=binaural-40hz:65,pink-noise:35',
    ctaLabel: 'Launch 0-MB Offline Focus',
  },
];

const HOW_TO_STEPS: readonly {
  name: string;
  text: string;
  url: string;
}[] = [
  {
    name: 'Select a Pomodoro Interval Preset',
    text: 'Open the Focus Pomodoro Timer or launch a deep-link preset such as Classic 25/5, Deep Work 50/10, Sprint 15/3, or a custom 1–180 minute focus interval.',
    url: `${CANONICAL_URL}#presets`,
  },
  {
    name: 'Pair Zero-Ad Radio with 40Hz Binaural Ambience',
    text: 'Choose a commercial-free world stream (such as Radio Paradise FLAC, SomaFM Drone Zone, or France Musique) while Smart Audio Automation layers 40Hz Binaural Focus + Soft Rain underneath.',
    url: `${SITE_BASE_URL}/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40`,
  },
  {
    name: 'Transition Effortlessly with Tibetan Singing Bowl Chimes',
    text: 'When the focus block completes, a gentle 2.5-second offline Web Audio singing bowl harmonic bell chimes, radio volume restores, and the focus overlay eases down for your break.',
    url: `${CANONICAL_URL}#science`,
  },
  {
    name: 'Recharge on Every 4th Cycle Long Break',
    text: 'Complete four consecutive focus cycles to automatically unlock an extended 15–20 minute restorative long break with zero harsh alarms or commercial interruptions.',
    url: `${CANONICAL_URL}#faq`,
  },
];

const FAQ_ITEMS: readonly {
  question: string;
  answer: string;
}[] = [
  {
    question: 'Why does commercial-free radio improve Pomodoro deep work?',
    answer:
      'Sudden spoken commercials and jarring ad jingles trigger involuntary auditory attention capture, breaking cognitive flow mid-sprint. EZ2Listen curates 133+ verified zero-ad and public-service streams alongside 0-MB procedural soundscapes so your 25-minute or 50-minute focus block is never interrupted.',
  },
  {
    question: 'How does the 40Hz Binaural + Soft Rain focus automation work?',
    answer:
      'During each Focus phase, EZ2Listen can automatically blend a real-time Web Audio 40Hz gamma binaural beat and soft rain mask beneath your chosen radio stream while subtly ducking stream volume. When a Short Break or Long Break begins, the overlay eases down and radio volume restores smoothly.',
  },
  {
    question: 'Do the Pomodoro timer and Tibetan singing bowl chimes work offline?',
    answer:
      'Yes. Both the Focus Pomodoro state machine and the 2.5-second Tibetan singing bowl harmonic bell are synthesized locally in your browser using the Web Audio API, consuming 0 MB of bandwidth and working 100% offline in Airplane Mode.',
  },
  {
    question: 'Can I bookmark or share a direct Pomodoro Focus Radio link?',
    answer:
      'Yes. Append ?pomodoro=25-5, ?pomodoro=50-10, ?pomodoro=15-3, or any custom ?pomodoro=45-10 duration to ez2listen.com—optionally combined with ?station= and ?overlay=binaural-40hz:60,soft-rain:40—to launch your exact focus workspace in one tap.',
  },
];

export function generateMetadata(): Metadata {
  return {
    title: 'Pomodoro Focus Radio Timer + 40Hz Binaural Audio (Zero Ads)',
    description:
      'Free zero-ad Pomodoro Focus Radio timer (25/5, 50/10, 15/3 & custom) with automatic 40Hz binaural + rain ambience layering, lossless FLAC streams, and gentle offline Tibetan singing bowl chimes.',
    alternates: { canonical: CANONICAL_URL },
    openGraph: {
      type: 'website',
      url: CANONICAL_URL,
      title: 'Pomodoro Focus Radio Timer + 40Hz Binaural Audio | EZ2Listen',
      description:
        'Combine 25/5 and 50/10 Pomodoro intervals with commercial-free world radio, 40Hz binaural focus layers, and gentle offline singing bowl transitions.',
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Pomodoro Focus Radio Timer + 40Hz Binaural Audio | EZ2Listen',
      description:
        'Zero-ad Pomodoro audio timer with 40Hz binaural + soft rain automation and 0-MB offline Web Audio singing bowl chimes.',
      images: ['/opengraph-image'],
    },
    robots: { index: true, follow: true },
  };
}

export function buildPomodoroFocusJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${CANONICAL_URL}#webapp`,
        name: 'EZ2Listen Pomodoro Focus Radio Timer',
        url: CANONICAL_URL,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web, iOS, Android, macOS, Windows 11',
        isAccessibleForFree: true,
        inLanguage: 'en',
        description:
          'Integrated Pomodoro Focus Audio Timer pairing zero-ad world radio, automatic 40Hz binaural + soft rain ambience overlays, and 100% offline Web Audio Tibetan singing bowl phase chimes.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${CANONICAL_URL}#howto`,
        name: 'How to Run a 25/5 Pomodoro Focus Radio + 40Hz Binaural Session',
        description:
          'Set up a distraction-free 25/5 or 50/10 deep-work audio workflow combining zero-ad radio, 40Hz binaural focus overlays, and gentle singing bowl break transitions.',
        totalTime: 'PT30M',
        step: HOW_TO_STEPS.map((item, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: item.name,
          text: item.text,
          url: item.url,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${CANONICAL_URL}#faq`,
        mainEntity: FAQ_ITEMS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'EZ2Listen Web Player',
            item: SITE_BASE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Pomodoro Focus Radio Timer',
            item: CANONICAL_URL,
          },
        ],
      },
    ],
  };
}

export default function PomodoroFocusRadioPage(): React.ReactElement {
  const jsonLd = buildPomodoroFocusJsonLd();

  return (
    <I18nProvider locale="en">
      <JsonLdScript id="ez2listen-jsonld-pomodoro-focus" data={jsonLd} />
      <div className="ez-pastel-canvas min-h-screen text-slate-900 dark:text-slate-100">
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
              href="/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#3b6df6] hover:underline dark:text-sky-400"
            >
              <Timer className="h-3.5 w-3.5 shrink-0" />
              <span>Open 25/5 Timer</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Hero Section */}
          <section className="apple-glass-card rounded-3xl p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              <Timer className="h-3.5 w-3.5" />
              <span>Zero-Ad Deep Work · 40Hz Binaural + Singing Bowl Chimes</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Pomodoro Focus Radio Timer with Automatic 40Hz Binaural Ambience
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Run distraction-free 25/5, 50/10, or 15/3 focus sprints paired with 133+ commercial-free
              world radio streams. Smart Audio Automation layers 40Hz gamma focus waves and soft rain
              during work blocks, then chimes a warm 2.5-second offline Tibetan singing bowl bell and
              eases the overlay down when your break begins.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start 25/5 Classic Focus + 40Hz</span>
              </Link>
              <Link
                href="/?pomodoro=50-10&overlay=binaural-40hz:65"
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
              >
                <Sparkles className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Start 50/10 Deep Work</span>
              </Link>
            </div>
          </section>

          {/* One-Tap Preset Launch Cards */}
          <section id="presets" aria-labelledby="presets-heading" className="mt-8">
            <div className="mb-4 px-1">
              <h2
                id="presets-heading"
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
              >
                One-Tap Pomodoro Audio Workspace Presets
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Each preset preloads the countdown interval and procedural Web Audio focus bed— zero
                accounts, zero ads, and 100% free.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {PRESET_LAUNCH_CARDS.map((card) => (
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

          {/* Acoustic Science & Zero-Ad Focus Benefits */}
          <section
            id="science"
            aria-labelledby="science-heading"
            className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8"
          >
            <h2
              id="science-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Acoustic Science Built for Sustained Cognitive Flow
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Brain className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  40Hz Gamma + Acoustic Masking
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Synthesizes subtle 40Hz binaural waves paired with non-repeating soft rain to mask
                  sudden office chatter and keyboard transients.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <ShieldCheck className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  100% Zero Audio Commercials
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Spoken ads shatter working memory. Stream lossless FLAC and curated public radio
                  with zero ad breaks and zero behavioral tracking.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Bell className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  Non-Jarring Singing Bowl Chimes
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Replaces startling buzzer alarms with a warm 2.5-second Tibetan singing bowl
                  harmonic bell synthesized 100% offline via Web Audio.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Automatic Phase Volume Ducking
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Gently tucks radio volume beneath your focus ambience while working, then eases
                    the overlay down and restores full music clarity during breaks.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
                <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    0-MB Airplane-Mode Ready
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Studying on a flight or train? Pair the Pomodoro timer with any of 21 procedural
                    offline soundscapes and generative music beds at 0 MB per hour.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* HowTo Workflow Section */}
          <section className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              How the 25/5 Focus Radio + 40Hz Workflow Works
            </h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {HOW_TO_STEPS.map((step, index) => (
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
          <section id="faq" aria-labelledby="faq-heading" className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8">
            <h2
              id="faq-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-2.5">
              {FAQ_ITEMS.map((item) => (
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
