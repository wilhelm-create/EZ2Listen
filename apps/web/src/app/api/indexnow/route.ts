import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const ALLOWED_HOSTS = new Set(['ez2listen.com', 'www.ez2listen.com']);
const MAX_URLS_PER_REQUEST = 10_000;

function keysMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length !== expectedBuf.length || expectedBuf.length === 0) {
    return false;
  }
  return timingSafeEqual(providedBuf, expectedBuf);
}

function extractProvidedKey(request: Request, bodyKey: unknown): string | null {
  const headerKey = request.headers.get('x-indexnow-key')?.trim();
  if (headerKey) {
    return headerKey;
  }

  const authHeader = request.headers.get('authorization')?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      return token;
    }
  }

  if (typeof bodyKey === 'string' && bodyKey.trim().length > 0) {
    return bodyKey.trim();
  }

  return null;
}

function validateHost(rawHost: unknown): string | null {
  if (rawHost === undefined) {
    return 'ez2listen.com';
  }
  if (typeof rawHost !== 'string') {
    return null;
  }
  const normalized = rawHost.trim().toLowerCase();
  return ALLOWED_HOSTS.has(normalized) ? normalized : null;
}

function validateUrlList(rawList: unknown, expectedHost: string): string[] | null {
  if (!Array.isArray(rawList) || rawList.length === 0 || rawList.length > MAX_URLS_PER_REQUEST) {
    return null;
  }

  const validated: string[] = [];
  for (const item of rawList) {
    if (typeof item !== 'string' || item.trim().length === 0) {
      return null;
    }
    try {
      const parsed = new URL(item.trim());
      if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== expectedHost) {
        return null;
      }
      validated.push(parsed.toString());
    } catch {
      return null;
    }
  }

  return Array.from(new Set(validated));
}

export async function POST(request: Request): Promise<NextResponse> {
  const configuredKey = process.env.INDEXNOW_KEY?.trim();
  if (!configuredKey) {
    return NextResponse.json(
      { ok: false, error: 'INDEXNOW_KEY is not configured' },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: 'Request body must be a JSON object' }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const providedKey = extractProvidedKey(request, record.key);
  if (!providedKey || !keysMatch(providedKey, configuredKey)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized: invalid IndexNow key' }, { status: 401 });
  }

  const host = validateHost(record.host);
  if (!host) {
    return NextResponse.json(
      { ok: false, error: 'Invalid host; expected ez2listen.com' },
      { status: 400 },
    );
  }

  const rawUrls = record.urlList ?? record.urls;
  const urlList = validateUrlList(rawUrls, host);
  if (!urlList) {
    return NextResponse.json(
      { ok: false, error: `urlList must contain 1..${MAX_URLS_PER_REQUEST} valid https://${host} URLs` },
      { status: 400 },
    );
  }

  try {
    const upstreamRes = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        host,
        key: configuredKey,
        keyLocation: `https://${host}/indexnow-key.txt`,
        urlList,
      }),
    });

    if (!upstreamRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: 'IndexNow upstream submission failed',
          upstreamStatus: upstreamRes.status,
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        host,
        submitted: urlList.length,
        upstreamStatus: upstreamRes.status,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to reach IndexNow endpoint' },
      { status: 502 },
    );
  }
}
