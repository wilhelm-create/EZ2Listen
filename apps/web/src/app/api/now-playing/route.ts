import { NextResponse } from 'next/server';
import type { ProviderId } from '@ez2listen/core';
import { fetchLiveNowPlaying, isSafePublicHttpsUrl } from '../../../lib/now-playing-fetcher';

const VALID_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'radioparadise',
  'flacradio',
  'rondo',
  'fluxfm',
  'kexp',
  'wqxr',
  'dublab',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'nts',
  'nightride',
  'concertzender',
  'publicradio',
  'indieradio',
  'radiobrowser',
  'soundscape',
  'custom',
]);

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const stationId = url.searchParams.get('stationId')?.trim() ?? '';
  const providerParam = url.searchParams.get('providerId')?.trim() ?? 'custom';
  const streamUrl = url.searchParams.get('streamUrl')?.trim() || undefined;
  const stationName = url.searchParams.get('stationName')?.trim() || undefined;

  if (!stationId) {
    return NextResponse.json(
      { error: 'Missing required query parameter: stationId' },
      { status: 400 },
    );
  }

  if (!VALID_PROVIDERS.has(providerParam as ProviderId)) {
    return NextResponse.json(
      { error: `Invalid providerId: ${providerParam}` },
      { status: 400 },
    );
  }

  const providerId = providerParam as ProviderId;
  const isProcedural =
    providerId === 'soundscape' || Boolean(streamUrl?.startsWith('procedural://soundscape/'));

  if (streamUrl && !isProcedural && !isSafePublicHttpsUrl(streamUrl)) {
    return NextResponse.json(
      { error: 'Unsafe or invalid streamUrl. Only public HTTPS URLs are allowed.' },
      { status: 400 },
    );
  }

  const result = await fetchLiveNowPlaying({
    stationId,
    providerId,
    streamUrl,
    stationName,
  });

  return NextResponse.json(result, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=20',
    },
  });
}
