'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CURATED_MIX_RECIPES,
  SOUNDSCAPE_CONFIGS,
  buildShareableMixUrl,
  type CuratedMixRecipe,
  type SoundscapeId,
  type Station,
} from '@ez2listen/core';
import {
  Check,
  Clock,
  Copy,
  Play,
  QrCode,
  Radio,
  Share2,
  Sliders,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { SITE_BASE_URL, formatTemplate, type Locale } from '../lib/i18n/locales';
import { getShellUiCopy } from '../lib/i18n/shell-ui-copy';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import {
  BUILTIN_SOUNDSCAPE_MIX_PRESETS,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  serializeSoundscapeMix,
} from '../lib/web-store';
import { MixShareQrSvg } from './MixBuilderModal';

interface StudioLabels {
  curatedHeading: string;
  quickPresetsHeading: string;
  activeLayersTemplate: string;
  customMixName: string;
  musicCategory: string;
  natureTravelCategory: string;
  noiseFocusCategory: string;
  shareHeadingMix: string;
  shareHeadingOverlay: string;
  copyShareLink: string;
  copiedLink: string;
  showQr: string;
  hideQr: string;
  qrScanHint: string;
  playMixNow: string;
  stopMix: string;
  shareCardQr: string;
  offlineZeroMbBadge: string;
}

const STUDIO_LABELS: Partial<Record<Locale, StudioLabels>> & { en: StudioLabels } = {
  en: {
    curatedHeading: '1-Tap Curated Recipes',
    quickPresetsHeading: 'Quick 0-MB Presets',
    activeLayersTemplate: 'Active Layers ({count}/{max})',
    customMixName: 'Custom Soundscape Mix',
    musicCategory: '0-MB Generative Music',
    natureTravelCategory: 'Nature & Travel',
    noiseFocusCategory: 'Noise & Focus',
    shareHeadingMix: 'Shareable Mix Deep-Link (?mix=)',
    shareHeadingOverlay: 'Shareable Radio + Ambience Link (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Copied!',
    showQr: 'QR Code',
    hideQr: 'Hide QR',
    qrScanHint: 'Scan with any phone camera to open this exact mix instantly',
    playMixNow: 'Play Mix Now',
    stopMix: 'Stop',
    shareCardQr: 'Share Card + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  ro: {
    curatedHeading: 'Rețete curate 1-tap',
    quickPresetsHeading: 'Preseturi rapide 0-MB',
    activeLayersTemplate: 'Straturi active ({count}/{max})',
    customMixName: 'Mix Ambiental Personalizat',
    musicCategory: 'Muzică Generativă 0-MB',
    natureTravelCategory: 'Natură & Călătorie',
    noiseFocusCategory: 'Zgomot & Concentrare',
    shareHeadingMix: 'Link direct partajabil (?mix=)',
    shareHeadingOverlay: 'Link Radio + Ambianță (?station=&overlay=)',
    copyShareLink: 'Copiază link',
    copiedLink: 'Copiat!',
    showQr: 'Cod QR',
    hideQr: 'Ascunde QR',
    qrScanHint: 'Scanează cu telefonul pentru a deschide instant acest mix',
    playMixNow: 'Redă mixul acum',
    stopMix: 'Oprește',
    shareCardQr: 'Card + QR',
    offlineZeroMbBadge: 'Mix 0 MB',
  },
  de: {
    curatedHeading: '1-Tap-Rezepte',
    quickPresetsHeading: 'Schnelle 0-MB-Presets',
    activeLayersTemplate: 'Aktive Spuren ({count}/{max})',
    customMixName: 'Eigener Soundscape-Mix',
    musicCategory: '0-MB Generative Musik',
    natureTravelCategory: 'Natur & Reisen',
    noiseFocusCategory: 'Rauschen & Fokus',
    shareHeadingMix: 'Teilbarer Mix-Link (?mix=)',
    shareHeadingOverlay: 'Teilbarer Radio + Ambiente-Link (?station=&overlay=)',
    copyShareLink: 'Link kopieren',
    copiedLink: 'Kopiert!',
    showQr: 'QR-Code',
    hideQr: 'QR ausblenden',
    qrScanHint: 'Mit dem Handy scannen, um diesen Mix sofort zu öffnen',
    playMixNow: 'Mix abspielen',
    stopMix: 'Stopp',
    shareCardQr: 'Karte + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  fr: {
    curatedHeading: 'Recettes en 1 geste',
    quickPresetsHeading: 'Préréglages rapides 0 Mo',
    activeLayersTemplate: 'Couches actives ({count}/{max})',
    customMixName: 'Mix Ambiant Personnalisé',
    musicCategory: 'Musique Générative 0 Mo',
    natureTravelCategory: 'Nature & Voyage',
    noiseFocusCategory: 'Bruit & Concentration',
    shareHeadingMix: 'Lien direct partageable (?mix=)',
    shareHeadingOverlay: 'Lien Radio + Ambiance (?station=&overlay=)',
    copyShareLink: 'Copier le lien',
    copiedLink: 'Copié !',
    showQr: 'Code QR',
    hideQr: 'Masquer QR',
    qrScanHint: 'Scannez pour ouvrir ce mix instantanément',
    playMixNow: 'Lire le mix',
    stopMix: 'Arrêter',
    shareCardQr: 'Carte + QR',
    offlineZeroMbBadge: 'Mix 0 Mo',
  },
  es: {
    curatedHeading: 'Recetas en 1 toque',
    quickPresetsHeading: 'Ajustes rápidos 0-MB',
    activeLayersTemplate: 'Capas activas ({count}/{max})',
    customMixName: 'Mezcla Ambiental Personalizada',
    musicCategory: 'Música Generativa 0-MB',
    natureTravelCategory: 'Naturaleza y Viaje',
    noiseFocusCategory: 'Ruido y Enfoque',
    shareHeadingMix: 'Enlace compartible (?mix=)',
    shareHeadingOverlay: 'Enlace Radio + Ambiente (?station=&overlay=)',
    copyShareLink: 'Copiar enlace',
    copiedLink: '¡Copiado!',
    showQr: 'Código QR',
    hideQr: 'Ocultar QR',
    qrScanHint: 'Escanea con tu teléfono para abrir esta mezcla',
    playMixNow: 'Reproducir mezcla',
    stopMix: 'Detener',
    shareCardQr: 'Tarjeta + QR',
    offlineZeroMbBadge: 'Mix 0 MB',
  },
  it: {
    curatedHeading: 'Ricette in 1 tocco',
    quickPresetsHeading: 'Preset rapidi 0-MB',
    activeLayersTemplate: 'Livelli attivi ({count}/{max})',
    customMixName: 'Mix Ambientale Personalizzato',
    musicCategory: 'Musica Generativa 0-MB',
    natureTravelCategory: 'Natura & Viaggio',
    noiseFocusCategory: 'Rumore & Concentrazione',
    shareHeadingMix: 'Link condivisibile (?mix=)',
    shareHeadingOverlay: 'Link Radio + Ambiente (?station=&overlay=)',
    copyShareLink: 'Copia link',
    copiedLink: 'Copiato!',
    showQr: 'Codice QR',
    hideQr: 'Nascondi QR',
    qrScanHint: 'Inquadra con il telefono per aprire subito questo mix',
    playMixNow: 'Riproduci mix',
    stopMix: 'Ferma',
    shareCardQr: 'Card + QR',
    offlineZeroMbBadge: 'Mix 0 MB',
  },
};

export interface GeneratedSoundStudioSectionProps {
  stations: readonly Station[];
  activeStation: Station | null;
  isPlaying: boolean;
  activeMixLayers: readonly SoundscapeMixLayer[];
  activeMixName: string | null;
  overlayLayers: readonly SoundscapeMixLayer[];
  lobbySafeLocked?: boolean;
  sleepTimerMinutes: number | null;
  sleepDurations: readonly (number | null)[];
  sleepCountdownNode?: React.ReactNode;
  onSetSleepTimer: (minutes: number | null) => void;
  onPlayStation: (station: Station) => void;
  onTogglePlayPause: () => void;
  onPlayMix: (layers: readonly SoundscapeMixLayer[], name?: string | null) => Promise<void> | void;
  onPlayRecipeWithStation?: (
    station: Station,
    overlayLayers: readonly SoundscapeMixLayer[],
    recipeName?: string,
  ) => Promise<void> | void;
  onUpdateOverlayLayers?: (layers: readonly SoundscapeMixLayer[]) => Promise<void> | void;
  onUpdateLayerVolumes: (layers: readonly SoundscapeMixLayer[]) => void;
  onStopMix: () => void;
  onOpenShareModal?: () => void;
}

export function GeneratedSoundStudioSection({
  stations,
  activeStation,
  isPlaying,
  activeMixLayers,
  activeMixName,
  overlayLayers,
  lobbySafeLocked = false,
  sleepTimerMinutes,
  sleepDurations,
  sleepCountdownNode,
  onSetSleepTimer,
  onPlayStation,
  onTogglePlayPause,
  onPlayMix,
  onPlayRecipeWithStation,
  onUpdateOverlayLayers,
  onUpdateLayerVolumes,
  onStopMix,
  onOpenShareModal,
}: GeneratedSoundStudioSectionProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const shellCopy = getShellUiCopy(locale);
  const copy = STUDIO_LABELS[locale] ?? STUDIO_LABELS.en;

  const isPlayingMix = activeStation?.id === 'soundscape:mix' && isPlaying;
  const propOverlayKey = useMemo(() => serializeSoundscapeMix(overlayLayers), [overlayLayers]);
  const propMixKey = useMemo(() => serializeSoundscapeMix(activeMixLayers), [activeMixLayers]);
  const activeStationId = activeStation?.id ?? null;
  const activeStationProviderId = activeStation?.providerId ?? null;
  const activeStationName = activeStation?.name ?? null;

  const isLiveRadioOverlayFromProps = Boolean(
    !lobbySafeLocked &&
      activeStationId &&
      activeStationProviderId !== 'soundscape' &&
      overlayLayers.length > 0,
  );

  const [draftLayers, setDraftLayers] = useState<SoundscapeMixLayer[]>(() => {
    if (isLiveRadioOverlayFromProps) {
      return overlayLayers.map((l) => ({ ...l }));
    }
    if (activeMixLayers.length > 0) {
      return activeMixLayers.map((l) => ({ ...l }));
    }
    return [...(CURATED_MIX_RECIPES[0]?.layers ?? [{ id: 'brown-noise', gain: 80 }])];
  });

  const [draftStationId, setDraftStationId] = useState<string | null>(() =>
    isLiveRadioOverlayFromProps ? activeStationId : null,
  );
  const [mixLabel, setMixLabel] = useState<string>(
    activeMixName || CURATED_MIX_RECIPES[0]?.name || copy.customMixName,
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (
      !lobbySafeLocked &&
      activeStationId &&
      activeStationProviderId !== 'soundscape' &&
      propOverlayKey.length > 0
    ) {
      setDraftStationId(activeStationId);
      setDraftLayers(overlayLayers.map((l) => ({ ...l })));
      if (activeStationName) setMixLabel(activeStationName);
      return;
    }
    setDraftStationId(null);
    if (propMixKey.length > 0) {
      setDraftLayers(activeMixLayers.map((l) => ({ ...l })));
      if (activeMixName) setMixLabel(activeMixName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeStationId,
    activeStationProviderId,
    activeStationName,
    propOverlayKey,
    propMixKey,
    activeMixName,
    lobbySafeLocked,
  ]);

  const musicEngines = useMemo(
    () => SOUNDSCAPE_CONFIGS.filter((cfg) => cfg.category === 'music'),
    [],
  );

  const soundscapeStationMap = useMemo(() => {
    const map = new Map<string, Station>();
    for (const s of stations) {
      if (s.providerId === 'soundscape') {
        map.set(s.id, s);
      }
    }
    return map;
  }, [stations]);

  const serializedMix = useMemo(() => serializeSoundscapeMix(draftLayers), [draftLayers]);
  const effectiveShareStationId = lobbySafeLocked ? null : draftStationId;

  const shareUrl = useMemo(() => {
    if (effectiveShareStationId) {
      return buildShareableMixUrl({
        baseUrl: SITE_BASE_URL,
        stationId: effectiveShareStationId,
        overlayLayers: draftLayers,
        lobbySafe: false,
      });
    }
    return buildShareableMixUrl({
      baseUrl: SITE_BASE_URL,
      mixLayers: draftLayers,
      lobbySafe: lobbySafeLocked,
    });
  }, [effectiveShareStationId, draftLayers, lobbySafeLocked]);

  const activeLayerIds = new Set(draftLayers.map((l) => l.id));
  const runningLayerIdsKey = activeMixLayers.map((l) => l.id).join(',');
  const draftLayerIdsKey = draftLayers.map((l) => l.id).join(',');

  const resolveStationById = (stationId: string | undefined): Station | null => {
    if (!stationId || lobbySafeLocked) return null;
    const lower = stationId.toLowerCase();
    if (activeStation && activeStation.id.toLowerCase() === lower) {
      return activeStation;
    }
    return stations.find((s) => s.id.toLowerCase() === lower) ?? null;
  };

  const handleEngineClick = (soundscapeId: SoundscapeId): void => {
    const targetId = `soundscape:${soundscapeId}`;
    const station = soundscapeStationMap.get(targetId);
    if (!station) return;
    if (activeStation?.id === station.id) {
      onTogglePlayPause();
      return;
    }
    onPlayStation(station);
  };

  const handleApplyCuratedRecipe = (recipe: CuratedMixRecipe): void => {
    const nextLayers = recipe.layers.map((l) => ({ ...l }));
    setDraftLayers(nextLayers);
    setMixLabel(recipe.name);

    const pairedStation = resolveStationById(recipe.recommendedStationId);
    if (pairedStation && onPlayRecipeWithStation) {
      setDraftStationId(pairedStation.id);
      void onPlayRecipeWithStation(pairedStation, nextLayers, recipe.name);
      return;
    }

    setDraftStationId(null);
    void onPlayMix(nextLayers, recipe.name);
  };

  const handleApplyQuickPreset = (presetId: string): void => {
    const preset = BUILTIN_SOUNDSCAPE_MIX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextLayers = preset.layers.map((l) => ({ ...l }));
    setDraftStationId(null);
    setDraftLayers(nextLayers);
    setMixLabel(preset.name);
    void onPlayMix(nextLayers, preset.name);
  };

  const handleToggleLayer = (id: SoundscapeId): void => {
    let nextLayers: SoundscapeMixLayer[];
    if (activeLayerIds.has(id)) {
      if (draftLayers.length <= 1) return;
      nextLayers = draftLayers.filter((l) => l.id !== id);
    } else {
      if (draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS) return;
      nextLayers = [...draftLayers, { id, gain: 60 }];
    }
    setDraftLayers(nextLayers);

    if (effectiveShareStationId && onUpdateOverlayLayers) {
      void onUpdateOverlayLayers(nextLayers);
      return;
    }

    setMixLabel(copy.customMixName);
    if (isPlayingMix) {
      void onPlayMix(nextLayers, copy.customMixName);
    }
  };

  const handleGainChange = (id: SoundscapeId, nextGain: number): void => {
    const clamped = Math.min(100, Math.max(1, Math.round(nextGain)));
    const nextLayers = draftLayers.map((l) => (l.id === id ? { ...l, gain: clamped } : l));
    setDraftLayers(nextLayers);

    if (effectiveShareStationId && onUpdateOverlayLayers) {
      void onUpdateOverlayLayers(nextLayers);
      return;
    }

    if (isPlayingMix && runningLayerIdsKey === draftLayerIdsKey) {
      onUpdateLayerVolumes(nextLayers);
    }
  };

  const handleCopyShareUrl = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const activeLayersLabel = copy.activeLayersTemplate
    .replace('{count}', String(draftLayers.length))
    .replace('{max}', String(MAX_SOUNDSCAPE_MIX_LAYERS));

  return (
    <section
      data-testid="generated-studio-section"
      aria-label={shellCopy.studioTitle}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {shellCopy.studioTitle}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {shellCopy.studioSubtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 px-3.5 py-1.5 text-xs font-semibold text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>{shellCopy.studioZeroMbBadge}</span>
        </span>
      </div>

      {/* 1-Tap Curated Recipes */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {copy.curatedHeading}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CURATED_MIX_RECIPES.map((recipe) => {
            const recipeSerialized = serializeSoundscapeMix(recipe.layers);
            const isSelected = serializedMix === recipeSerialized;
            const showStationBadge = Boolean(recipe.recommendedStationId && !lobbySafeLocked);
            return (
              <button
                key={recipe.id}
                type="button"
                data-testid={`studio-recipe-${recipe.id}`}
                onClick={() => handleApplyCuratedRecipe(recipe)}
                className={`apple-glass-card flex min-h-[44px] w-full flex-col justify-between rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected ? 'ring-2 ring-[#3b6df6]/55 dark:ring-sky-400/55' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {recipe.name}
                    </span>
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {recipe.tagline}
                  </p>
                </div>
                <div className="mt-2.5">
                  {showStationBadge ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[11px] font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                      <Radio className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        {recipe.recommendedStationLabel ?? recipe.recommendedStationId}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-indigo-500/12 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                      {copy.offlineZeroMbBadge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Generative Music Engines */}
      <div className="space-y-3">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {shellCopy.studioEnginesHeading}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {musicEngines.map((cfg) => {
            const stationId = `soundscape:${cfg.id}`;
            const station = soundscapeStationMap.get(stationId);
            const isActive = activeStation?.id === stationId;
            const isEnginePlaying = isActive && isPlaying;
            const displayName = station ? getStationDisplayName(station, dict) : cfg.name;
            const localizedSoundscape = dict.categories.soundscapes[cfg.id];
            const description = localizedSoundscape?.description ?? cfg.description;
            const gradient = `linear-gradient(135deg, ${cfg.accentPrimary}, ${cfg.accentSecondary})`;

            return (
              <button
                key={cfg.id}
                type="button"
                data-testid={`studio-engine-${cfg.id}`}
                onClick={() => handleEngineClick(cfg.id)}
                disabled={!station}
                style={{ background: gradient }}
                className={`group flex min-h-[144px] flex-col justify-between rounded-3xl p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] disabled:opacity-60 ${
                  isActive ? 'ring-2 ring-white/90 shadow-xl' : ''
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                    {isEnginePlaying ? (
                      <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                        <span className="ez-eq-bar h-3.5 w-0.5 rounded-full bg-white" />
                        <span className="ez-eq-bar ez-eq-bar-2 h-2.5 w-0.5 rounded-full bg-white/90" />
                        <span className="ez-eq-bar ez-eq-bar-3 h-3.5 w-0.5 rounded-full bg-white" />
                      </span>
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5 fill-current" />
                    )}
                  </span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
                    {isEnginePlaying ? shellCopy.studioEngineActive : shellCopy.studioEngineStart}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-bold leading-tight">{displayName}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-white/85">{description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Multi-Layer Sound Mixer Card */}
      <div className="apple-glass-card space-y-5 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
            <Sliders className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>{shellCopy.studioMixerHeading}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#3b6df6]/12 px-3 py-1 text-xs font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
              {activeLayersLabel}
            </span>
          </div>
        </div>

        {/* Built-in Quick 0-MB Presets */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {copy.quickPresetsHeading}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {BUILTIN_SOUNDSCAPE_MIX_PRESETS.map((preset) => {
              const presetSerialized = serializeSoundscapeMix(preset.layers);
              const isSelected =
                effectiveShareStationId === null && serializedMix === presetSerialized;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyQuickPreset(preset.id)}
                  className={`inline-flex min-h-[40px] items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-[#3b6df6] text-white shadow-sm'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Sound Layer Toggle Chips */}
        <div className="space-y-3">
          {[
            {
              key: 'music',
              title: copy.musicCategory,
              items: SOUNDSCAPE_CONFIGS.filter((cfg) => cfg.category === 'music'),
            },
            {
              key: 'nature-travel',
              title: copy.natureTravelCategory,
              items: SOUNDSCAPE_CONFIGS.filter(
                (cfg) => cfg.category === 'nature' || cfg.category === 'travel',
              ),
            },
            {
              key: 'noise-focus',
              title: copy.noiseFocusCategory,
              items: SOUNDSCAPE_CONFIGS.filter(
                (cfg) => cfg.category === 'noise' || cfg.category === 'focus' || !cfg.category,
              ),
            },
          ].map((group) => (
            <div key={group.key}>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {group.title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((cfg) => {
                  const selected = activeLayerIds.has(cfg.id);
                  const disabledAdd =
                    !selected && draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS;
                  return (
                    <button
                      key={cfg.id}
                      type="button"
                      disabled={disabledAdd}
                      aria-pressed={selected}
                      data-testid={`studio-layer-chip-${cfg.id}`}
                      onClick={() => handleToggleLayer(cfg.id)}
                      className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? 'bg-gradient-to-r from-[#3b6df6] to-violet-500 text-white shadow-sm'
                          : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      {cfg.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Individual Layer Volume Sliders */}
        <div className="space-y-2.5">
          {draftLayers.map((layer) => {
            const meta = SOUNDSCAPE_CONFIGS.find((c) => c.id === layer.id);
            return (
              <div
                key={layer.id}
                className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-slate-900/10 bg-white/75 px-3 py-2.5 dark:border-white/10 dark:bg-slate-900/65 sm:gap-3 sm:px-3.5"
              >
                <Volume2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <span className="w-28 shrink-0 truncate text-xs font-semibold text-slate-900 dark:text-white sm:w-40">
                  {meta?.name ?? layer.id}
                </span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={layer.gain}
                  aria-label={`${meta?.name ?? layer.id} volume`}
                  onChange={(event) => handleGainChange(layer.id, Number(event.target.value))}
                  className="h-2 min-w-0 flex-1 cursor-pointer accent-[#3b6df6]"
                />
                <span className="w-10 shrink-0 text-right font-mono text-xs font-semibold text-[#3b6df6] dark:text-sky-300">
                  {layer.gain}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Play / Stop / Share Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="studio-play-mix-button"
              onClick={() => {
                setDraftStationId(null);
                void onPlayMix(draftLayers, mixLabel);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{copy.playMixNow}</span>
            </button>

            {isPlayingMix ? (
              <button
                type="button"
                onClick={onStopMix}
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80"
              >
                <Square className="h-3.5 w-3.5" />
                <span>{copy.stopMix}</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void handleCopyShareUrl();
              }}
              className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#3b6df6]" />
              ) : (
                <Copy className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{copiedLink ? copy.copiedLink : copy.copyShareLink}</span>
            </button>

            <button
              type="button"
              aria-expanded={qrOpen}
              onClick={() => setQrOpen((prev) => !prev)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                qrOpen
                  ? 'bg-[#3b6df6] text-white shadow-sm'
                  : 'apple-glass-pill text-slate-800 hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <QrCode className="h-3.5 w-3.5 shrink-0" />
              <span>{qrOpen ? copy.hideQr : copy.showQr}</span>
            </button>

            {onOpenShareModal ? (
              <button
                type="button"
                onClick={() => {
                  if (!effectiveShareStationId) {
                    void onPlayMix(draftLayers, mixLabel);
                  }
                  onOpenShareModal();
                }}
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                <Share2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                <span>{copy.shareCardQr}</span>
              </button>
            ) : null}
          </div>
        </div>

        {qrOpen ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 text-center dark:border-white/10 dark:bg-slate-900/70 sm:flex-row sm:text-left">
            <MixShareQrSvg url={shareUrl} size={140} label={`QR code for ${shareUrl}`} />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">{mixLabel}</p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {copy.qrScanHint}
              </p>
              <p className="break-all font-mono text-xs text-slate-500 dark:text-slate-400">
                {shareUrl}
              </p>
            </div>
          </div>
        ) : null}

        {/* Integrated Sleep Timer Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-900/8 pt-4 dark:border-white/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Clock className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>{shellCopy.studioSleepTimerLabel}</span>
            {sleepCountdownNode}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={dict.player.sleepTimerAria}>
            {sleepDurations.map((minutes) => {
              const selected = sleepTimerMinutes === minutes;
              const label =
                minutes === null
                  ? dict.player.sleepOff
                  : formatTemplate(dict.player.sleepMinutesTemplate, { minutes });
              return (
                <button
                  key={minutes ?? 'off'}
                  type="button"
                  aria-pressed={selected}
                  data-testid={`studio-sleep-${minutes ?? 'off'}`}
                  onClick={() => onSetSleepTimer(minutes)}
                  className={`min-h-[40px] rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
