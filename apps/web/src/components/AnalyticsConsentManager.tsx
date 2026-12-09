'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { ShieldCheck, X } from 'lucide-react';
import {
  ANALYTICS_CONSENT_CHANGE_EVENT,
  ANALYTICS_OPEN_PREFERENCES_EVENT,
  buildConsentModeInitScript,
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsentStatus,
} from '../lib/analytics/consent';
import { getGaMeasurementId } from '../lib/analytics/ga4';
import {
  DEFAULT_LOCALE,
  isLocale,
  publicPath,
  type Locale,
} from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';

function resolveClientLocale(pathname: string | null): Locale {
  if (pathname) {
    const firstSegment = pathname.split('/').filter(Boolean)[0];
    if (firstSegment && isLocale(firstSegment)) {
      return firstSegment;
    }
  }
  if (typeof document !== 'undefined') {
    const docLang = document.documentElement.lang?.trim().toLowerCase();
    if (docLang && isLocale(docLang)) {
      return docLang;
    }
  }
  return DEFAULT_LOCALE;
}

export function AnalyticsConsentManager(): React.ReactElement | null {
  const measurementId = getGaMeasurementId();
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);
  const [consent, setConsent] = useState<AnalyticsConsentStatus | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setConsent(getAnalyticsConsent());

    const handleConsentChange = (event: Event): void => {
      const custom = event as CustomEvent<{ status?: AnalyticsConsentStatus }>;
      const next = custom.detail?.status ?? getAnalyticsConsent();
      setConsent(next);
    };

    const handleOpenPreferences = (): void => {
      setConsent(getAnalyticsConsent());
      setPreferencesOpen(true);
    };

    window.addEventListener(ANALYTICS_CONSENT_CHANGE_EVENT, handleConsentChange);
    window.addEventListener(ANALYTICS_OPEN_PREFERENCES_EVENT, handleOpenPreferences);
    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_CHANGE_EVENT, handleConsentChange);
      window.removeEventListener(ANALYTICS_OPEN_PREFERENCES_EVENT, handleOpenPreferences);
    };
  }, []);

  if (!measurementId) {
    return null;
  }

  const locale = resolveClientLocale(pathname);
  const dict = getDictionary(locale);
  const copy = dict.consent;
  const isEmbedRoute = pathname === '/embed' || pathname?.startsWith('/embed/') === true;
  const shouldShowBanner = hydrated && !isEmbedRoute && (consent === null || preferencesOpen);

  const handleAccept = (): void => {
    setAnalyticsConsent('granted');
    setConsent('granted');
    setPreferencesOpen(false);
  };

  const handleDecline = (): void => {
    setAnalyticsConsent('denied');
    setConsent('denied');
    setPreferencesOpen(false);
  };

  return (
    <>
      <Script id="ez2listen-consent-init" strategy="afterInteractive">
        {buildConsentModeInitScript(measurementId)}
      </Script>
      <Script
        id="ez2listen-gtag-js"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
        strategy="afterInteractive"
      />

      {shouldShowBanner ? (
        <aside
          role="region"
          aria-label={copy.bannerAria}
          className="ez-safe-mb fixed inset-x-3 bottom-3 z-50 sm:left-auto sm:right-5 sm:max-w-md"
        >
          <div className="apple-glass-dock rounded-3xl p-4 text-slate-900 dark:text-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {copy.title}
                </p>
              </div>
              {consent !== null ? (
                <button
                  type="button"
                  onClick={() => setPreferencesOpen(false)}
                  aria-label={copy.closeAria}
                  className="inline-flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {copy.description}
            </p>

            {consent !== null ? (
              <p className="mt-2 text-[11px] font-medium text-[#3b6df6] dark:text-sky-400">
                {consent === 'granted' ? copy.statusGranted : copy.statusDenied}
              </p>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAccept}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                {copy.accept}
              </button>
              <button
                type="button"
                onClick={handleDecline}
                className="apple-glass-pill inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                {copy.decline}
              </button>
              <Link
                href={publicPath(locale, '/privacy')}
                onClick={() => setPreferencesOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center px-2.5 text-xs font-medium text-[#3b6df6] underline decoration-[#3b6df6]/30 underline-offset-4 transition hover:text-[#2b5ce6] dark:text-sky-400 dark:hover:text-sky-300"
              >
                {copy.privacyLinkLabel}
              </Link>
            </div>
          </div>
        </aside>
      ) : null}
    </>
  );
}
