'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Download, Monitor, Plane, Share, ShieldCheck, Smartphone, Sparkles, WifiOff, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { publicPath } from '../lib/i18n/locales';
import { getWebAudioEngine } from '../lib/web-audio-engine';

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
  stayName?: string | null;
}

export function InstallAppModal({
  open,
  onClose,
  canNativeInstall,
  isIos,
  installedJustNow,
  onTriggerNativeInstall,
  stayName = null,
}: InstallAppModalProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const isRo = locale === 'ro';
  const [installing, setInstalling] = useState(false);
  const [offlineCheckState, setOfflineCheckState] = useState<
    'idle' | 'checking' | 'ready' | 'partial'
  >('idle');
  const [swReady, setSwReady] = useState(false);
  const [audioReady, setAudioReady] = useState(false);

  const handleRunOfflineSelfCheck = async (): Promise<void> => {
    setOfflineCheckState('checking');
    const hasSwController =
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      Boolean(navigator.serviceWorker.controller);

    const startTime = Date.now();
    const audioResult = await getWebAudioEngine().runOfflineAudioSelfCheck();
    const elapsed = Date.now() - startTime;
    if (elapsed < 250 && typeof window !== 'undefined') {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 250 - elapsed));
    }

    setSwReady(hasSwController);
    setAudioReady(audioResult.audioContextOk && audioResult.proceduralOk);
    setOfflineCheckState(
      audioResult.audioContextOk && audioResult.proceduralOk && hasSwController ? 'ready' : 'partial',
    );
  };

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
      aria-label={dict.installModal.dialogAria}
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
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{dict.installModal.title}</h2>
              <p className="text-xs text-[#3b6df6] dark:text-sky-400">{dict.installModal.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.installModal.closeAria}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {dict.installModal.description}
        </p>

        {stayName ? (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-[11px] font-medium text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
            <Sparkles className="h-3 w-3" />
            <span>
              {isRo ? `Descoperit la ${stayName}` : `Discovered at ${stayName}`}
            </span>
          </div>
        ) : null}

        {/* Pre-Flight Airplane Mode Offline Readiness Self-Check */}
        <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/75 p-3.5 dark:border-white/10 dark:bg-slate-900/65">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Plane className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {isRo
                  ? 'Test Pre-Zbor „Mod Avion” (0 MB Offline)'
                  : 'Pre-Flight “Airplane Mode” Offline Self-Check'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                void handleRunOfflineSelfCheck();
              }}
              disabled={offlineCheckState === 'checking'}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6] disabled:opacity-60"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {offlineCheckState === 'checking'
                  ? isRo
                    ? 'Se verifică...'
                    : 'Testing...'
                  : isRo
                    ? 'Verifică pregătirea offline'
                    : 'Run 1s Offline Check'}
              </span>
            </button>
          </div>

          {offlineCheckState === 'ready' || offlineCheckState === 'partial' ? (
            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                {audioReady
                  ? isRo
                    ? '✓ Web Audio Procedural OK (0 MB)'
                    : '✓ Procedural Web Audio Ready (0 MB)'
                  : isRo
                    ? 'Apasă Play o dată pentru activare audio'
                    : 'Tap Play once to unlock AudioContext'}
              </span>
              <span className="rounded-full bg-slate-900/5 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-white/10 dark:text-slate-200">
                {swReady
                  ? isRo
                    ? '✓ Service Worker activ offline'
                    : '✓ Service Worker Controller Active'
                  : isRo
                    ? 'Reîncarcă o dată pentru cache Service Worker'
                    : 'Reload once to activate Service Worker cache'}
              </span>
            </div>
          ) : null}
        </div>

        {installedJustNow ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#3b6df6]/25 bg-blue-50/80 px-4 py-3 text-xs font-medium text-slate-800 dark:border-sky-400/25 dark:bg-sky-950/40 dark:text-slate-100">
            <Check className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>{dict.installModal.installedBanner}</span>
          </div>
        ) : null}

        {canNativeInstall ? (
          <div className="mt-5 rounded-2xl border border-[#3b6df6]/20 bg-blue-50/70 p-4 dark:border-sky-400/20 dark:bg-sky-950/35">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{dict.installModal.oneTapTitle}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {dict.installModal.oneTapDesc}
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
              <span>{installing ? dict.installModal.openingPrompt : dict.installModal.installNow}</span>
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
            <span>{dict.installModal.iosTitle}</span>
          </div>
          <ol className="mt-2.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                1
              </span>
              <span>
                {dict.installModal.iosStep1Prefix}{' '}
                <strong className="text-slate-900 dark:text-white">{dict.installModal.iosStep1Share}</strong>{' '}
                {dict.installModal.iosStep1Suffix}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6df6]/12 text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                2
              </span>
              <span>
                {dict.installModal.iosStep2Prefix}{' '}
                <strong className="text-slate-900 dark:text-white">{dict.installModal.iosStep2AddToHome}</strong>
                {dict.installModal.iosStep2Middle}{' '}
                <strong className="text-slate-900 dark:text-white">{dict.installModal.iosStep2Add}</strong>
                {dict.installModal.iosStep2Suffix}
              </span>
            </li>
          </ol>
        </div>

        {!canNativeInstall && !isIos ? (
          <div className="mt-3 rounded-2xl border border-slate-900/10 bg-white/65 p-4 text-xs text-slate-600 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{dict.installModal.otherBrowsersTitle}</p>
            <p className="mt-1 leading-relaxed text-slate-500 dark:text-slate-400">
              {dict.installModal.otherBrowsersDescPrefix}
              <strong className="text-slate-800 dark:text-slate-200">⋮</strong>{' '}
              {dict.installModal.otherBrowsersDescMiddle1}{' '}
              <strong className="text-slate-800 dark:text-slate-200">{dict.installModal.otherBrowsersInstallApp}</strong>{' '}
              {dict.installModal.otherBrowsersDescOr}{' '}
              <strong className="text-slate-800 dark:text-slate-200">{dict.installModal.otherBrowsersAddToHome}</strong>
              {dict.installModal.otherBrowsersDescSuffix}
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-4 text-xs dark:border-white/10">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#3b6df6] dark:text-sky-400">
            <WifiOff className="h-3.5 w-3.5" />
            <span>{dict.installModal.offlineSoundscapesIncluded}</span>
          </span>
          <Link
            href={publicPath(locale, '/download')}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-800 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>{dict.installModal.windowsStudioLink}</span>
            <Sparkles className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
          </Link>
        </div>
      </div>
    </div>
  );
}
