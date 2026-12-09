import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

export const SESSION_COOKIE_NAME = 'ez2l_session';
export const OAUTH_STATE_COOKIE_NAME = 'ez2l_oauth_state';
export const GOOGLE_OAUTH_SCOPES =
  'openid email profile https://www.googleapis.com/auth/drive.appdata';

const SESSION_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 days
const TOKEN_REFRESH_LEEWAY_MS = 60_000;

export interface GoogleUserProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

export interface EncryptedSessionPayload {
  user: GoogleUserProfile;
  accessToken: string;
  refreshToken?: string;
  expiresAtMs: number;
  issuedAtMs: number;
}

export interface OAuthStatePayload {
  state: string;
  codeVerifier: string;
  returnTo: string;
  createdAtMs: number;
}

export interface GoogleAuthEnv {
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  redirectOrigin?: string;
}

function readTrimmedEnv(name: string): string {
  return (process.env[name] ?? '').trim();
}

export function isGoogleAuthConfigured(): boolean {
  const clientId = readTrimmedEnv('GOOGLE_CLIENT_ID');
  const clientSecret = readTrimmedEnv('GOOGLE_CLIENT_SECRET');
  const sessionSecret = readTrimmedEnv('AUTH_SESSION_SECRET');
  return clientId.length > 0 && clientSecret.length > 0 && sessionSecret.length >= 16;
}

export function getGoogleAuthEnv(): GoogleAuthEnv {
  const clientId = readTrimmedEnv('GOOGLE_CLIENT_ID');
  const clientSecret = readTrimmedEnv('GOOGLE_CLIENT_SECRET');
  const sessionSecret = readTrimmedEnv('AUTH_SESSION_SECRET');
  const redirectOrigin = readTrimmedEnv('GOOGLE_OAUTH_REDIRECT_ORIGIN');

  if (!clientId || !clientSecret || sessionSecret.length < 16) {
    throw new Error(
      'Google OAuth is not configured. Required: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, AUTH_SESSION_SECRET (min 16 chars).',
    );
  }

  return {
    clientId,
    clientSecret,
    sessionSecret,
    redirectOrigin: redirectOrigin ? redirectOrigin.replace(/\/+$/, '') : undefined,
  };
}

export function getAppOrigin(request: Request): string {
  const configuredOrigin = readTrimmedEnv('GOOGLE_OAUTH_REDIRECT_ORIGIN').replace(/\/+$/, '');
  if (configuredOrigin) {
    return configuredOrigin;
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (forwardedHost) {
    const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : 'https';
    return `${proto}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

export function sanitizeReturnTo(raw: string | null): string {
  if (!raw) return '/';
  const cleaned = raw.replace(/[\r\n\t\0]/g, '').trim();
  if (!cleaned.startsWith('/') || cleaned.startsWith('//') || cleaned.startsWith('/\\')) {
    return '/';
  }
  return cleaned;
}

function deriveAesKey(secret: string): Buffer {
  return createHash('sha256').update(secret, 'utf8').digest();
}

export function encryptJson(data: unknown, secret: string): string {
  const key = deriveAesKey(secret);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(data), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1.${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptJson<T>(token: string, secret: string): T | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;

  try {
    const iv = Buffer.from(parts[1]!, 'base64url');
    const tag = Buffer.from(parts[2]!, 'base64url');
    const ciphertext = Buffer.from(parts[3]!, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) return null;

    const key = deriveAesKey(secret);
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = randomBytes(32).toString('base64url');
  const codeChallenge = createHash('sha256').update(codeVerifier, 'ascii').digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function generateOAuthState(): string {
  return randomBytes(24).toString('base64url');
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a, 'utf8').digest();
  const hashB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(hashA, hashB);
}

function readCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === name) {
      const value = pair.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}

export function readCookieValue(request: Request | NextRequest, name: string): string | null {
  if ('cookies' in request && typeof request.cookies?.get === 'function') {
    const fromNext = request.cookies.get(name)?.value;
    if (fromNext) return fromNext;
  }
  return readCookieFromHeader(request.headers.get('cookie'), name);
}

export function readSessionFromRequest(
  request: Request | NextRequest,
): EncryptedSessionPayload | null {
  if (!isGoogleAuthConfigured()) return null;
  const { sessionSecret } = getGoogleAuthEnv();
  const rawCookie = readCookieValue(request, SESSION_COOKIE_NAME);
  if (!rawCookie) return null;

  const parsed = decryptJson<EncryptedSessionPayload>(rawCookie, sessionSecret);
  if (
    !parsed ||
    !parsed.user ||
    typeof parsed.user.sub !== 'string' ||
    typeof parsed.user.email !== 'string' ||
    typeof parsed.accessToken !== 'string' ||
    typeof parsed.expiresAtMs !== 'number'
  ) {
    return null;
  }

  return parsed;
}

export function serializeSessionCookieValue(session: EncryptedSessionPayload): string {
  const { sessionSecret } = getGoogleAuthEnv();
  return encryptJson(session, sessionSecret);
}

export function isRequestHttps(request: Request): boolean {
  const origin = getAppOrigin(request);
  return origin.startsWith('https://');
}

export function buildSessionCookieOptions(isHttps: boolean): {
  httpOnly: true;
  sameSite: 'lax';
  secure: boolean;
  path: string;
  maxAge: number;
} {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function buildClearCookieOptions(
  isHttps: boolean,
  path = '/',
): {
  httpOnly: true;
  sameSite: 'lax';
  secure: boolean;
  path: string;
  maxAge: number;
} {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path,
    maxAge: 0,
  };
}

interface GoogleTokenRefreshResponse {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  error?: string;
}

export async function ensureFreshAccessToken(
  session: EncryptedSessionPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<{ session: EncryptedSessionPayload; refreshed: boolean } | null> {
  if (session.expiresAtMs > Date.now() + TOKEN_REFRESH_LEEWAY_MS) {
    return { session, refreshed: false };
  }

  if (!session.refreshToken) {
    return null;
  }

  const { clientId, clientSecret } = getGoogleAuthEnv();
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: session.refreshToken,
    grant_type: 'refresh_token',
  });

  try {
    const response = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      return null;
    }

    const tokenData = (await response.json()) as GoogleTokenRefreshResponse;
    if (!tokenData.access_token) {
      return null;
    }

    const expiresInSec =
      typeof tokenData.expires_in === 'number' && tokenData.expires_in > 0
        ? tokenData.expires_in
        : 3600;

    return {
      refreshed: true,
      session: {
        ...session,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token ?? session.refreshToken,
        expiresAtMs: Date.now() + expiresInSec * 1000,
      },
    };
  } catch {
    return null;
  }
}
