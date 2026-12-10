import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { SetHtmlLang } from '../../components/SetHtmlLang';
import { I18nProvider } from '../../lib/i18n/context';
import {
  DEFAULT_LOCALE,
  getLocaleDirection,
  isLocale,
  NON_DEFAULT_LOCALES,
} from '../../lib/i18n/locales';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams(): Array<{ locale: string }> {
  return NON_DEFAULT_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps): Promise<React.ReactElement> {
  const { locale: rawLocale } = await params;

  if (rawLocale === DEFAULT_LOCALE) {
    redirect('/');
  }
  if (!isLocale(rawLocale)) {
    notFound();
  }

  const dir = getLocaleDirection(rawLocale);

  return (
    <I18nProvider locale={rawLocale}>
      <SetHtmlLang lang={rawLocale} dir={dir} />
      <div lang={rawLocale} dir={dir} className="contents">
        {children}
      </div>
    </I18nProvider>
  );
}
