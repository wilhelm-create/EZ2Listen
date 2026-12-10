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
import { getCountryMetrics, getCountryName, normalizeCountryCode } from '../../../../lib/countries';
import { filterOnlineStations } from '../../../../lib/station-health';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TALK_OR_NEWS_TAGS = new Set([
  'news',
  'talk',
  'sports',
  'sport',
  'politics',
  'speech',
  'religion',
  'sermon',
  'weather',
]);

const MUSIC_BOOST_TAGS = [
  'music',
  'folk',
  'traditional',
  'local',
  'indie',
  'pop',
  'jazz',
  'rock',
  'chillout',
  'lounge',
  'electronic',
  'classical',
  'world',
  'hits',
  'acoustic',
];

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

function scoreLocalMusicStation(
  station: Station,
  guide: CountryMusicGuide,
  countryNameLower: string,
): number {
  const tagsLower = station.tags.map((t) => t.toLowerCase());
  const nameLower = station.name.toLowerCase();
  let score = 0;

  const hasMusicTag = tagsLower.some((t) =>
    MUSIC_BOOST_TAGS.some((boost) => t.includes(boost)),
  );
  const hasTalkTag = tagsLower.some((t) => TALK_OR_NEWS_TAGS.has(t));

  if (hasTalkTag && !hasMusicTag) {
    score -= 40;
  } else if (hasMusicTag) {
    score += 20;
  }

  for (const repTag of guide.representativeTags) {
    const repLower = repTag.toLowerCase();
    if (tagsLower.some((t) => t.includes(repLower)) || nameLower.includes(repLower)) {
      score += 12;
    }
  }

  if (
    tagsLower.some((t) => t.includes(countryNameLower)) ||
    nameLower.includes(countryNameLower)
  ) {
    score += 10;
  }

  const maxBitrate = station.streams.reduce(
    (best, s) => Math.max(best, s.bitrateKbps ?? 0),
    0,
  );
  if (maxBitrate >= 192) score += 8;
  else if (maxBitrate >= 128) score += 4;

  return score;
}

function rankLocalMusicStations(
  stations: readonly Station[],
  guide: CountryMusicGuide,
  countryName: string,
): Station[] {
  const countryNameLower = countryName.toLowerCase();
  return [...stations].sort((a, b) => {
    const scoreA = scoreLocalMusicStation(a, guide, countryNameLower);
    const scoreB = scoreLocalMusicStation(b, guide, countryNameLower);
    return scoreB - scoreA;
  });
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
  const metrics = getCountryMetrics(code);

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
      fetchRadioBrowserStations({ countryCode: code, limit: 14 }),
      new Promise<Station[]>((resolve) => setTimeout(() => resolve([]), 3500)),
    ]);
    if (fetched.length > 0) {
      const online = await Promise.race([
        filterOnlineStations(fetched),
        new Promise<Station[]>((resolve) => setTimeout(() => resolve(fetched.slice(0, 8)), 2500)),
      ]);
      liveMatches = rankLocalMusicStations(online, guide, countryName);
    }
  } catch {
    liveMatches = [];
  }

  const stations = dedupeStations([...curatedMatches, ...liveMatches], 8);

  return NextResponse.json(
    {
      countryCode: code,
      countryName,
      metrics,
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
