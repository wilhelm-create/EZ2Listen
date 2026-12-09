import React from 'react';
import { headers } from 'next/headers';
import {
  fetchRadioBrowserStations,
  fetchSomaFmStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type Station,
} from '@ez2listen/core';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { detectCountryFromHeaders } from '../../lib/countries';
import { filterOnlineStations } from '../../lib/station-health';
import { parseWelcomePreset, sanitizeStayName } from '../../lib/stay-params';

interface HomePageProps {
  searchParams: Promise<{
    stay?: string;
    preset?: string;
  }>;
}

function dedupeById(list: readonly Station[]): Station[] {
  const seen = new Set<string>();
  const out: Station[] = [];
  for (const s of list) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      out.push(s);
    }
  }
  return out;
}

function dedupeByIdAndName(list: readonly Station[]): Station[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const out: Station[] = [];
  for (const s of list) {
    if (seenIds.has(s.id)) continue;
    const normalizedName = s.name.trim().toLowerCase().replace(/\s+/g, ' ');
    if (normalizedName && seenNames.has(normalizedName)) continue;
    seenIds.add(s.id);
    if (normalizedName) seenNames.add(normalizedName);
    out.push(s);
  }
  return out;
}

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.ReactElement> {
  const [params, reqHeaders] = await Promise.all([searchParams, headers()]);
  const initialStayName = sanitizeStayName(params.stay);
  const initialPreset = parseWelcomePreset(params.preset);
  const geo = detectCountryFromHeaders(reqHeaders);

  const [somaStations, localRbStations] = await Promise.all([
    fetchSomaFmStations().catch(() => getSomaFmFallbackStations()),
    geo.countryCode
      ? fetchRadioBrowserStations({
          countryCode: geo.countryCode,
          strictAdFree: false,
          limit: 20,
        }).catch(() => [])
      : Promise.resolve<Station[]>([]),
  ]);

  const curatedZeroAd = getCuratedZeroAdStations();
  const radioParadise = getRadioParadiseStations();

  const rawStations = dedupeById([
    ...getSoundscapeStations(),
    ...radioParadise,
    ...(somaStations.length > 0 ? somaStations : getSomaFmFallbackStations()),
    ...curatedZeroAd,
  ]);

  let localCandidates: Station[] = [];
  if (geo.countryCode) {
    const countryCode = geo.countryCode;
    const curatedForCountry = [...curatedZeroAd, ...radioParadise].filter(
      (s) => s.countryCode?.toUpperCase() === countryCode,
    );
    localCandidates = dedupeByIdAndName([
      ...localRbStations,
      ...(countryCode === 'RO' ? getRomaniaFallbackStations() : []),
      ...curatedForCountry,
    ]).slice(0, 20);
  }

  const [initialStations, onlineLocalStations] = await Promise.all([
    filterOnlineStations(rawStations),
    localCandidates.length > 0
      ? filterOnlineStations(localCandidates, { timeoutMs: 2000 })
      : Promise.resolve<Station[]>([]),
  ]);

  const initialLocalStations = onlineLocalStations.slice(0, 16);

  return (
    <WebPlayerShell
      initialStations={initialStations}
      initialStayName={initialStayName}
      initialPreset={initialPreset}
      initialDetectedCountryCode={geo.countryCode}
      initialLocalStations={initialLocalStations}
    />
  );
}
