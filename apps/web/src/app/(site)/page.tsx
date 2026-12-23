import React from 'react';
import type { Metadata } from 'next';
import { AeoKnowledgeSection, getAeoFaqItems } from '../../components/AeoKnowledgeSection';
import { JsonLdScript } from '../../components/JsonLdScript';
import { WebPlayerShell } from '../../components/WebPlayerShell';
import { getCategoryById, type CategoryId } from '../../lib/categories';
import { loadHomePageData } from '../../lib/home-page-data';
import { I18nProvider } from '../../lib/i18n/context';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import { buildPageJsonLd } from '../../lib/seo/json-ld';
import { sanitizeStayName } from '../../lib/stay-params';
import {
  formatPomodoroParam,
  parseMixRecipeParams,
  parsePomodoroParam,
  parseTogetherFlag,
  parseWorldMapDeepLink,
  serializeSoundscapeMix,
} from '@ez2listen/core';
import {
  buildSharedStationMetadata,
  fetchSharedStationNowPlayingFast,
  resolveSharedStation,
} from '../../lib/resolve-shared-station';
import {
  parseBedsideFlag,
  parseCountryParam,
  parseExtendedWelcomePreset,
  parseInstallFlag,
  parseSoundscapeParam,
  sanitizeAffiliateParam,
} from '../../lib/web-store';

interface HomePageProps {
  searchParams: Promise<{
    stay?: string;
    preset?: string;
    station?: string;
    mix?: string;
    overlay?: string;
    recipe?: string;
    cat?: string;
    country?: string;
    soundscape?: string;
    pomodoro?: string;
    install?: string;
    bedside?: string;
    worldmap?: string;
    worldMap?: string;
    hub?: string;
    amb?: string;
    hostRef?: string;
    together?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const resolved = await searchParams;
  return buildSharedStationMetadata(DEFAULT_LOCALE, resolved);
}

export default async function HomePage({
  searchParams,
}: HomePageProps): Promise<React.ReactElement> {
  const [params, homeData] = await Promise.all([searchParams, loadHomePageData()]);
  const initialStayName = sanitizeStayName(params.stay);
  const initialPreset = parseExtendedWelcomePreset(params.preset);
  const isLobbySafe = initialPreset === 'lobby-safe';
  const initialCategory =
    !isLobbySafe && params.cat
      ? getCategoryById(params.cat.trim() as CategoryId)?.id ?? null
      : null;
  const initialCountryParam = !isLobbySafe ? parseCountryParam(params.country) : null;
  const initialSoundscapeParam = parseSoundscapeParam(params.soundscape);
  const parsedPomodoro = parsePomodoroParam(params.pomodoro);
  const initialPomodoroParam = parsedPomodoro ? formatPomodoroParam(parsedPomodoro) : null;
  const recipeParams = parseMixRecipeParams({
    mix: params.mix,
    station: params.station,
    overlay: params.overlay,
    recipe: params.recipe,
  });
  const initialStationParam = recipeParams.stationId;
  const initialMixParam =
    recipeParams.mixLayers.length > 0 ? serializeSoundscapeMix(recipeParams.mixLayers) : null;
  const initialOverlayParam =
    !isLobbySafe && recipeParams.overlayLayers.length > 0
      ? serializeSoundscapeMix(recipeParams.overlayLayers)
      : null;
  const initialInstallOpen = parseInstallFlag(params.install);
  const initialBedsideOpen = parseBedsideFlag(params.bedside);
  const parsedWorldMap = parseWorldMapDeepLink(
    params.worldMap ?? params.worldmap,
    params.hub,
  );
  const initialAmbassadorCode = sanitizeAffiliateParam(params.amb);
  const initialHostRef = sanitizeAffiliateParam(params.hostRef);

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
  const initialTogetherMode = Boolean(initialSharedStation || parseTogetherFlag(params.together));

  const faqItems = getAeoFaqItems(DEFAULT_LOCALE, 'home');
  const jsonLd = buildPageJsonLd({
    locale: DEFAULT_LOCALE,
    pagePath: '',
    faqItems,
  });

  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <JsonLdScript id="ez2listen-jsonld-home" data={jsonLd} />
      <WebPlayerShell
        initialStations={safeStations}
        initialStayName={initialStayName}
        initialPreset={initialPreset}
        initialDetectedCountryCode={
          isLobbySafe ? null : initialCountryParam ?? homeData.initialDetectedCountryCode
        }
        initialLocalStations={safeLocalStations}
        initialStationParam={initialStationParam}
        initialMixParam={initialMixParam}
        initialOverlayParam={initialOverlayParam}
        initialCategoryId={initialCategory}
        initialCountryParam={initialCountryParam}
        initialSoundscapeParam={initialSoundscapeParam}
        initialPomodoroParam={initialPomodoroParam}
        initialInstallOpen={initialInstallOpen}
        initialBedsideOpen={initialBedsideOpen}
        initialWorldMapOpen={parsedWorldMap.open}
        initialWorldMapHubId={parsedWorldMap.hubId}
        initialAmbassadorCode={initialAmbassadorCode}
        initialHostRef={initialHostRef}
        initialSharedStation={initialSharedStation}
        initialSharedNowPlaying={initialSharedNowPlaying}
        initialTogetherMode={initialTogetherMode}
        beforeFooter={<AeoKnowledgeSection locale={DEFAULT_LOCALE} variant="home" />}
      />
    </I18nProvider>
  );
}
