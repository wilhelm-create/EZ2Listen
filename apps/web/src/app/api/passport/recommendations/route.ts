import { NextRequest, NextResponse } from 'next/server';
import {
  fetchRadioBrowserStations,
  getAudiophilePublicStations,
  getCountryMusicGuide,
  getCuratedStationsForCountry,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getWorldExpandedStations,
  type CountryMusicGuide,
  type Station,
} from '@ez2listen/core';
import { getCountryName, normalizeCountryCode } from '../../../../lib/countries';
import { filterOnlineStations } from '../../../../lib/station-health';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function buildFallbackGuide(code: string): CountryMusicGuide {
  const name = getCountryName(code);
  return {
    countryCode: code,
    region: 'Europe',
    signatureGenres: ['Local Radio', 'Jazz & Lounge', 'Indie & Chill'],
    editorialTagline: `Representative live music and cultural streams from ${name}.`,
    curatedStationHints: [],
    representativeTags: ['music', 'jazz', 'indie', 'chillout'],
  };
}

function dedupeStations(stations: readonly Station[], limit: number): Station[] {
  const seen = new Set<string>();
  const result: Station[] = [];
  for (const station of stations) {
    const primaryUrl = station.streams[0]?.url?.trim().toLowerCase();
    const key = primaryUrl || station.id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(station);
    if (result.length >= limit) break;
  }
  return result;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const rawCountry = request.nextUrl.searchParams.get('country');
  const code = normalizeCountryCode(rawCountry);
  if (!code) {
    return NextResponse.json({ error: 'Invalid or missing country code.' }, { status: 400 });
  }

  const guide = getCountryMusicGuide(code) ?? buildFallbackGuide(code);
  const countryName = getCountryName(code);

  const curatedPool: Station[] = [
    ...getCuratedZeroAdStations(),
    ...getRadioParadiseStations(),
    ...getAudiophilePublicStations(),
    ...getWorldExpandedStations(),
    ...(code === 'RO' ? getRomaniaFallbackStations() : []),
  ];
  const curatedMatches = getCuratedStationsForCountry(code, curatedPool, 4);

  let liveMatches: Station[] = [];
  try {
    const fetched = await Promise.race([
      fetchRadioBrowserStations({ countryCode: code, limit: 8 }),
      new Promise<Station[]>((resolve) => setTimeout(() => resolve([]), 3500)),
    ]);
    if (fetched.length > 0) {
      liveMatches = await Promise.race([
        filterOnlineStations(fetched),
        new Promise<Station[]>((resolve) => setTimeout(() => resolve(fetched.slice(0, 4)), 2500)),
      ]);
    }
  } catch {
    liveMatches = [];
  }

  const stations = dedupeStations([...curatedMatches, ...liveMatches], 6);

  return NextResponse.json(
    {
      countryCode: code,
      countryName,
      guide,
      stations,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    },
  );
}
