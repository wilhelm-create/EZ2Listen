import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import type { LikedSong, Station } from '@ez2listen/core';
import {
  createEmptyCloudSyncProfile,
  mergeCloudSyncProfiles,
  type CloudSyncProfile,
} from '../src/lib/cloud-sync-schema';
import {
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  decryptJson,
  encryptJson,
  generatePkcePair,
  sanitizeReturnTo,
  serializeSessionCookieValue,
  timingSafeEqualStr,
  type EncryptedSessionPayload,
  type OAuthStatePayload,
} from '../src/lib/google-auth';
import {
  DriveApiError,
  readDriveProfile,
  writeDriveProfile,
} from '../src/lib/google-drive-client';
import { GET as googleAuthGet } from '../src/app/api/auth/google/route';
import { GET as googleCallbackGet } from '../src/app/api/auth/google/callback/route';
import { GET as sessionGet } from '../src/app/api/auth/session/route';
import { POST as logoutPost } from '../src/app/api/auth/logout/route';
import { GET as driveSyncGet, PUT as driveSyncPut } from '../src/app/api/sync/drive/route';

const TEST_SECRET = 'test-session-secret-0123456789abcdef';

function makeStation(id: string, name: string): Station {
  return {
    id,
    providerId: 'radiobrowser',
    remoteId: id,
    name,
    adFreeTier: 'curated_protected',
    tags: ['jazz'],
    streams: [
      {
        url: `https://streams.example.org/${id}.mp3`,
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  };
}

function makeSong(canonicalKey: string, likedAtIso: string, overrides?: Partial<LikedSong>): LikedSong {
  return {
    canonicalKey,
    title: canonicalKey.split('::')[1] ?? 'Track',
    artist: canonicalKey.split('::')[0] ?? 'Artist',
    rawStreamTitle: canonicalKey,
    stationId: 'swiss:rsj',
    stationName: 'Radio Swiss Jazz',
    providerId: 'swiss',
    startedAtIso: '2026-01-01T10:00:00.000Z',
    likedAtIso,
    userTags: [],
    ...overrides,
  };
}

describe('Google Auth Crypto, PKCE & Open-Redirect Guard', () => {
  it('encrypts and decrypts JSON payloads with AES-256-GCM and rejects tampering/wrong secret', () => {
    const payload = { sub: '123', email: 'user@example.com', token: 'secret-token' };
    const token = encryptJson(payload, TEST_SECRET);
    expect(token.startsWith('v1.')).toBe(true);
    expect(decryptJson<typeof payload>(token, TEST_SECRET)).toEqual(payload);
    expect(decryptJson(token, 'wrong-secret-0123456789abcdef')).toBeNull();

    const parts = token.split('.');
    parts[3] = `${parts[3]!.slice(0, -2)}AA`;
    expect(decryptJson(parts.join('.'), TEST_SECRET)).toBeNull();
  });

  it('generates valid S256 PKCE codeVerifier and codeChallenge', () => {
    const { codeVerifier, codeChallenge } = generatePkcePair();
    expect(codeVerifier.length).toBeGreaterThanOrEqual(43);
    const expectedChallenge = createHash('sha256')
      .update(codeVerifier, 'ascii')
      .digest('base64url');
    expect(codeChallenge).toBe(expectedChallenge);
  });

  it('prevents open redirects in sanitizeReturnTo and compares secrets in constant time', () => {
    expect(sanitizeReturnTo(null)).toBe('/');
    expect(sanitizeReturnTo('https://evil.com')).toBe('/');
    expect(sanitizeReturnTo('//evil.com/steal')).toBe('/');
    expect(sanitizeReturnTo('/\\evil.com')).toBe('/');
    expect(sanitizeReturnTo('/download?stay=Popcorn')).toBe('/download?stay=Popcorn');

    expect(timingSafeEqualStr('abc123', 'abc123')).toBe(true);
    expect(timingSafeEqualStr('abc123', 'abc124')).toBe(false);
    expect(timingSafeEqualStr('short', 'much-longer-value')).toBe(false);
  });
});

describe('Cloud Sync Conflict-Free Merge (mergeCloudSyncProfiles)', () => {
  it('merges pinned stations, remote snapshots, liked songs, tombstones, and newest preferences', () => {
    const stationA = makeStation('rb:a', 'Station A');
    const stationB = makeStation('rb:b', 'Station B');
    const stationC = makeStation('rb:c', 'Station C');

    const local: CloudSyncProfile = {
      ...createEmptyCloudSyncProfile('2026-05-01T12:00:00.000Z'),
      pinnedStationIds: ['rb:a', 'rb:b'],
      favoriteStations: [stationA, stationB],
      pinnedStationTimestamps: {
        'rb:a': '2026-05-01T10:00:00.000Z',
        'rb:b': '2026-05-01T10:00:00.000Z',
      },
      deletedStationIds: {
        'rb:c': '2026-05-01T11:30:00.000Z',
      },
      likedSongs: [
        makeSong('miles davis::so what', '2026-05-01T09:00:00.000Z', {
          userTags: ['jazz'],
        }),
        makeSong('bill evans::waltz for debby', '2026-05-01T09:00:00.000Z'),
      ],
      deletedSongKeys: {
        'chet baker::almost blue': '2026-05-01T11:00:00.000Z',
      },
      preferences: {
        volume: 0.6,
        muted: false,
        strictAdFreeOnly: true,
        adShieldMode: 'music_bridge',
        activeEqPresetId: 'flat',
        eqBands: [],
      },
    };

    const remote: CloudSyncProfile = {
      ...createEmptyCloudSyncProfile('2026-05-01T13:00:00.000Z'),
      pinnedStationIds: ['rb:b', 'rb:c', 'rb:d'],
      favoriteStations: [stationB, stationC, makeStation('rb:d', 'Station D')],
      pinnedStationTimestamps: {
        'rb:b': '2026-05-01T10:00:00.000Z',
        'rb:c': '2026-05-01T10:30:00.000Z',
        'rb:d': '2026-05-01T12:30:00.000Z',
      },
      deletedStationIds: {
        // Station A was deleted on remote AFTER local pinned it
        'rb:a': '2026-05-01T12:15:00.000Z',
      },
      likedSongs: [
        makeSong('miles davis::so what', '2026-05-01T12:45:00.000Z', {
          userNote: 'Classic',
          userTags: ['trumpet'],
        }),
        makeSong('chet baker::almost blue', '2026-05-01T08:00:00.000Z'),
      ],
      deletedSongKeys: {
        'bill evans::waltz for debby': '2026-05-01T12:00:00.000Z',
      },
      preferences: {
        volume: 0.9,
        muted: false,
        strictAdFreeOnly: true,
        adShieldMode: 'auto_mute',
        activeEqPresetId: 'jazz',
        eqBands: [{ frequencyHz: 1000, gainDb: 3 }],
        theme: 'dark',
      },
    };

    const merged = mergeCloudSyncProfiles(local, remote);

    // rb:a deleted at 12:15 > pin 10:00 -> excluded
    // rb:c deleted at 11:30 > pin 10:30 -> excluded
    // rb:b & rb:d kept
    expect(merged.pinnedStationIds).toEqual(['rb:b', 'rb:d']);
    expect(merged.favoriteStations.map((s) => s.id)).toEqual(['rb:b', 'rb:d']);

    // chet baker deleted at 11:00 > liked 08:00 -> excluded
    // bill evans deleted at 12:00 > liked 09:00 -> excluded
    // miles davis merged with preserved tags + note
    expect(merged.likedSongs).toHaveLength(1);
    expect(merged.likedSongs[0]?.canonicalKey).toBe('miles davis::so what');
    expect(merged.likedSongs[0]?.userNote).toBe('Classic');
    expect(merged.likedSongs[0]?.userTags).toEqual(expect.arrayContaining(['jazz', 'trumpet']));

    // Remote is newer (13:00 vs 12:00) so remote preferences win
    expect(merged.preferences.volume).toBe(0.9);
    expect(merged.preferences.adShieldMode).toBe('auto_mute');
    expect(merged.preferences.theme).toBe('dark');
  });
});

describe('Google Drive Client (readDriveProfile / writeDriveProfile)', () => {
  it('returns null when no appDataFolder file exists, and reads valid profile when present', async () => {
    const emptyFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ files: [] }), { status: 200 }),
    ) as unknown as typeof fetch;

    expect(await readDriveProfile('token-1', emptyFetch)).toEqual({
      fileId: null,
      profile: null,
    });

    const sampleProfile = createEmptyCloudSyncProfile('2026-05-01T12:00:00.000Z');
    const foundFetch = vi.fn(async (url: RequestInfo | URL) => {
      const s = String(url);
      if (s.includes('spaces=appDataFolder')) {
        return new Response(JSON.stringify({ files: [{ id: 'file-123' }] }), { status: 200 });
      }
      return new Response(JSON.stringify(sampleProfile), { status: 200 });
    }) as unknown as typeof fetch;

    const readResult = await readDriveProfile('token-1', foundFetch);
    expect(readResult.fileId).toBe('file-123');
    expect(readResult.profile?.updatedAtIso).toBe('2026-05-01T12:00:00.000Z');
  });

  it('creates multipart file when none exists, patches existing file, and falls back to create on 404', async () => {
    const sampleProfile = createEmptyCloudSyncProfile('2026-05-01T12:00:00.000Z');

    const createFetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      const s = String(url);
      if (s.includes('uploadType=multipart') && init?.method === 'POST') {
        expect(String(init.body)).toContain('appDataFolder');
        expect(String(init.body)).toContain('ez2listen-profile-v1.json');
        return new Response(JSON.stringify({ id: 'created-id' }), { status: 200 });
      }
      return new Response(JSON.stringify({ files: [] }), { status: 200 });
    }) as unknown as typeof fetch;

    const created = await writeDriveProfile('token-1', sampleProfile, null, createFetch);
    expect(created.fileId).toBe('created-id');

    const patch404FallbackFetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      const s = String(url);
      if (init?.method === 'PATCH') {
        return new Response('Not Found', { status: 404 });
      }
      if (init?.method === 'POST' && s.includes('uploadType=multipart')) {
        return new Response(JSON.stringify({ id: 'recreated-id' }), { status: 200 });
      }
      throw new DriveApiError('Unexpected call', 500);
    }) as unknown as typeof fetch;

    const recreated = await writeDriveProfile(
      'token-1',
      sampleProfile,
      'stale-file-id',
      patch404FallbackFetch,
    );
    expect(recreated.fileId).toBe('recreated-id');
  });
});

