import { NextRequest, NextResponse } from 'next/server';
import { CloudSyncProfileSchema } from '../../../../lib/cloud-sync-schema';
import {
  SESSION_COOKIE_NAME,
  buildClearCookieOptions,
  buildSessionCookieOptions,
  ensureFreshAccessToken,
  isGoogleAuthConfigured,
  isRequestHttps,
  readSessionFromRequest,
  serializeSessionCookieValue,
} from '../../../../lib/google-auth';
import {
  DriveApiError,
  readDriveProfile,
  writeDriveProfile,
} from '../../../../lib/google-drive-client';

export const dynamic = 'force-dynamic';

const MAX_SYNC_BODY_BYTES = 1_500_000;

function jsonNoStore(body: unknown, status: number): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function unauthorizedResponse(request: NextRequest, message: string): NextResponse {
  const res = jsonNoStore({ error: message }, 401);
  res.cookies.set(
    SESSION_COOKIE_NAME,
    '',
    buildClearCookieOptions(isRequestHttps(request), '/'),
  );
  return res;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!isGoogleAuthConfigured()) {
    return jsonNoStore({ error: 'Google Drive sync is not configured' }, 503);
  }

  const session = readSessionFromRequest(request);
  if (!session) {
    return unauthorizedResponse(request, 'Unauthorized');
  }

  const fresh = await ensureFreshAccessToken(session);
  if (!fresh) {
    return unauthorizedResponse(request, 'Session expired');
  }

  try {
    const result = await readDriveProfile(fresh.session.accessToken);
    const res = jsonNoStore(result, 200);
    if (fresh.refreshed) {
      res.cookies.set(
        SESSION_COOKIE_NAME,
        serializeSessionCookieValue(fresh.session),
        buildSessionCookieOptions(isRequestHttps(request)),
      );
    }
    return res;
  } catch (error) {
    if (error instanceof DriveApiError && error.status === 401) {
      return unauthorizedResponse(request, 'Google Drive authorization expired');
    }
    return jsonNoStore({ error: 'Failed to read Google Drive profile' }, 502);
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  if (!isGoogleAuthConfigured()) {
    return jsonNoStore({ error: 'Google Drive sync is not configured' }, 503);
  }

  const session = readSessionFromRequest(request);
  if (!session) {
    return unauthorizedResponse(request, 'Unauthorized');
  }

  const fresh = await ensureFreshAccessToken(session);
  if (!fresh) {
    return unauthorizedResponse(request, 'Session expired');
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonNoStore({ error: 'Unable to read request body' }, 400);
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_SYNC_BODY_BYTES) {
    return jsonNoStore({ error: 'Profile payload exceeds 1.5 MB limit' }, 413);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return jsonNoStore({ error: 'Invalid JSON payload' }, 400);
  }

  const validated = CloudSyncProfileSchema.safeParse(parsedJson);
  if (!validated.success) {
    return jsonNoStore({ error: 'Invalid sync profile payload' }, 400);
  }

  const fileIdParam = new URL(request.url).searchParams.get('fileId');

  try {
    const result = await writeDriveProfile(
      fresh.session.accessToken,
      validated.data,
      fileIdParam ? fileIdParam : undefined,
    );
    const res = jsonNoStore(result, 200);
    if (fresh.refreshed) {
      res.cookies.set(
        SESSION_COOKIE_NAME,
        serializeSessionCookieValue(fresh.session),
        buildSessionCookieOptions(isRequestHttps(request)),
      );
    }
    return res;
  } catch (error) {
    if (error instanceof DriveApiError && error.status === 401) {
      return unauthorizedResponse(request, 'Google Drive authorization expired');
    }
    return jsonNoStore({ error: 'Failed to write Google Drive profile' }, 502);
  }
}
