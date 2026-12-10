import { NextRequest, NextResponse } from 'next/server';
import {
  fetchRadioBrowserStations,
  getAudiophilePublicStations,
  getCountryMusicGuide,
  getCuratedStationsForCountry,
  getCuratedZeroAdStations,
  getLocalMusicTagsForCountry,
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

const GENERIC_INTERNATIONAL_TAGS = new Set([
  'top 40',
  'top40',
  'chr',
  'hot ac',
  'eurodance',
]);

const FOLK_AND_LOCAL_KEYWORDS = [
  'folk',
  'traditional',
  'populara',
  'folclor',
  'etno',
  'chanson',
  'fado',
  'flamenco',
  'rebetiko',
  'laika',
  'volksmusik',
  'schlager',
  'tango',
  'mariachi',
  'ranchera',
  'sertanejo',
  'samba',
  'mpb',
  'vallenato',
  'cumbia',
  'reggae',
  'celtic',
  'irish',
  'enka',
  'bollywood',
  'turku',
  'narodna',
  'mulatos',
  'dangdut',
  'amapiano',
  'highlife',
  'afrobeats',
  'chaabi',
  'gnawa',
  'dansband',
  'iskelma',
  'domaca',
  'klapa',
];

function buildFallbackGuide(code: string, countryName: string): CountryMusicGuide {
  return {
    countryCode: code,
    region: 'Europe',
    signatureGenres: [`${countryName} Folk`, 'Traditional Music', 'Local Acoustic'],
    editorialTagline: `Authentic local, folk, and traditional music streams from ${countryName}.`,
    curatedStationHints: [],
    representativeTags: ['folk', 'traditional', countryName.toLowerCase()],
    localMusicTags: ['folk', 'traditional', countryName.toLowerCase()],
  };
}

function scoreLocalMusicStation(
  station: Station,
  guide: CountryMusicGuide,
  countryNameLower: string,
  matchedLocalTagIds: ReadonlySet<string>,
): number {
  const tagsLower = station.tags.map((t) => t.toLowerCase());
  const nameLower = station.name.toLowerCase();
  let score = 0;

  if (matchedLocalTagIds.has(station.id)) {
    score += 35;
  }

  const hasFolkOrLocalKeyword =
    tagsLower.some((t) => FOLK_AND_LOCAL_KEYWORDS.some((kw) => t.includes(kw))) ||
    FOLK_AND_LOCAL_KEYWORDS.some((kw) => nameLower.includes(kw));

  if (hasFolkOrLocalKeyword) {
    score += 25;
  }

  const hasTalkTag = tagsLower.some((t) => TALK_OR_NEWS_TAGS.has(t));
  if (hasTalkTag && !hasFolkOrLocalKeyword) {
    score -= 45;
  }

  const isGenericTop40 = tagsLower.some((t) => GENERIC_INTERNATIONAL_TAGS.has(t));
  if (isGenericTop40 && !hasFolkOrLocalKeyword) {
    score -= 15;
  }

  for (const tag of [...guide.localMusicTags, ...guide.representativeTags]) {
    const tagLower = tag.toLowerCase();
    if (tagsLower.some((t) => t.includes(tagLower)) || nameLower.includes(tagLower)) {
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
  matchedLocalTagIds: ReadonlySet<string>,
): Station[] {
  const countryNameLower = countryName.toLowerCase();
  return [...stations].sort((a, b) => {
    const scoreA = scoreLocalMusicStation(a, guide, countryNameLower, matchedLocalTagIds);
    const scoreB = scoreLocalMusicStation(b, guide, countryNameLower, matchedLocalTagIds);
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

  const countryName = getCountryName(code);
  const guide = getCountryMusicGuide(code) ?? buildFallbackGuide(code, countryName);
  const metrics = getCountryMetrics(code);
  const localTags = getLocalMusicTagsForCountry(code, countryName).slice(0, 3);

  const curatedPool: Station[] = [
    ...getCuratedZeroAdStations(),
    ...getRadioParadiseStations(),
    ...getAudiophilePublicStations(),
    ...getWorldExpandedStations(),
    ...(code === 'RO' ? getRomaniaFallbackStations() : []),
  ];
  const curatedMatches =
    guide.curatedStationHints.length > 0
      ? getCuratedStationsForCountry(code, curatedPool, 3)
      : [];

  let liveMatches: Station[] = [];
  try {
    const tagQueries = localTags.map((tag) =>
      fetchRadioBrowserStations({ countryCode: code, tag, limit: 8 }),
    );
    const generalQuery = fetchRadioBrowserStations({ countryCode: code, limit: 10 });

    const [tagResults, generalResults] = await Promise.race([
      Promise.all([Promise.all(tagQueries), generalQuery]),
      new Promise<[Station[][], Station[]]>((resolve) =>
        setTimeout(() => resolve([[], []]), 4000),
      ),
    ]);

    const matchedLocalTagIds = new Set<string>();
    const combined: Station[] = [];
    for (const batch of tagResults) {
      for (const station of batch) {
        matchedLocalTagIds.add(station.id);
        combined.push(station);
      }
    }
    for (const station of generalResults) {
      combined.push(station);
    }

    const dedupedRaw = dedupeStations(combined, 18);
    if (dedupedRaw.length > 0) {
      const online = await Promise.race([
        filterOnlineStations(dedupedRaw),
        new Promise<Station[]>((resolve) =>
          setTimeout(() => resolve(dedupedRaw.slice(0, 10)), 2500),
        ),
      ]);
      liveMatches = rankLocalMusicStations(online, guide, countryName, matchedLocalTagIds);
    }
  } catch {
    liveMatches = [];
  }

  const stations = dedupeStations([...liveMatches, ...curatedMatches], 8);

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
