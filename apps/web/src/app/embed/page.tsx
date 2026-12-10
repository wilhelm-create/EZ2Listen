import React from 'react';
import type { Metadata } from 'next';
import type { EmbedConfig, EmbedPreset } from '@ez2listen/core';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
} from '@ez2listen/core';
import { EmbedPlayerWidget } from '../../components/EmbedPlayerWidget';
import { parseStationParam } from '../../lib/embed-stations';
import { isLocale } from '../../lib/i18n/locales';
import {
  parseCountryParam,
  parseEmbedMode,
  parseSoundscapeParam,
  parseWelcomePreset,
  sanitizeAffiliateParam,
  sanitizeStayName,
} from '../../lib/stay-params';

export const metadata: Metadata = {
  title: 'EZ2Listen Embed Player',
  description: 'Embeddable zero-ad radio and procedural royalty-free soundscape player.',
  robots: { index: false, follow: false },
};

function parsePreset(value?: string): EmbedPreset {
  return parseWelcomePreset(value) ?? 'sleep';
}

function parseTheme(value?: string, mode?: EmbedConfig['mode']): EmbedConfig['theme'] {
  if (value === 'dark' || value === 'light' || value === 'guide2026') {
    return value;
  }
  return mode === 'kiosk' ? 'dark' : 'guide2026';
}

function parseLang(value?: string): EmbedConfig['lang'] {
  if (!value) return 'en';
  const normalized = value.trim().toLowerCase();
  const alias = normalized === 'in' ? 'id' : normalized === 'ua' ? 'uk' : normalized;
  if (isLocale(alias)) return alias;
  const rawBase = normalized.split(/[-_]/)[0] ?? '';
  const base = rawBase === 'in' ? 'id' : rawBase === 'ua' ? 'uk' : rawBase;
  if (base && isLocale(base)) return base;
  return 'en';
}

interface EmbedPageProps {
  searchParams: Promise<{
    preset?: string;
    theme?: string;
    lang?: string;
    compact?: string;
    stay?: string;
    mode?: string;
    country?: string;
    soundscape?: string;
    ref?: string;
    station?: string;
  }>;
}

export default async function EmbedPage({
  searchParams,
}: EmbedPageProps): Promise<React.ReactElement> {
  const params = await searchParams;
  const preset = parsePreset(params.preset);
  const mode = parseEmbedMode(params.mode);
  const stayName = sanitizeStayName(params.stay);
  const country = parseCountryParam(params.country);
  const soundscape = parseSoundscapeParam(params.soundscape);
  const ref = sanitizeAffiliateParam(params.ref);
  // `?station=<id|slug>`: initial station, ignored by the widget when not visible for the preset.
  const initialStationId = parseStationParam(params.station);

  const config: EmbedConfig = {
    preset,
    theme: parseTheme(params.theme, mode),
    lang: parseLang(params.lang),
    compact: params.compact === '1',
    mode,
    country,
    soundscape,
    ref,
  };

  const countryStations =
    preset !== 'lobby-safe' && country === 'RO'
      ? getRomaniaFallbackStations().filter(
          (station) =>
            station.adFreeTier === 'verified_zero_ads' ||
            station.adFreeTier === 'curated_protected',
        )
      : [];

  const stations =
    preset === 'lobby-safe'
      ? getSoundscapeStations()
      : [
          ...getSoundscapeStations(),
          ...getRadioParadiseStations(),
          ...getSomaFmFallbackStations(),
          ...getCuratedZeroAdStations(),
          ...countryStations,
        ];

  return (
    <EmbedPlayerWidget
      config={config}
      stations={stations}
      stayName={stayName}
      initialStationId={initialStationId}
    />
  );
}
