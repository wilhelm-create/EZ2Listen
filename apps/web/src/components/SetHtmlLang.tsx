'use client';

import { useEffect } from 'react';

export interface SetHtmlLangProps {
  lang: string;
}

export function SetHtmlLang({ lang }: SetHtmlLangProps): null {
  useEffect(() => {
    if (typeof document !== 'undefined' && lang) {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  return null;
}
