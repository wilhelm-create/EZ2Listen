import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { isGoogleAuthConfigured, readSessionFromRequest } from './google-auth';

export const LISTENER_COOKIE_NAME = 'ez2l_listener_id';
const LISTENER_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;
const LISTENER_ID_REGEX = /^[A-Za-z0-9:_-]{8,64}$/;

function readSigningSecret(): string {
  const passportSecret = (process.env.PASSPORT_SIGNING_SECRET ?? '').trim();
  if (passportSecret.length >= 16) return passportSecret;

  const authSecret = (process.env.AUTH_SESSION_SECRET ?? '').trim();
  if (authSecret.length >= 16) return authSecret;

  return '';
}

function getCookieSecretFallback(): string {
  const configured = readSigningSecret();
  if (configured) return configured;
  // Ephemeral per-process fallback so local/dev cookies still work without env secrets.
  const g = globalThis as typeof globalThis & { __ez2lEphemeralSecret?: string };
  if (!g.__ez2lEphemeralSecret) {
    g.__ez2lEphemeralSecret = randomBytes(32).toString('hex');
  }
  return g.__ez2lEphemeralSecret;
}

export function isPassportSigningConfigured(): boolean {
  return readSigningSecret().length >= 16;
}

function computeHmacBase64Url(secret: string, data: string): string {
  return createHmac('sha256', secret).update(data, 'utf8').digest('base64url').slice(0, 22);
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signPassportChallengePayload(encodedPayload: string): string | null {
  const secret = readSigningSecret();
  if (!secret || !encodedPayload) return null;
  return computeHmacBase64Url(secret, `passport-challenge:${encodedPayload}`);
}

export function verifyPassportChallengeToken(token: string): {
  valid: boolean;
  verified: boolean;
  payload: string;
} {
  const trimmed = token.trim();
  const dotIndex = trimmed.indexOf('.');
  if (dotIndex < 0) {
    return { valid: true, verified: false, payload: trimmed };
  }

  const payload = trimmed.slice(0, dotIndex);
  const signature = trimmed.slice(dotIndex + 1);
  if (!payload || !signature) {
    return { valid: false, verified: false, payload: '' };
  }

  const secret = readSigningSecret();
  if (!secret) {
    // Secret not configured on this server; cannot verify HMAC, allow unsigned decode if payload valid
    return { valid: true, verified: false, payload };
  }

  const expected = computeHmacBase64Url(secret, `passport-challenge:${payload}`);
  if (!safeTimingEqual(signature, expected)) {
    return { valid: false, verified: false, payload };
  }

  return { valid: true, verified: true, payload };
}

export function createNewListenerId(): string {
  return `anon_${randomBytes(12).toString('hex')}`;
}

export function createSignedListenerCookieValue(listenerId: string): string {
  const secret = getCookieSecretFallback();
  const sig = computeHmacBase64Url(secret, `listener:${listenerId}`);
  return `${listenerId}.${sig}`;
}

export function verifySignedListenerCookieValue(rawCookie: string | undefined): string | null {
  if (!rawCookie) return null;
  const dotIndex = rawCookie.indexOf('.');
  if (dotIndex <= 0) return null;
  const listenerId = rawCookie.slice(0, dotIndex);
  const sig = rawCookie.slice(dotIndex + 1);
  if (!LISTENER_ID_REGEX.test(listenerId) || !sig) return null;

  const secret = getCookieSecretFallback();
  const expected = computeHmacBase64Url(secret, `listener:${listenerId}`);
  if (!safeTimingEqual(sig, expected)) return null;
  return listenerId;
}

export function readListenerIdentity(
  request: NextRequest,
): { listenerId: string; source: 'google' | 'cookie' } | null {
  if (isGoogleAuthConfigured()) {
    const session = readSessionFromRequest(request);
    if (session?.user?.sub) {
      const digest = createHash('sha256').update(session.user.sub, 'utf8').digest('hex').slice(0, 24);
      return { listenerId: `g_${digest}`, source: 'google' };
    }
  }

  const rawCookie = request.cookies.get(LISTENER_COOKIE_NAME)?.value;
  const verifiedId = verifySignedListenerCookieValue(rawCookie);
  if (!verifiedId) return null;
  return { listenerId: verifiedId, source: 'cookie' };
}

export function getListenerCookieOptions() {
  return {
    name: LISTENER_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: LISTENER_COOKIE_MAX_AGE_SECONDS,
  };
}
