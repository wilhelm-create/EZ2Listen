import React from 'react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
} from '@ez2listen/core';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { parseWelcomePreset, sanitizeStayName } from '../../lib/stay-params';

interface HomePageProps {
  searchParams: Promise<{
    stay?: string;
    preset?: string;
  }>;
}

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.ReactElement> {
  const params = await searchParams;
  const initialStayName = sanitizeStayName(params.stay);
  const initialPreset = parseWelcomePreset(params.preset);

  const initialStations = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
    ...getRomaniaFallbackStations(),
  ];

  return (
    <WebPlayerShell
      initialStations={initialStations}
      initialStayName={initialStayName}
      initialPreset={initialPreset}
    />
  );
}
