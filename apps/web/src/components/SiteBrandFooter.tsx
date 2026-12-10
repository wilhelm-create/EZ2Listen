'use client';

import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink, Gift, SlidersHorizontal } from 'lucide-react';
import { openConsentPreferences } from '../lib/analytics/consent';
import { isAnalyticsConfigured, trackEvent } from '../lib/analytics/ga4';
import { useI18n } from '../lib/i18n/context';
import { ez2stayUrl, publicPath, type Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import { getOfficialSocialProfiles, type SocialProfileLink } from '../lib/seo/brand';
import { BrandLogo } from './BrandLogo';
import { getWorldMapCopy } from './WorldRadioMapModal';

export interface SiteBrandFooterProps {
  locale?: Locale;
  onOpenHostReferral?: () => void;
}

function SocialPlatformIcon({ id }: { id: SocialProfileLink['id'] }): React.ReactElement {
  switch (id) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M22 12.1A10 10 0 1 0 10.4 22v-7H7.9v-2.9h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6v1.9h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12.1Z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M19.6 6.6a4.8 4.8 0 0 1-3.8-4.4V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.7V9.5a6.3 6.3 0 1 0 5.4 6.2V8.8a8.2 8.2 0 0 0 4.8 1.5V6.9c-.3 0-.7-.1-1-.3Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2ZM8 19H5v-9.6h3V19ZM6.5 8.1a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-4.7c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5V19h-3V9.4h2.9v1.3h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.6 2 3.6 4.7V19Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.3 1 .4 2.2.1 1.3.1 1.7.1 4.8s0 3.5-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .3-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9 3.9 3.9 0 0 1-.9-1.4c-.2-.4-.3-1-.4-2.2-.1-1.3-.1-1.7-.1-4.8s0-3.5.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.3 2.2-.4 1.3-.1 1.7-.1 4.9-.1Zm0 1.8c-3.1 0-3.5 0-4.7.1-1 .1-1.5.2-1.9.3-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.1.4-.2.9-.3 1.9-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 1 .2 1.5.3 1.9.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.1.9.2 1.9.3 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1-.1 1.5-.2 1.9-.3.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.1-.4.2-.9.3-1.9.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1-.2-1.5-.3-1.9a2.1 2.1 0 0 0-.7-1.1 2.1 2.1 0 0 0-1.1-.7c-.4-.1-.9-.2-1.9-.3-1.2-.1-1.6-.1-4.7-.1Zm0 3.1a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8Zm0 8a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.2-8.2a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.2 2.2h3.3l-7.2 8.3 8.5 11.3h-6.6l-5.2-6.8-6 6.8H1.7l7.7-8.8L1.2 2.2H8l4.7 6.2 5.5-6.2Zm-1.2 17.6h1.8L7.1 4.1H5.1l11.9 15.7Z" />
        </svg>
      );
    case 'github':
    default:
      return <Code2 className="h-4 w-4" aria-hidden="true" />;
  }
}

export const SiteBrandFooter = React.memo(function SiteBrandFooter({
  locale: localeProp,
  onOpenHostReferral,
}: SiteBrandFooterProps = {}): React.ReactElement {
  const { locale: contextLocale } = useI18n();
  const activeLocale = localeProp ?? contextLocale;
  const dict = getDictionary(activeLocale);
  const stayUrl = ez2stayUrl(activeLocale);
  const socialProfiles = getOfficialSocialProfiles();
  const analyticsEnabled = isAnalyticsConfigured();

  return (
    <section
      aria-label={dict.footer.sectionAria}
      className="mx-auto mt-10 w-full max-w-5xl px-4 pb-12 sm:px-6"
    >
      <div className="apple-glass-card rounded-3xl px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <BrandLogo
              size="xs"
              showWordmark
              wordmarkClassName="text-xs font-bold tracking-tight text-slate-900 dark:text-white"
            />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.footer.builtAndSponsoredBy}{' '}
              <a
                href={stayUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('outbound_ez2stay', {
                    locale: activeLocale,
                    placement: 'footer_brand',
                  })
                }
                className="font-semibold text-[#3b6df6] underline decoration-[#3b6df6]/30 underline-offset-4 transition hover:text-[#2b5ce6] dark:text-sky-400 dark:decoration-sky-400/30 dark:hover:text-sky-300"
              >
                EZ2Stay
              </a>{' '}
              {dict.footer.ez2stayTagline}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              <a
                href={stayUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('outbound_ez2stay', {
                    locale: activeLocale,
                    placement: 'footer_host_cta',
                  })
                }
                className="inline-flex min-h-[44px] items-center transition hover:text-[#3b6df6] dark:hover:text-sky-400"
              >
                {dict.footer.hostCta}
              </a>
            </p>
            {onOpenHostReferral ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={onOpenHostReferral}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-[#3b6df6] transition hover:text-[#2b5ce6] dark:text-sky-400 dark:hover:text-sky-300"
                >
                  <Gift className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {activeLocale === 'ro'
                      ? 'Călătorești? Recomandă EZ2Stay următoarei cazări pentru 10% comision →'
                      : 'Traveling? Recommend EZ2Stay to your next host for 10% commission →'}
                  </span>
                </button>
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <a
              href="https://github.com/wilhelm-create/EZ2Listen"
              target="_blank"
              rel="me noopener noreferrer"
              onClick={() =>
                trackEvent('social_profile_click', {
                  network: 'github',
                  locale: activeLocale,
                })
              }
              className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
            >
              <Code2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.footer.openSourceLabel}</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>

            <nav aria-label={dict.footer.footerNavAria} className="flex flex-wrap items-center gap-1 text-xs">
              <Link
                href={publicPath(activeLocale, '')}
                className="inline-flex min-h-[44px] items-center px-2 transition hover:text-slate-900 dark:hover:text-white"
              >
                {dict.footer.navRadio}
              </Link>
              <Link
                href={publicPath(activeLocale, '/download')}
                className="inline-flex min-h-[44px] items-center px-2 transition hover:text-slate-900 dark:hover:text-white"
              >
                {dict.footer.navInstall}
              </Link>
              <Link
                href="/world-radio-map"
                className="inline-flex min-h-[44px] items-center px-2 transition hover:text-slate-900 dark:hover:text-white"
              >
                {getWorldMapCopy(activeLocale).guideLink}
              </Link>
              <Link
                href={publicPath(activeLocale, '/privacy')}
                className="inline-flex min-h-[44px] items-center px-2 transition hover:text-slate-900 dark:hover:text-white"
              >
                {dict.footer.navPrivacy}
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-3.5 dark:border-white/10">
          <nav
            aria-label={dict.footer.socialHeadingAria}
            className="flex flex-wrap items-center gap-1.5"
          >
            {socialProfiles.map((profile) => (
              <a
                key={profile.id}
                href={profile.url}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label={`${profile.label} (${profile.handle})`}
                title={`${profile.label} · ${profile.handle}`}
                onClick={() =>
                  trackEvent('social_profile_click', {
                    network: profile.id,
                    locale: activeLocale,
                  })
                }
                className="apple-glass-pill inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-sky-400"
              >
                <SocialPlatformIcon id={profile.id} />
                <span className="hidden sm:inline">{profile.label}</span>
              </a>
            ))}
          </nav>

          {analyticsEnabled ? (
            <button
              type="button"
              onClick={openConsentPreferences}
              className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-sky-400"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.footer.analyticsPreferences}</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
});
