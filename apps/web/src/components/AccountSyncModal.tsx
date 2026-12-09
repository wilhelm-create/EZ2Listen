'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  Heart,
  Loader2,
  LogOut,
  Pin,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate, LOCALE_META } from '../lib/i18n/locales';
import type { SyncStatus, SyncUserProfile } from '../lib/use-google-drive-sync';

export interface AccountSyncModalProps {
  open: boolean;
  onClose: () => void;
  configured: boolean;
  loadingSession: boolean;
  user: SyncUserProfile | null;
  syncStatus: SyncStatus;
  lastSyncedAtIso: string | null;
  syncError: string | null;
  authError: string | null;
  pinnedCount: number;
  likedCount: number;
  onSignIn: () => void;
  onSignOut: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => Promise<{ ok: boolean; error?: string }>;
  onDismissAuthError: () => void;
}

function getUserInitials(user: SyncUserProfile): string {
  const source = (user.name || user.email || 'E').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatSyncTime(iso: string | null, intlTag: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString(intlTag, { hour: '2-digit', minute: '2-digit' });
}

export function AccountSyncModal({
  open,
  onClose,
  configured,
  loadingSession,
  user,
  syncStatus,
  lastSyncedAtIso,
  syncError,
  authError,
  pinnedCount,
  likedCount,
  onSignIn,
  onSignOut,
  onSyncNow,
  onExportBackup,
  onImportBackup,
  onDismissAuthError,
}: AccountSyncModalProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null,
  );

  if (!open) return null;

  const formattedSyncTime = formatSyncTime(lastSyncedAtIso, LOCALE_META[locale].intlTag);

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = await onImportBackup(text);
      if (result.ok) {
        setBackupMessage({
          type: 'ok',
          text: dict.accountModal.backupMergedOk,
        });
      } else {
        setBackupMessage({
          type: 'error',
          text: result.error ?? dict.accountModal.backupImportFallbackError,
        });
      }
    } catch {
      setBackupMessage({
        type: 'error',
        text: dict.accountModal.backupReadError,
      });
    }
  };

  const handleSignOutClick = async (): Promise<void> => {
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm dark:bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={dict.accountModal.dialogAria}
    >
      <div className="apple-glass max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-900/10 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
            >
              <Cloud className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {dict.accountModal.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dict.accountModal.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.accountModal.closeAria}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {authError ? (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{authError}</p>
            </div>
            <button
              type="button"
              onClick={onDismissAuthError}
              aria-label={dict.accountModal.dismissAuthNoticeAria}
              className="rounded-full p-0.5 hover:bg-amber-500/15"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {syncError ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{syncError}</p>
          </div>
        ) : null}

        {backupMessage ? (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-2xl border p-3 text-xs ${
              backupMessage.type === 'ok'
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-200'
            }`}
          >
            {backupMessage.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>{backupMessage.text}</p>
          </div>
        ) : null}

        {/* Saved Favorites Summary */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-slate-900/8 bg-white/65 p-3 dark:border-white/10 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Pin className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.accountModal.favoriteStationsLabel}</span>
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{pinnedCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-900/8 bg-white/65 p-3 dark:border-white/10 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              <span>{dict.accountModal.likedSongsLabel}</span>
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{likedCount}</p>
          </div>
        </div>

        {loadingSession ? (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-slate-900/8 bg-white/50 py-6 text-xs text-slate-500 dark:border-white/10 dark:bg-slate-900/40 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#3b6df6]" />
            <span>{dict.accountModal.checkingSession}</span>
          </div>
        ) : user ? (
          /* Signed-in View */
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/75 p-3.5 dark:border-white/10 dark:bg-slate-900/60">
              <div className="flex min-w-0 items-center gap-3">
                {user.picture && !avatarFailed ? (
                  <img
                    src={user.picture}
                    alt={user.name || user.email}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white/80 dark:ring-white/15"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3b6df6] text-xs font-bold text-white">
                    {getUserInitials(user)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {user.name || user.email}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  syncStatus === 'syncing'
                    ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
                    : syncStatus === 'error'
                      ? 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
                      : syncStatus === 'offline'
                        ? 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                        : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {syncStatus === 'syncing' ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>{dict.accountModal.statusSyncing}</span>
                  </>
                ) : syncStatus === 'offline' ? (
                  <>
                    <CloudOff className="h-3 w-3" />
                    <span>{dict.accountModal.statusOffline}</span>
                  </>
                ) : syncStatus === 'error' ? (
                  <>
                    <AlertCircle className="h-3 w-3" />
                    <span>{dict.accountModal.statusError}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3" />
                    <span>
                      {formattedSyncTime
                        ? formatTemplate(dict.accountModal.statusSyncedAt, { time: formattedSyncTime })
                        : dict.accountModal.statusSynced}
                    </span>
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void onSyncNow();
                }}
                disabled={syncStatus === 'syncing'}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3b6df6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>{dict.accountModal.syncNow}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleSignOutClick();
                }}
                disabled={signingOut}
                className="apple-glass-pill inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-rose-600 disabled:opacity-60 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{signingOut ? dict.accountModal.signingOut : dict.accountModal.signOut}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Signed-out View */
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {dict.accountModal.signedOutHeading}
                  </p>
                  <p>
                    {dict.accountModal.signedOutBodyPrefix}{' '}
                    <code className="font-semibold text-[#3b6df6] dark:text-sky-400">
                      appDataFolder
                    </code>
                    {dict.accountModal.signedOutBodySuffix}
                  </p>
                </div>
              </div>
            </div>

            {configured ? (
              <button
                type="button"
                onClick={onSignIn}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{dict.accountModal.continueWithGoogle}</span>
              </button>
            ) : (
              <div className="rounded-2xl border border-slate-900/10 bg-slate-900/5 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                {dict.accountModal.notConfiguredBanner}
              </div>
            )}
          </div>
        )}

        {/* Local JSON Backup & Restore — always available */}
        <div className="mt-5 border-t border-slate-900/10 pt-4 dark:border-white/10">
          <p className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {dict.accountModal.localBackupTitle}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="apple-glass-pill inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{dict.accountModal.exportBackup}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="apple-glass-pill inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{dict.accountModal.importBackup}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              aria-label={dict.accountModal.importBackupInputAria}
              onChange={(event) => {
                void handleFileSelected(event);
              }}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
