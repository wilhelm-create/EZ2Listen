import { DEFAULT_LOCALE, type Locale } from '../locales';
import type { SiteDictionary } from '../types';
import { AR_DICTIONARY } from './ar';
import { BG_DICTIONARY } from './bg';
import { BN_DICTIONARY } from './bn';
import { CS_DICTIONARY } from './cs';
import { DA_DICTIONARY } from './da';
import { DE_DICTIONARY } from './de';
import { EL_DICTIONARY } from './el';
import { EN_DICTIONARY } from './en';
import { ES_DICTIONARY } from './es';
import { FA_DICTIONARY } from './fa';
import { FI_DICTIONARY } from './fi';
import { FR_DICTIONARY } from './fr';
import { HE_DICTIONARY } from './he';
import { HI_DICTIONARY } from './hi';
import { HR_DICTIONARY } from './hr';
import { HU_DICTIONARY } from './hu';
import { ID_DICTIONARY } from './id';
import { IT_DICTIONARY } from './it';
import { JA_DICTIONARY } from './ja';
import { KO_DICTIONARY } from './ko';
import { NL_DICTIONARY } from './nl';
import { PL_DICTIONARY } from './pl';
import { PT_DICTIONARY } from './pt';
import { RO_DICTIONARY } from './ro';
import { RU_DICTIONARY } from './ru';
import { SK_DICTIONARY } from './sk';
import { SR_DICTIONARY } from './sr';
import { SV_DICTIONARY } from './sv';
import { TR_DICTIONARY } from './tr';
import { UK_DICTIONARY } from './uk';
import { VI_DICTIONARY } from './vi';
import { ZH_DICTIONARY } from './zh';

export const DICTIONARIES: Record<Locale, SiteDictionary> = {
  en: EN_DICTIONARY,
  ro: RO_DICTIONARY,
  es: ES_DICTIONARY,
  de: DE_DICTIONARY,
  fr: FR_DICTIONARY,
  it: IT_DICTIONARY,
  pt: PT_DICTIONARY,
  pl: PL_DICTIONARY,
  el: EL_DICTIONARY,
  cs: CS_DICTIONARY,
  hr: HR_DICTIONARY,
  nl: NL_DICTIONARY,
  hu: HU_DICTIONARY,
  bg: BG_DICTIONARY,
  ru: RU_DICTIONARY,
  tr: TR_DICTIONARY,
  uk: UK_DICTIONARY,
  sv: SV_DICTIONARY,
  da: DA_DICTIONARY,
  fi: FI_DICTIONARY,
  sk: SK_DICTIONARY,
  sr: SR_DICTIONARY,
  ja: JA_DICTIONARY,
  zh: ZH_DICTIONARY,
  ko: KO_DICTIONARY,
  vi: VI_DICTIONARY,
  id: ID_DICTIONARY,
  hi: HI_DICTIONARY,
  bn: BN_DICTIONARY,
  ar: AR_DICTIONARY,
  he: HE_DICTIONARY,
  fa: FA_DICTIONARY,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): SiteDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}
