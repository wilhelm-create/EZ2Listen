import { NextRequest, NextResponse } from 'next/server';
import {
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  buildClearCookieOptions,
  buildSessionCookieOptions,
  decryptJson,
  getAppOrigin,
  getGoogleAuthEnv,
  isGoogleAuthConfigured,
  isRequestHttps,
  readCookieValue,
  sanitizeReturnTo,
  serializeSessionCookieValue,
  timingSafeEqualStr,
  type EncryptedSessionPayload,
  type OAuthStatePayload,
} from '../../../../../lib/google-auth';

export const dynamic = 'force-dynamic';

const OAUTH_STATE_TTL_MS = 10 * 60_000;

interface GoogleTokenExchangeResponse {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
}

interface GoogleUserInfoResponse {
  sub?: string;
  email?: string;
  name?: string;
  picture?: string;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const origin = getAppOrigin(request);
  const url = new URL(request.url);
  const isHttps = isRequestHttps(request);

  let returnTo = '/';
  let parsedState: OAuthStatePayload | null = null;

  if (isGoogleAuthConfigured()) {
    const { sessionSecret } = getGoogleAuthEnv();
    const rawStateCookie = readCookieValue(request, OAUTH_STATE_COOKIE_NAME);
    if (rawStateCookie) {
      parsedState = decryptJson<OAuthStatePayload>(rawStateCookie, sessionSecret);
      if (parsedState?.returnTo) {
        returnTo = sanitizeReturnTo(parsedState.returnTo);
      }
    }
  }

  const redirectWithError = (errorCode: string): NextResponse => {
    const target = new URL(returnTo, origin);
    target.searchParams.set('authError', errorCode);
    const res = NextResponse.redirect(target, {
      status: 302,
      headers: { 'Cache-Control': 'no-store' },
    });
    res.cookies.set(
      OAUTH_STATE_COOKIE_NAME,
      '',
      buildClearCookieOptions(isHttps, '/api/auth/google'),
    );
    return res;
  };

  if (!isGoogleAuthConfigured()) {
    return redirectWithError('not_configured');
  }

  if (url.searchParams.get('error')) {
    return redirectWithError('cancelled');
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  if (
    !code ||
    !state ||
    !parsedState ||
    !parsedState.state ||
    !parsedState.codeVerifier ||
    Date.now() - parsedState.createdAtMs > OAUTH_STATE_TTL_MS ||
    !timingSafeEqualStr(state, parsedState.state)
  ) {
    return redirectWithError('invalid_state');
  }

  const { clientId, clientSecret } = getGoogleAuthEnv();
  const redirectUri = `${origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
        code_verifier: parsedState.codeVerifier,
      }).toString(),
    });

    if (!tokenRes.ok) {
      return redirectWithError('token_exchange_failed');
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenExchangeResponse;
    if (!tokenData.access_token) {
      return redirectWithError('token_exchange_failed');
    }

    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    if (!userInfoRes.ok) {
      return redirectWithError('userinfo_failed');
    }

    const userInfo = (await userInfoRes.json()) as GoogleUserInfoResponse;
    if (!userInfo.sub || !userInfo.email) {
      return redirectWithError('userinfo_failed');
    }

    const expiresInSec =
      typeof tokenData.expires_in === 'number' && tokenData.expires_in > 0
        ? tokenData.expires_in
        : 3600;

    const sessionPayload: EncryptedSessionPayload = {
      user: {
        sub: userInfo.sub,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      },
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAtMs: Date.now() + expiresInSec * 1000,
      issuedAtMs: Date.now(),
    };

    const successTarget = new URL(returnTo, origin);
    successTarget.searchParams.set('driveSync', '1');

    const response = NextResponse.redirect(successTarget, {
      status: 302,
      headers: { 'Cache-Control': 'no-store' },
    });

    response.cookies.set(
      SESSION_COOKIE_NAME,
      serializeSessionCookieValue(sessionPayload),
      buildSessionCookieOptions(isHttps),
    );
    response.cookies.set(
      OAUTH_STATE_COOKIE_NAME,
      '',
      buildClearCookieOptions(isHttps, '/api/auth/google'),
    );

    return response;
  } catch {
    return redirectWithError('oauth_failed');
  }
}
