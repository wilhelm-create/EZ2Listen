import React from 'react';
import type { Metadata } from 'next';
import type { EmbedConfig, EmbedPreset } from '@ez2listen/core';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
} from '@ez2listen/core';
import { EmbedPlayerWidget } from '../../components/EmbedPlayerWidget';
import { isLocale } from '../../lib/i18n/locales';
import { sanitizeStayName } from '../../lib/stay-params';

export const metadata: Metadata = {
  title: 'EZ2Listen Embed Player',
  description: 'Embeddable zero-ad radio and procedural royalty-free soundscape player.',
  robots: { index: false, follow: false },
};

const VALID_PRESETS: ReadonlySet<EmbedPreset> = new Set<EmbedPreset>([
  'sleep',
  'chill',
  'jazz',
  'classical',
  'lobby-safe',
]);

function parsePreset(value?: string): EmbedPreset {
  if (value && VALID_PRESETS.has(value as EmbedPreset)) {
    return value as EmbedPreset;
  }
  return 'sleep';
}

function parseTheme(value?: string): EmbedConfig['theme'] {
  if (value === 'dark' || value === 'light' || value === 'guide2026') {
    return value;
  }
  return 'guide2026';
}

function parseLang(value?: string): EmbedConfig['lang'] {
  if (isLocale(value)) return value;
  if (value === 'ro') return 'ro';
  return 'en';
}

interface EmbedPageProps {
  searchParams: Promise<{
    preset?: string;
    theme?: string;
    lang?: string;
    compact?: string;
    stay?: string;
  }>;
}

export default async function EmbedPage({
  searchParams,
}: EmbedPageProps): Promise<React.ReactElement> {
  const params = await searchParams;
  const preset = parsePreset(params.preset);
  const stayName = sanitizeStayName(params.stay);
  const config: EmbedConfig = {
    preset,
    theme: parseTheme(params.theme),
    lang: parseLang(params.lang),
    compact: params.compact === '1',
  };

  const stations =
    preset === 'lobby-safe'
      ? getSoundscapeStations()
      : [
          ...getSoundscapeStations(),
          ...getRadioParadiseStations(),
          ...getSomaFmFallbackStations(),
          ...getCuratedZeroAdStations(),
        ];

  return <EmbedPlayerWidget config={config} stations={stations} stayName={stayName} />;
}
