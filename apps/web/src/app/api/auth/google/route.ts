import { NextResponse } from 'next/server';
import {
  GOOGLE_OAUTH_SCOPES,
  OAUTH_STATE_COOKIE_NAME,
  encryptJson,
  generateOAuthState,
  generatePkcePair,
  getAppOrigin,
  getGoogleAuthEnv,
  isGoogleAuthConfigured,
  isRequestHttps,
  sanitizeReturnTo,
  type OAuthStatePayload,
} from '../../../../lib/google-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<NextResponse> {
  const origin = getAppOrigin(request);
  const requestUrl = new URL(request.url);
  const returnTo = sanitizeReturnTo(requestUrl.searchParams.get('returnTo'));

  if (!isGoogleAuthConfigured()) {
    const fallbackUrl = new URL(returnTo, origin);
    fallbackUrl.searchParams.set('authError', 'not_configured');
    return NextResponse.redirect(fallbackUrl, {
      status: 302,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const { clientId, sessionSecret } = getGoogleAuthEnv();
  const state = generateOAuthState();
  const { codeVerifier, codeChallenge } = generatePkcePair();

  const statePayload: OAuthStatePayload = {
    state,
    codeVerifier,
    returnTo,
    createdAtMs: Date.now(),
  };

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', `${origin}/api/auth/google/callback`);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', GOOGLE_OAUTH_SCOPES);
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('include_granted_scopes', 'true');
  authUrl.searchParams.set('prompt', 'consent select_account');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  const response = NextResponse.redirect(authUrl.toString(), {
    status: 302,
    headers: { 'Cache-Control': 'no-store' },
  });

  response.cookies.set(OAUTH_STATE_COOKIE_NAME, encryptJson(statePayload, sessionSecret), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isRequestHttps(request),
    path: '/api/auth/google',
    maxAge: 600,
  });

  return response;
}
