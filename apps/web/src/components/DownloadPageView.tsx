import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileCheck2,
  HardDrive,
  Headphones,
  Keyboard,
  Laptop,
  Radio,
  Rewind,
  Shield,
  Sliders,
  Smartphone,
  Tv,
  WifiOff,
} from 'lucide-react';
import { publicPath, type Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import type { DownloadFeatureKey } from '../lib/i18n/types';
import { DownloadPwaInstallTrigger } from './DownloadPwaInstallTrigger';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SiteBrandFooter } from './SiteBrandFooter';
import { ThemeToggle } from './ThemeToggle';
import { BrandLogo } from './BrandLogo';

const GITHUB_REPO_URL = 'https://github.com/wilhelm-create/EZ2Listen';
const WIN_SETUP_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.2.0-x64.exe';
const WIN_PORTABLE_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.2.0-x64.exe';
const WIN_SHA256_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/SHA256SUMS.txt';

const DESKTOP_FEATURE_ENTRIES: readonly {
  key: DownloadFeatureKey;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'micaUi', icon: Cpu },
  { key: 'streamProxy', icon: Shield },
  { key: 'hiResFlac', icon: Radio },
  { key: 'parametricEq', icon: Sliders },
  { key: 'liveDvr', icon: Rewind },
  { key: 'clipRecorder', icon: HardDrive },
  { key: 'systemTray', icon: Keyboard },
  { key: 'obsExport', icon: Tv },
];

export interface DownloadPageViewProps {
  locale: Locale;
  beforeFooter?: React.ReactNode;
}

export function DownloadPageView({
  locale,
  beforeFooter,
}: DownloadPageViewProps): React.ReactElement {
  const dict = getDictionary(locale);
  const dp = dict.downloadPage;
  const homeHref = publicPath(locale, '');
  const privacyHref = publicPath(locale, '/privacy');

  return (
    <div className="ez-pastel-canvas min-h-screen text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{dict.common.backToRadio}</span>
            </Link>
            <span className="h-4 w-px bg-slate-300/70 dark:bg-white/15" aria-hidden="true" />
            <Link href={homeHref} className="inline-flex items-center">
              <BrandLogo
                size="sm"
                showWordmark
                wordmarkClassName="text-sm font-bold tracking-tight text-slate-900 dark:text-white"
              />
            </Link>
          </div>
          <nav className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
            <Link href={privacyHref} className="transition hover:text-slate-900 dark:hover:text-white">
              {dict.common.navPrivacy}
            </Link>
            <LanguageSwitcher pagePath="/download" locale={locale} />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <section className="apple-glass relative overflow-hidden rounded-3xl p-7 sm:p-11">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
              <Headphones className="h-3.5 w-3.5" />
              {dp.heroBadge}
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              {dp.heroTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {dp.heroDescPart1}{' '}
              <code className="rounded-lg bg-white/80 px-1.5 py-0.5 text-sm font-semibold text-[#3b6df6] dark:bg-slate-900/70 dark:text-sky-400">
                EZ2Listen.exe
              </code>{' '}
              {dp.heroDescPart2}{' '}
              <code className="rounded-lg bg-white/80 px-1.5 py-0.5 text-sm font-semibold text-[#3b6df6] dark:bg-slate-900/70 dark:text-sky-400">
                127.0.0.1
              </code>{' '}
              {dp.heroDescPart3}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={WIN_SETUP_URL}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#3b6df6] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Download className="h-4 w-4" />
                <span>{dp.downloadWinCta}</span>
              </a>
              <DownloadPwaInstallTrigger />
              <Link
                href={homeHref}
                className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                <span>{dp.openWebRadio}</span>
              </Link>
            </div>
          </div>
        </section>

        <section aria-label={dp.platformsAria} className="mt-8 grid gap-5 md:grid-cols-3">
          <article className="apple-glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-[#3b6df6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                {dp.iosBadge}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{dp.iosTitle}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dp.iosDescPrefix} <strong className="text-slate-900 dark:text-white">ez2listen.com</strong>{' '}
              {dp.iosDescInSafari} <strong className="text-slate-900 dark:text-white">{dp.iosDescShare}</strong> →{' '}
              <strong className="text-slate-900 dark:text-white">{dp.iosDescAddToHome}</strong>
              {dp.iosDescSuffix}
            </p>
          </article>

          <article className="apple-glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                <WifiOff className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                {dp.androidBadge}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{dp.androidTitle}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dp.androidDescPrefix}{' '}
              <strong className="text-slate-900 dark:text-white">{dp.androidDescInstallApp}</strong>{' '}
              {dp.androidDescSuffix}
            </p>
          </article>

          <article className="apple-glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-500 dark:text-rose-400">
                <Laptop className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                {dp.desktopWebBadge}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{dp.desktopWebTitle}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dp.desktopWebDesc}
            </p>
          </article>
        </section>

        <section id="install-packages" className="apple-glass-card mt-8 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{dp.packagesHeading}</h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {dp.packagesSubtitle}
              </p>
            </div>
            <a
              href={WIN_SHA256_URL}
              rel="noopener noreferrer"
              className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-400 dark:hover:bg-slate-800/80"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>{dp.verifySha256}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-900/60">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{dp.installerTitle}</span>
                  <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-xs font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                    {dp.installerBadge}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {dp.installerDesc}
                </p>
                <p className="mt-3 font-mono text-xs text-slate-700 dark:text-slate-300">EZ2Listen-Setup-1.2.0-x64.exe</p>
              </div>
              <div className="mt-4">
                <a
                  href={WIN_SETUP_URL}
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
                >
                  <Download className="h-4 w-4" />
                  <span>{dp.installerCta}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-900/60">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{dp.portableTitle}</span>
                  <span className="rounded-full bg-indigo-500/12 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                    {dp.portableBadge}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {dp.portableDesc}
                </p>
                <p className="mt-3 font-mono text-xs text-slate-700 dark:text-slate-300">EZ2Listen-Portable-1.2.0-x64.exe</p>
              </div>
              <div className="mt-4">
                <a
                  href={WIN_PORTABLE_URL}
                  rel="noopener noreferrer"
                  className="apple-glass-pill inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
                >
                  <Download className="h-4 w-4" />
                  <span>{dp.portableCta}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label={dp.ossAria}
          className="apple-glass mt-8 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                <Code2 className="h-3.5 w-3.5" />
                {dp.ossBadge}
              </span>
              <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                {dp.ossTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {dp.ossDescPrefix}{' '}
                <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs font-semibold text-[#3b6df6] dark:bg-slate-900/70 dark:text-sky-400">
                  SHA256SUMS.txt
                </code>{' '}
                {dp.ossDescSuffix}
              </p>
            </div>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              <Code2 className="h-4 w-4" />
              <span>{dp.ossCta}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section aria-label={dp.featuresAria} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESKTOP_FEATURE_ENTRIES.map(({ key, icon: Icon }) => {
            const feature = dp.features[key];
            return (
              <article
                key={key}
                className="apple-glass-card flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{feature.description}</p>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {beforeFooter}

      <SiteBrandFooter locale={locale} />
    </div>
  );
}
