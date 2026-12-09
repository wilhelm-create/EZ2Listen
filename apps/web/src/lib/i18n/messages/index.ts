import { DEFAULT_LOCALE, type Locale } from '../locales';
import type { SiteDictionary } from '../types';
import { EN_DICTIONARY } from './en';
import { RO_DICTIONARY } from './ro';

export const DICTIONARIES: Record<Locale, SiteDictionary> = {
  en: EN_DICTIONARY,
  ro: RO_DICTIONARY,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): SiteDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}
