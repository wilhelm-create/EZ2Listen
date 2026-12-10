'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';

export const THEME_STORAGE_KEY = 'ez2listen-theme';

export function ThemeToggle(): React.ReactElement {
  const { dict } = useI18n();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let storedDark = false;
    try {
      storedDark = window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      storedDark = false;
    }
    const hasDarkClass = document.documentElement.classList.contains('dark');
    const nextDark = hasDarkClass || storedDark;
    if (nextDark && !hasDarkClass) {
      document.documentElement.classList.add('dark');
    }
    setIsDark(nextDark);
  }, []);

  const handleToggle = (): void => {
    if (typeof document === 'undefined') return;
    const nextDark = !isDark;
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in private browsing or restricted contexts.
    }
    setIsDark(nextDark);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? dict.common.switchToLight : dict.common.switchToDark}
      title={isDark ? dict.common.switchToLight : dict.common.switchToDark}
      aria-pressed={isDark}
      className="apple-glass-pill inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full p-2 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-900 sm:min-h-[40px] sm:min-w-[40px] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-sky-400" />
      ) : (
        <Moon className="h-4 w-4 text-[#3b6df6]" />
      )}
    </button>
  );
}
