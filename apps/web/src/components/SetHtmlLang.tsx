'use client';

import { useEffect } from 'react';

export interface SetHtmlLangProps {
  lang: string;
  dir?: 'ltr' | 'rtl';
}

export function SetHtmlLang({ lang, dir = 'ltr' }: SetHtmlLangProps): null {
  useEffect(() => {
    if (typeof document !== 'undefined' && lang) {
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
    }
  }, [lang, dir]);

  return null;
}
