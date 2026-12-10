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
import { detectCountryFromHeaders } from './countries';
import { filterOnlineStations } from './station-health';
import { getStationFeedbackStore } from './station-feedback-store';

export interface HomePageData {
  initialStations: Station[];
  initialLocalStations: Station[];
  initialDetectedCountryCode: string | null;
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

export async function loadHomePageData(): Promise<HomePageData> {
  const reqHeaders = await headers();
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

  let hiddenIds = new Set<string>();
  try {
    hiddenIds = await getStationFeedbackStore().store.getPermanentlyHiddenStationIds();
  } catch {
    // Ignore feedback store lookup errors during SSR.
  }

  const visibleInitial =
    hiddenIds.size > 0
      ? initialStations.filter((s) => !hiddenIds.has(s.id))
      : initialStations;
  const visibleLocal =
    hiddenIds.size > 0
      ? onlineLocalStations.filter((s) => !hiddenIds.has(s.id))
      : onlineLocalStations;

  return {
    initialStations: visibleInitial,
    initialLocalStations: visibleLocal.slice(0, 16),
    initialDetectedCountryCode: geo.countryCode,
  };
}
