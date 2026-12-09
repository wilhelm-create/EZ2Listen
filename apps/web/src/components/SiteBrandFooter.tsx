'use client';

import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { ez2stayUrl, publicPath, type Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';

export interface SiteBrandFooterProps {
  locale?: Locale;
}

export function SiteBrandFooter({
  locale: localeProp,
}: SiteBrandFooterProps = {}): React.ReactElement {
  const { locale: contextLocale } = useI18n();
  const activeLocale = localeProp ?? contextLocale;
  const dict = getDictionary(activeLocale);
  const stayUrl = ez2stayUrl(activeLocale);

  return (
    <section
      aria-label={dict.footer.sectionAria}
      className="mx-auto mt-10 w-full max-w-5xl px-4 pb-12 sm:px-6"
    >
      <div className="apple-glass-card rounded-3xl px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.footer.builtAndSponsoredBy}{' '}
              <a
                href={stayUrl}
                target="_blank"
                rel="noopener noreferrer"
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
                className="transition hover:text-[#3b6df6] dark:hover:text-sky-400"
              >
                {dict.footer.hostCta}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <a
              href="https://github.com/wilhelm-create/EZ2Listen"
              target="_blank"
              rel="noopener noreferrer"
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
            >
              <Code2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.footer.openSourceLabel}</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>

            <nav aria-label={dict.footer.footerNavAria} className="flex items-center gap-3.5 text-xs">
              <Link href={publicPath(activeLocale, '')} className="transition hover:text-slate-900 dark:hover:text-white">
                {dict.footer.navRadio}
              </Link>
              <Link href={publicPath(activeLocale, '/download')} className="transition hover:text-slate-900 dark:hover:text-white">
                {dict.footer.navInstall}
              </Link>
              <Link href={publicPath(activeLocale, '/privacy')} className="transition hover:text-slate-900 dark:hover:text-white">
                {dict.footer.navPrivacy}
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
