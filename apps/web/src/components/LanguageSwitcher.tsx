'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import {
  LOCALE_COOKIE,
  LOCALE_META,
  LOCALES,
  publicPath,
  type Locale,
  type SitePagePath,
} from '../lib/i18n/locales';

export interface LanguageSwitcherProps {
  pagePath?: SitePagePath;
  locale?: Locale;
  placement?: 'down' | 'up';
  align?: 'right' | 'left';
}

export function LanguageSwitcher({
  pagePath = '',
  locale: localeProp,
  placement = 'down',
  align = 'right',
}: LanguageSwitcherProps): React.ReactElement {
  const { locale: contextLocale, dict } = useI18n();
  const activeLocale = localeProp ?? contextLocale;
  const activeMeta = LOCALE_META[activeLocale];

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent): void => {
      const target = event.target;
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open]);

  const handleSelectLocale = (target: Locale): void => {
    if (typeof document !== 'undefined') {
      document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; SameSite=Lax`;
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={dict.common.selectLanguage}
        className="apple-glass-pill inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:min-h-[40px] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
      >
        <Globe className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
        <span>{activeMeta.shortLabel}</span>
        <ChevronDown
          className={`h-3 w-3 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={dict.common.languageLabel}
          className={`apple-glass absolute z-50 min-w-[11.5rem] overflow-y-auto rounded-2xl p-1.5 shadow-xl ${
            align === 'left' ? 'left-0' : 'right-0'
          } ${
            placement === 'up'
              ? 'bottom-full mb-2 max-h-[50vh]'
              : 'top-full mt-2 max-h-[70vh]'
          }`}
        >
          {LOCALES.map((target) => {
            const meta = LOCALE_META[target];
            const isActive = target === activeLocale;
            return (
              <Link
                key={target}
                href={publicPath(target, pagePath)}
                role="menuitem"
                hrefLang={meta.code}
                onClick={() => handleSelectLocale(target)}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#3b6df6]/12 font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white/80 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="truncate">{meta.nativeName}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                    {meta.shortLabel}
                  </span>
                  {isActive ? (
                    <Check className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                  ) : null}
                </span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
