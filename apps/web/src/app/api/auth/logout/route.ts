import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  buildClearCookieOptions,
  isRequestHttps,
  readSessionFromRequest,
} from '../../../../lib/google-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = readSessionFromRequest(request);
  const tokenToRevoke = session?.refreshToken ?? session?.accessToken;

  if (tokenToRevoke) {
    try {
      await fetch('https://oauth2.googleapis.com/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ token: tokenToRevoke }).toString(),
      });
    } catch {
      // Best-effort token revocation; always clear local session cookie
    }
  }

  const response = NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    '',
    buildClearCookieOptions(isRequestHttps(request), '/'),
  );

  return response;
}
