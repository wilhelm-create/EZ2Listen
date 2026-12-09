'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Download, Monitor, Share, Smartphone, Sparkles, WifiOff, X } from 'lucide-react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export interface InstallPwaHookResult {
  canNativeInstall: boolean;
  isStandalone: boolean;
  isIos: boolean;
  installedJustNow: boolean;
  triggerNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function useInstallPwa(): InstallPwaHookResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installedJustNow, setInstalledJustNow] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nav = window.navigator as NavigatorWithStandalone;
    const standaloneMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;

    const updateStandalone = (): void => {
      const standalone = Boolean(standaloneMedia?.matches || nav.standalone === true);
      setIsStandalone(standalone);
    };

    updateStandalone();

    const ua = nav.userAgent || '';
    const iosDetected =
      /iPad|iPhone|iPod/i.test(ua) ||
      (nav.platform === 'MacIntel' && typeof nav.maxTouchPoints === 'number' && nav.maxTouchPoints > 1);
    setIsIos(iosDetected);

    const handleBeforeInstallPrompt = (event: Event): void => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = (): void => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setInstalledJustNow(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneMedia?.addEventListener?.('change', updateStandalone);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneMedia?.removeEventListener?.('change', updateStandalone);
    };
  }, []);

  const triggerNativeInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        setInstalledJustNow(true);
      }
      return choice.outcome;
    } catch {
      return 'unavailable';
    }
  };

  return {
    canNativeInstall: deferredPrompt !== null,
    isStandalone,
    isIos,
    installedJustNow,
    triggerNativeInstall,
  };
}

export interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  canNativeInstall: boolean;
  isIos: boolean;
  installedJustNow: boolean;
  onTriggerNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function InstallAppModal({
  open,
  onClose,
  canNativeInstall,
  isIos,
  installedJustNow,
  onTriggerNativeInstall,
}: InstallAppModalProps): React.ReactElement | null {
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleInstallClick = async (): Promise<void> => {
    setInstalling(true);
    try {
      const outcome = await onTriggerNativeInstall();
      if (outcome === 'accepted') {
        onClose();
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 p-4 backdrop-blur-sm dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label="Install EZ2Listen App"
    >
      <div className="apple-glass w-full max-w-lg rounded-3xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
            >
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Install EZ2Listen App</h2>
              <p className="text-xs text-[#3b6df6] dark:text-sky-400">Free PWA · Works Offline on Flights</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install modal"
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Add EZ2Listen to your Home Screen or Desktop for instant full-screen launch, lock-screen play/pause
          controls, and 100% offline Airplane Mode travel &amp; sleep soundscapes.
        </p>

        {installedJustNow ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#3b6df6]/25 bg-blue-50/80 px-4 py-3 text-xs font-medium text-slate-800 dark:border-sky-400/25 dark:bg-sky-950/40 dark:text-slate-100">
            <Check className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>EZ2Listen has been installed! You can now launch it from your Home Screen.</span>
          </div>
        ) : null}

        {canNativeInstall ? (
          <div className="mt-5 rounded-2xl border border-[#3b6df6]/20 bg-blue-50/70 p-4 dark:border-sky-400/20 dark:bg-sky-950/35">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">1-Tap Direct Install Ready</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Supported on Chrome, Edge, Brave, and Android. Installs cleanly with zero app-store friction.
            </p>
            <button
              type="button"
              disabled={installing}
              onClick={() => {
                void handleInstallClick();
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>{installing ? 'Opening Install Prompt...' : 'Install App Now'}</span>
            </button>
          </div>
        ) : null}

        <div
          className={`mt-4 rounded-2xl border p-4 ${
            isIos
              ? 'border-[#3b6df6]/30 bg-blue-50/70 dark:border-sky-400/30 dark:bg-sky-950/35'
              : 'border-slate-900/10 bg-white/70 dark:border-white/10 dark:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <Share className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>iPhone &amp; iPad (Safari — 2 Quick Steps)</span>
          </div>
          <ol className="mt-2.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                1
              </span>
              <span>
                Tap the <strong className="text-slate-900 dark:text-white">Share</strong> button in Safari&apos;s toolbar.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                2
              </span>
              <span>
                Scroll and tap <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>, then tap{' '}
                <strong className="text-slate-900 dark:text-white">Add</strong>.
              </span>
            </li>
          </ol>
        </div>

        {!canNativeInstall && !isIos ? (
          <div className="mt-3 rounded-2xl border border-slate-900/10 bg-white/65 p-4 text-xs text-slate-600 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Android, macOS, Chrome, Edge &amp; Brave</p>
            <p className="mt-1 leading-relaxed text-slate-500 dark:text-slate-400">
              Open your browser menu (<strong className="text-slate-800 dark:text-slate-200">⋮</strong> or address bar icon) and select{' '}
              <strong className="text-slate-800 dark:text-slate-200">Install App</strong> or{' '}
              <strong className="text-slate-800 dark:text-slate-200">Add to Home Screen</strong>.
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-4 text-xs dark:border-white/10">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#3b6df6] dark:text-sky-400">
            <WifiOff className="h-3.5 w-3.5" />
            <span>8 Offline Soundscapes Included</span>
          </span>
          <Link
            href="/download"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-800 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Windows 11 Native Studio (.exe)</span>
            <Sparkles className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
          </Link>
        </div>
      </div>
    </div>
  );
}
