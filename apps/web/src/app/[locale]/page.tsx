import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import {
  formatPomodoroParam,
  parseMixRecipeParams,
  parsePomodoroParam,
  parseTogetherFlag,
  parseWorldMapDeepLink,
  serializeSoundscapeMix,
} from '@ez2listen/core';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { JsonLdScript } from '../../components/JsonLdScript';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { loadHomePageData } from '../../lib/home-page-data';
import { DEFAULT_LOCALE, isLocale } from '../../lib/i18n/locales';
import {
  buildSharedStationMetadata,
  fetchSharedStationNowPlayingFast,
  resolveSharedStation,
} from '../../lib/resolve-shared-station';
import { buildPageJsonLd } from '../../lib/seo/json-ld';
import { sanitizeStayName } from '../../lib/stay-params';
import {
  parseBedsideFlag,
  parseExtendedWelcomePreset,
  parseSoundscapeParam,
} from '../../lib/web-store';

interface LocalizedHomePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    stay?: string;
    preset?: string;
    station?: string;
    mix?: string;
    overlay?: string;
    recipe?: string;
    soundscape?: string;
    pomodoro?: string;
    bedside?: string;
    worldmap?: string;
    worldMap?: string;
    hub?: string;
    together?: string;
  }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: LocalizedHomePageProps): Promise<Metadata> {
  const [{ locale: rawLocale }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  if (!isLocale(rawLocale) || rawLocale === DEFAULT_LOCALE) {
    return {};
  }
  return buildSharedStationMetadata(rawLocale, resolvedSearchParams);
}

export default async function LocalizedHomePage({
  params,
  searchParams,
}: LocalizedHomePageProps): Promise<React.ReactElement> {
  const [{ locale: rawLocale }, resolvedSearchParams, homeData] = await Promise.all([
    params,
    searchParams,
    loadHomePageData(),
  ]);

  if (rawLocale === DEFAULT_LOCALE) {
    redirect('/');
  }
  if (!isLocale(rawLocale)) {
    notFound();
  }

  const initialStayName = sanitizeStayName(resolvedSearchParams.stay);
  const initialPreset = parseExtendedWelcomePreset(resolvedSearchParams.preset);
  const isLobbySafe = initialPreset === 'lobby-safe';
  const initialSoundscapeParam = parseSoundscapeParam(resolvedSearchParams.soundscape);
  const parsedPomodoro = parsePomodoroParam(resolvedSearchParams.pomodoro);
  const initialPomodoroParam = parsedPomodoro ? formatPomodoroParam(parsedPomodoro) : null;
  const initialBedsideOpen = parseBedsideFlag(resolvedSearchParams.bedside);
  const parsedWorldMap = parseWorldMapDeepLink(
    resolvedSearchParams.worldMap ?? resolvedSearchParams.worldmap,
    resolvedSearchParams.hub,
  );
  const recipeParams = parseMixRecipeParams({
    mix: resolvedSearchParams.mix,
    station: resolvedSearchParams.station,
    overlay: resolvedSearchParams.overlay,
    recipe: resolvedSearchParams.recipe,
  });
  const initialStationParam = recipeParams.stationId;
  const initialMixParam =
    recipeParams.mixLayers.length > 0 ? serializeSoundscapeMix(recipeParams.mixLayers) : null;
  const initialOverlayParam =
    !isLobbySafe && recipeParams.overlayLayers.length > 0
      ? serializeSoundscapeMix(recipeParams.overlayLayers)
      : null;

  const safeStations = isLobbySafe
    ? homeData.initialStations.filter((s) => s.lobbySafe === true)
    : homeData.initialStations;
  const safeLocalStations = isLobbySafe ? [] : homeData.initialLocalStations;

  const sharedStationKey = initialSoundscapeParam
    ? `soundscape:${initialSoundscapeParam}`
    : initialStationParam;
  const initialSharedStation = sharedStationKey
    ? await resolveSharedStation(sharedStationKey, {
        knownStations: [...safeStations, ...safeLocalStations],
        lobbySafeOnly: isLobbySafe,
      })
    : null;
  const initialSharedNowPlaying = initialSharedStation
    ? await fetchSharedStationNowPlayingFast(initialSharedStation, 1000)
    : null;
  const initialTogetherMode = Boolean(
    initialSharedStation || parseTogetherFlag(resolvedSearchParams.together),
  );

  const faqItems = getAeoFaqItems(rawLocale, 'home');
  const jsonLd = buildPageJsonLd({
    locale: rawLocale,
    pagePath: '',
    faqItems,
  });

  return (
    <>
      <JsonLdScript id="ez2listen-jsonld-home" data={jsonLd} />
      <WebPlayerShell
        initialStations={safeStations}
        initialStayName={initialStayName}
        initialPreset={initialPreset}
        initialDetectedCountryCode={isLobbySafe ? null : homeData.initialDetectedCountryCode}
        initialLocalStations={safeLocalStations}
        initialStationParam={initialStationParam}
        initialMixParam={initialMixParam}
        initialOverlayParam={initialOverlayParam}
        initialSoundscapeParam={initialSoundscapeParam}
        initialPomodoroParam={initialPomodoroParam}
        initialBedsideOpen={initialBedsideOpen}
        initialWorldMapOpen={parsedWorldMap.open}
        initialWorldMapHubId={parsedWorldMap.hubId}
        initialSharedStation={initialSharedStation}
        initialSharedNowPlaying={initialSharedNowPlaying}
        initialTogetherMode={initialTogetherMode}
        beforeFooter={<AeoKnowledgeSection locale={rawLocale} variant="home" />}
      />
    </>
  );
}
