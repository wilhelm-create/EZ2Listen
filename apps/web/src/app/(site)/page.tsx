import React from 'react';
import {
  fetchSomaFmStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type Station,
} from '@ez2listen/core';
import { WebPlayerShell } from '../../components/WebPlayerShell';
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

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.ReactElement> {
  const params = await searchParams;
  const initialStayName = sanitizeStayName(params.stay);
  const initialPreset = parseWelcomePreset(params.preset);

  const somaStations = await fetchSomaFmStations().catch(() => getSomaFmFallbackStations());
  const rawStations = dedupeById([
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...(somaStations.length > 0 ? somaStations : getSomaFmFallbackStations()),
    ...getCuratedZeroAdStations(),
    ...getRomaniaFallbackStations(),
  ]);

  const initialStations = await filterOnlineStations(rawStations);

  return (
    <WebPlayerShell
      initialStations={initialStations}
      initialStayName={initialStayName}
      initialPreset={initialPreset}
    />
  );
}
