'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CloudSyncProfileSchema,
  mergeCloudSyncProfiles,
  type CloudSyncProfile,
} from './cloud-sync-schema';
import { useI18n } from './i18n/context';
import { useWebPlayerStore } from './web-store';

export interface SyncUserProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

export interface UseGoogleDriveSyncResult {
  configured: boolean;
  loadingSession: boolean;
  user: SyncUserProfile | null;
  syncStatus: SyncStatus;
  lastSyncedAtIso: string | null;
  syncError: string | null;
  authError: string | null;
  clearAuthError: () => void;
  signIn: () => void;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (rawJson: string) => Promise<{ ok: boolean; error?: string }>;
}

const AUTO_PUSH_DEBOUNCE_MS = 1500;
const VISIBILITY_RESYNC_MIN_AGE_MS = 60_000;

type AuthErrorKey = 'not_configured' | 'cancelled' | 'invalid_state' | 'oauth_failed' | 'default';
type SyncErrorKey =
  | 'sessionExpired'
  | 'unableToSync'
  | 'cloudSaveFailed'
  | 'invalidJson'
  | 'invalidFormat'
  | 'importedLocalUploadFailed';

function mapAuthErrorCode(code: string | null): AuthErrorKey | null {
  if (!code) return null;
  switch (code) {
    case 'not_configured':
      return 'not_configured';
    case 'cancelled':
      return 'cancelled';
    case 'invalid_state':
      return 'invalid_state';
    case 'token_exchange_failed':
    case 'userinfo_failed':
    case 'oauth_failed':
      return 'oauth_failed';
    default:
      return 'default';
  }
}

function hasUserData(profile: CloudSyncProfile): boolean {
  return (
    profile.pinnedStationIds.length > 0 ||
    profile.likedSongs.length > 0 ||
    Object.keys(profile.deletedStationIds).length > 0 ||
    Object.keys(profile.deletedSongKeys).length > 0 ||
    profile.updatedAtIso !== '1970-01-01T00:00:00.000Z'
  );
}

