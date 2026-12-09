import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart3, Building2, Info, Lock, Mail, Shield } from 'lucide-react';
import { ez2stayUrl, publicPath, type Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SiteBrandFooter } from './SiteBrandFooter';
import { ThemeToggle } from './ThemeToggle';
import { BrandLogo } from './BrandLogo';

export interface PrivacyPageViewProps {
  locale: Locale;
}

export function PrivacyPageView({ locale }: PrivacyPageViewProps): React.ReactElement {
  const dict = getDictionary(locale);
  const pp = dict.privacyPage;
  const homeHref = publicPath(locale, '');
  const downloadHref = publicPath(locale, '/download');
  const stayUrl = ez2stayUrl(locale);

  return (
    <div className="ez-pastel-canvas min-h-screen text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 px-4 py-3.5 sm:px-6">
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
            <Link href={downloadHref} className="transition hover:text-slate-900 dark:hover:text-white">
              {dict.common.navDownload}
            </Link>
            <LanguageSwitcher pagePath="/privacy" locale={locale} />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="apple-glass rounded-3xl p-7 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
            <Shield className="h-3.5 w-3.5" />
            {pp.badge}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {pp.heading}
          </h1>

          {pp.bindingLanguageNote ? (
            <div
              role="note"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#3b6df6]/25 bg-blue-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-sky-400/25 dark:bg-sky-950/35 dark:text-slate-200"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <p>{pp.bindingLanguageNote}</p>
            </div>
          ) : null}

          <section className="mt-8 space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Lock className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>{pp.storageHeading}</span>
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.storageP1Part1}{' '}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">localStorage</code>{' '}
                {pp.storageP1Part2}
              </p>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.storageP2Part1}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">openid email profile</code>
                {pp.storageP2Part2}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">drive.appdata</code>
                {pp.storageP2Part3}{' '}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">ez2listen-profile-v1.json</code>{' '}
                {pp.storageP2Part4}{' '}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">HttpOnly</code>{' '}
                {pp.storageP2Part5}
              </p>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                {pp.storageP3}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {pp.hospitalityHeading}
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.hospitalityP1Part1}{' '}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">/embed</code>{' '}
                {pp.hospitalityP1Part2}{' '}
                <a
                  href={stayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#3b6df6] underline decoration-[#3b6df6]/30 underline-offset-4 hover:text-[#2b5ce6] dark:text-sky-400 dark:hover:text-sky-300"
                >
                  ez2stay.com
                </a>
                {pp.hospitalityP1Part3}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {pp.streamsHeading}
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.streamsP1Part1}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">preset=lobby-safe</code>
                {pp.streamsP1Part2}{' '}
                <a href="mailto:contact@ez2listen.com" className="font-medium text-[#3b6df6] hover:underline dark:text-sky-400">
                  contact@ez2listen.com
                </a>
                {pp.streamsP1Part3}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <BarChart3 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>{pp.analyticsHeading}</span>
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.analyticsP1}
              </p>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                {pp.analyticsP2}
              </p>
            </div>

            <div className="rounded-2xl border border-[#3b6df6]/20 bg-blue-50/70 p-6 dark:border-sky-400/20 dark:bg-sky-950/35">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Building2 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>{pp.operatorHeading}</span>
              </h2>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{pp.legalEntityLabel}</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">ECHIPA DE TOCILARI S.R.L.</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{pp.taxIdLabel}</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">47591744</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{pp.tradeRegisterLabel}</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">J40/2298/2023</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{pp.contactEmailLabel}</dt>
                  <dd className="mt-0.5 font-medium text-[#3b6df6] dark:text-sky-400">
                    <a href="mailto:contact@ez2listen.com" className="inline-flex items-center gap-1.5 hover:underline">
                      <Mail className="h-3.5 w-3.5" />
                      <span>contact@ez2listen.com</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
      <SiteBrandFooter locale={locale} />
    </div>
  );
}