describe('OAuth & Google Drive Sync Route Handlers', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'test-client-secret';
    process.env.AUTH_SESSION_SECRET = TEST_SECRET;
    process.env.GOOGLE_OAUTH_REDIRECT_ORIGIN = 'https://ez2listen.com';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('GET /api/auth/google handles unconfigured state and sets PKCE state cookie when configured', async () => {
    delete process.env.GOOGLE_CLIENT_ID;
    const unconfiguredRes = await googleAuthGet(
      new Request('https://ez2listen.com/api/auth/google'),
    );
    expect(unconfiguredRes.status).toBe(302);
    expect(unconfiguredRes.headers.get('location')).toBe(
      'https://ez2listen.com/?authError=not_configured',
    );

    process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
    const configuredRes = await googleAuthGet(
      new Request('https://ez2listen.com/api/auth/google?returnTo=/'),
    );
    expect(configuredRes.status).toBe(302);
    const location = configuredRes.headers.get('location') ?? '';
    expect(location).toContain('https://accounts.google.com/o/oauth2/v2/auth');
    expect(location).toContain('drive.appdata');
    expect(location).toContain('code_challenge_method=S256');
    const setCookie = configuredRes.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain(`${OAUTH_STATE_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain('httponly');
  });

  it('GET /api/auth/google/callback handles cancel/invalid state and completes full OAuth token exchange', async () => {
    const cancelRes = await googleCallbackGet(
      new NextRequest('https://ez2listen.com/api/auth/google/callback?error=access_denied'),
    );
    expect(cancelRes.status).toBe(302);
    expect(cancelRes.headers.get('location')).toBe('https://ez2listen.com/?authError=cancelled');

    const badStateRes = await googleCallbackGet(
      new NextRequest('https://ez2listen.com/api/auth/google/callback?code=abc&state=wrong'),
    );
    expect(badStateRes.status).toBe(302);
    expect(badStateRes.headers.get('location')).toBe(
      'https://ez2listen.com/?authError=invalid_state',
    );

    const statePayload: OAuthStatePayload = {
      state: 'valid-state-xyz',
      codeVerifier: 'verifier-123456789',
      returnTo: '/',
      createdAtMs: Date.now(),
    };
    const encryptedState = encryptJson(statePayload, TEST_SECRET);

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === 'https://oauth2.googleapis.com/token') {
        return new Response(
          JSON.stringify({
            access_token: 'access-tok-1',
            refresh_token: 'refresh-tok-1',
            expires_in: 3600,
          }),
          { status: 200 },
        );
      }
      if (url === 'https://openidconnect.googleapis.com/v1/userinfo') {
        return new Response(
          JSON.stringify({
            sub: 'google-sub-1',
            email: 'listener@gmail.com',
            name: 'Radio Listener',
            picture: 'https://lh3.googleusercontent.com/avatar.png',
          }),
          { status: 200 },
        );
      }
      return new Response('Not Found', { status: 404 });
    }) as typeof fetch;

    const okReq = new NextRequest(
      'https://ez2listen.com/api/auth/google/callback?code=auth-code-1&state=valid-state-xyz',
      {
        headers: {
          cookie: `${OAUTH_STATE_COOKIE_NAME}=${encodeURIComponent(encryptedState)}`,
        },
      },
    );

    const okRes = await googleCallbackGet(okReq);
    expect(okRes.status).toBe(302);
    expect(okRes.headers.get('location')).toBe('https://ez2listen.com/?driveSync=1');
    const setCookie = okRes.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain(`${SESSION_COOKIE_NAME}=`);
  });

  it('GET /api/auth/session returns user without leaking tokens and POST /api/auth/logout clears cookie', async () => {
    const sessionPayload: EncryptedSessionPayload = {
      user: {
        sub: 'google-sub-1',
        email: 'listener@gmail.com',
        name: 'Radio Listener',
      },
      accessToken: 'secret-access-token',
      refreshToken: 'secret-refresh-token',
      expiresAtMs: Date.now() + 3600_000,
      issuedAtMs: Date.now(),
    };
    const cookieVal = serializeSessionCookieValue(sessionPayload);

    const sessionRes = await sessionGet(
      new NextRequest('https://ez2listen.com/api/auth/session', {
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
        },
      }),
    );
    expect(sessionRes.status).toBe(200);
    const bodyText = await sessionRes.text();
    expect(bodyText).not.toContain('secret-access-token');
    expect(bodyText).not.toContain('secret-refresh-token');
    const parsed = JSON.parse(bodyText) as { configured: boolean; user: { email: string } };
    expect(parsed.configured).toBe(true);
    expect(parsed.user.email).toBe('listener@gmail.com');

    globalThis.fetch = vi.fn().mockResolvedValue(new Response('', { status: 200 })) as typeof fetch;
    const logoutRes = await logoutPost(
      new NextRequest('https://ez2listen.com/api/auth/logout', {
        method: 'POST',
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
        },
      }),
    );
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get('set-cookie')).toContain(`${SESSION_COOKIE_NAME}=;`);
  });

  it('GET and PUT /api/sync/drive require auth, refresh expired access tokens, and sync profile', async () => {
    const unauthRes = await driveSyncGet(
      new NextRequest('https://ez2listen.com/api/sync/drive'),
    );
    expect(unauthRes.status).toBe(401);

    const expiredSession: EncryptedSessionPayload = {
      user: {
        sub: 'google-sub-1',
        email: 'listener@gmail.com',
      },
      accessToken: 'expired-access-token',
      refreshToken: 'valid-refresh-token',
      expiresAtMs: Date.now() - 10_000,
      issuedAtMs: Date.now() - 3600_000,
    };
    const cookieVal = serializeSessionCookieValue(expiredSession);
    const profile = createEmptyCloudSyncProfile('2026-05-01T14:00:00.000Z');
    profile.pinnedStationIds = ['swiss:rsj'];

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === 'https://oauth2.googleapis.com/token') {
        return new Response(
          JSON.stringify({
            access_token: 'fresh-access-token',
            expires_in: 3600,
          }),
          { status: 200 },
        );
      }
      if (url.includes('spaces=appDataFolder')) {
        expect(new Headers(init?.headers).get('authorization')).toBe('Bearer fresh-access-token');
        return new Response(JSON.stringify({ files: [{ id: 'drive-file-1' }] }), { status: 200 });
      }
      if (url.includes('/drive/v3/files/drive-file-1?alt=media')) {
        return new Response(JSON.stringify(profile), { status: 200 });
      }
      if (init?.method === 'PATCH' && url.includes('drive-file-1')) {
        return new Response(JSON.stringify({ id: 'drive-file-1' }), { status: 200 });
      }
      return new Response('Unexpected', { status: 500 });
    }) as typeof fetch;

    const getRes = await driveSyncGet(
      new NextRequest('https://ez2listen.com/api/sync/drive', {
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
        },
      }),
    );
    expect(getRes.status).toBe(200);
    // Refreshed session cookie must be rotated on response
    expect(getRes.headers.get('set-cookie')).toContain(`${SESSION_COOKIE_NAME}=`);
    const getBody = (await getRes.json()) as { fileId: string; profile: CloudSyncProfile };
    expect(getBody.fileId).toBe('drive-file-1');
    expect(getBody.profile.pinnedStationIds).toEqual(['swiss:rsj']);

    // Invalid payload rejected with 400
    const badPutRes = await driveSyncPut(
      new NextRequest('https://ez2listen.com/api/sync/drive', {
        method: 'PUT',
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ version: 99 }),
      }),
    );
    expect(badPutRes.status).toBe(400);

    // Valid PUT succeeds
    const okPutRes = await driveSyncPut(
      new NextRequest('https://ez2listen.com/api/sync/drive?fileId=drive-file-1', {
        method: 'PUT',
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(cookieVal)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      }),
    );
    expect(okPutRes.status).toBe(200);
    const putBody = (await okPutRes.json()) as { fileId: string };
    expect(putBody.fileId).toBe('drive-file-1');
  });
});