export function useGoogleDriveSync(): UseGoogleDriveSyncResult {
  const { dict } = useI18n();
  const [configured, setConfigured] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);
  const [user, setUser] = useState<SyncUserProfile | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAtIso, setLastSyncedAtIso] = useState<string | null>(null);
  const [syncErrorKey, setSyncErrorKey] = useState<SyncErrorKey | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<AuthErrorKey | null>(null);

  const userRef = useRef<SyncUserProfile | null>(null);
  userRef.current = user;

  const driveFileIdRef = useRef<string | null>(null);
  const syncInFlightRef = useRef(false);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAppliedStampRef = useRef<string | null>(null);
  const lastSyncAttemptMsRef = useRef<number>(0);

  const clearAuthError = useCallback(() => {
    setAuthErrorCode(null);
  }, []);

  const pushProfileToDrive = useCallback(async (profile: CloudSyncProfile): Promise<boolean> => {
    if (!userRef.current) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      return false;
    }

    const query = driveFileIdRef.current
      ? `?fileId=${encodeURIComponent(driveFileIdRef.current)}`
      : '';

    const res = await fetch(`/api/sync/drive${query}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profile),
    });

    if (res.status === 401) {
      setUser(null);
      setSyncStatus('idle');
      setSyncErrorKey('sessionExpired');
      return false;
    }

    if (!res.ok) {
      throw new Error(`Sync upload failed (${res.status})`);
    }

    const payload = (await res.json()) as { fileId?: string; updatedAtIso?: string };
    if (typeof payload.fileId === 'string' && payload.fileId.length > 0) {
      driveFileIdRef.current = payload.fileId;
    }

    setLastSyncedAtIso(new Date().toISOString());
    setSyncStatus('synced');
    setSyncErrorKey(null);
    return true;
  }, []);

  const syncNow = useCallback(async (): Promise<void> => {
    if (!userRef.current || syncInFlightRef.current) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      return;
    }

    syncInFlightRef.current = true;
    lastSyncAttemptMsRef.current = Date.now();
    setSyncStatus('syncing');
    setSyncErrorKey(null);

    try {
      const getRes = await fetch('/api/sync/drive', { method: 'GET' });
      if (getRes.status === 401) {
        setUser(null);
        setSyncStatus('idle');
        setSyncErrorKey('sessionExpired');
        return;
      }
      if (!getRes.ok) {
        throw new Error(`Sync download failed (${getRes.status})`);
      }

      const remoteData = (await getRes.json()) as {
        fileId?: string | null;
        profile?: CloudSyncProfile | null;
      };
      if (typeof remoteData.fileId === 'string' && remoteData.fileId.length > 0) {
        driveFileIdRef.current = remoteData.fileId;
      } else {
        driveFileIdRef.current = null;
      }

      const store = useWebPlayerStore.getState();
      const localProfile = store.exportSyncProfile();

      if (remoteData.profile) {
        const parsedRemote = CloudSyncProfileSchema.safeParse(remoteData.profile);
        if (parsedRemote.success) {
          const merged = mergeCloudSyncProfiles(localProfile, parsedRemote.data);
          lastAppliedStampRef.current = merged.updatedAtIso;
          store.applySyncedProfile(merged);

          if (
            !remoteData.fileId ||
            JSON.stringify(merged) !== JSON.stringify(parsedRemote.data)
          ) {
            await pushProfileToDrive(merged);
          } else {
            setLastSyncedAtIso(new Date().toISOString());
            setSyncStatus('synced');
          }
          return;
        }
      }

      if (hasUserData(localProfile) || !remoteData.fileId) {
        await pushProfileToDrive(localProfile);
      } else {
        setLastSyncedAtIso(new Date().toISOString());
        setSyncStatus('synced');
      }
    } catch {
      setSyncStatus('error');
      setSyncErrorKey('unableToSync');
    } finally {
      syncInFlightRef.current = false;
    }
  }, [pushProfileToDrive]);

  // Load session on mount & clean OAuth redirect params
  useEffect(() => {
    if (typeof window === 'undefined') {
      setLoadingSession(false);
      return;
    }

    const url = new URL(window.location.href);
    const authErrParam = url.searchParams.get('authError');
    const driveSyncParam = url.searchParams.get('driveSync');
    if (authErrParam || driveSyncParam) {
      if (authErrParam) {
        setAuthErrorCode(mapAuthErrorCode(authErrParam));
      }
      url.searchParams.delete('authError');
      url.searchParams.delete('driveSync');
      const cleanedPath = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, '', cleanedPath || '/');
    }

    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/auth/session', { method: 'GET' });
        if (!res.ok) {
          if (!cancelled) setLoadingSession(false);
          return;
        }
        const data = (await res.json()) as {
          configured?: unknown;
          user?: SyncUserProfile | null;
        };
        if (cancelled) return;

        if (typeof data.configured === 'boolean') {
          setConfigured(data.configured);
        }
        if (data.user && typeof data.user.sub === 'string' && typeof data.user.email === 'string') {
          setUser(data.user);
          userRef.current = data.user;
          setLoadingSession(false);
          void syncNow();
          return;
        }
      } catch {
        // Ignore session fetch errors (offline or mocked fetch in tests)
      } finally {
        if (!cancelled) {
          setLoadingSession(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [syncNow]);

  // Debounced auto-push whenever local favorites/preferences change while signed in
  useEffect(() => {
    const unsubscribe = useWebPlayerStore.subscribe((state, prevState) => {
      if (!userRef.current) return;
      if (state.profileUpdatedAtIso === prevState.profileUpdatedAtIso) return;
      if (state.profileUpdatedAtIso === lastAppliedStampRef.current) return;

      if (pushTimerRef.current !== null) {
        clearTimeout(pushTimerRef.current);
      }

      pushTimerRef.current = setTimeout(() => {
        pushTimerRef.current = null;
        if (!userRef.current) return;
        setSyncStatus('syncing');
        const profile = useWebPlayerStore.getState().exportSyncProfile();
        void pushProfileToDrive(profile).catch(() => {
          setSyncStatus('error');
          setSyncErrorKey('cloudSaveFailed');
        });
      }, AUTO_PUSH_DEBOUNCE_MS);
    });

    return () => {
      unsubscribe();
      if (pushTimerRef.current !== null) {
        clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [pushProfileToDrive]);

  // Re-sync when returning online or revisiting tab after > 60s
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = (): void => {
      if (userRef.current) {
        void syncNow();
      }
    };

    const handleVisibility = (): void => {
      if (
        document.visibilityState === 'visible' &&
        userRef.current &&
        Date.now() - lastSyncAttemptMsRef.current > VISIBILITY_RESYNC_MIN_AGE_MS
      ) {
        void syncNow();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncNow]);

  const signIn = useCallback((): void => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('authError');
    url.searchParams.delete('driveSync');
    const returnTo = `${url.pathname}${url.search}` || '/';
    window.location.assign(`/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`);
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    if (pushTimerRef.current !== null) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session state even if network call fails
    }
    driveFileIdRef.current = null;
    userRef.current = null;
    setUser(null);
    setSyncStatus('idle');
    setLastSyncedAtIso(null);
    setSyncErrorKey(null);
  }, []);

  const exportBackupJson = useCallback((): void => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const profile = useWebPlayerStore.getState().exportSyncProfile();
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `ez2listen-backup-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, []);

  const importBackupJson = useCallback(
    async (rawJson: string): Promise<{ ok: boolean; error?: string }> => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        return { ok: false, error: dict.accountModal.syncErrors.invalidJson };
      }

      const validated = CloudSyncProfileSchema.safeParse(parsed);
      if (!validated.success) {
        return { ok: false, error: dict.accountModal.syncErrors.invalidFormat };
      }

      const store = useWebPlayerStore.getState();
      const merged = mergeCloudSyncProfiles(store.exportSyncProfile(), validated.data);
      merged.updatedAtIso = new Date().toISOString();
      lastAppliedStampRef.current = merged.updatedAtIso;
      store.applySyncedProfile(merged);

      if (userRef.current) {
        try {
          await pushProfileToDrive(merged);
        } catch {
          setSyncStatus('error');
          setSyncErrorKey('importedLocalUploadFailed');
        }
      }

      return { ok: true };
    },
    [pushProfileToDrive, dict],
  );

  const syncError = syncErrorKey ? dict.accountModal.syncErrors[syncErrorKey] : null;
  const authError = authErrorCode ? dict.accountModal.authErrors[authErrorCode] : null;

  return {
    configured,
    loadingSession,
    user,
    syncStatus,
    lastSyncedAtIso,
    syncError,
    authError,
    clearAuthError,
    signIn,
    signOut,
    syncNow,
    exportBackupJson,
    importBackupJson,
  };
}
