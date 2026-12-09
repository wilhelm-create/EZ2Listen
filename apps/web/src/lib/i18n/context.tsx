'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { DEFAULT_LOCALE, type Locale } from './locales';
import { getDictionary } from './messages';
import type { SiteDictionary } from './types';

export interface I18nContextValue {
  locale: Locale;
  dict: SiteDictionary;
}

const DEFAULT_CONTEXT_VALUE: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  dict: getDictionary(DEFAULT_LOCALE),
};

const I18nContext = createContext<I18nContextValue>(DEFAULT_CONTEXT_VALUE);

export interface I18nProviderProps {
  locale?: Locale;
  children: React.ReactNode;
}

export function I18nProvider({
  locale = DEFAULT_LOCALE,
  children,
}: I18nProviderProps): React.ReactElement {
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
