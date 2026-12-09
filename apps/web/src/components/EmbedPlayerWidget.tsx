'use client';

import React, { useMemo, useState } from 'react';
import type { EmbedConfig, Station } from '@ez2listen/core';
import { EMBED_PRESET_META } from '@ez2listen/core';
import { Pause, Play, ShieldCheck, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { getStationDisplayName } from '../lib/i18n/display';
import { absoluteSiteUrl, DEFAULT_LOCALE, isLocale, publicPath } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import { getWebAudioEngine } from '../lib/web-audio-engine';
import { sanitizeStayName } from '../lib/stay-params';

export interface EmbedPlayerWidgetProps {
  config: EmbedConfig;
  stations: Station[];
  stayName?: string | null;
}

export function EmbedPlayerWidget({
  config,
  stations,
  stayName,
}: EmbedPlayerWidgetProps): React.ReactElement {
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const safeStayName = useMemo(() => sanitizeStayName(stayName), [stayName]);
  const presetMeta = EMBED_PRESET_META[config.preset] ?? EMBED_PRESET_META.sleep;

  const embedLocale = isLocale(config.lang) ? config.lang : DEFAULT_LOCALE;
  const dict = getDictionary(embedLocale);

  // Enforce strict lobby-safe filtering: preset="lobby-safe" ONLY exposes lobbySafe === true stations.
  const visibleStations = useMemo(() => {
    const base =
      config.preset === 'lobby-safe' || presetMeta.lobbySafeOnly
        ? stations.filter((s) => s.lobbySafe === true)
        : stations.filter(
            (s) => s.adFreeTier === 'verified_zero_ads' || s.adFreeTier === 'royalty_free_safe',
          );

    const preferredOrder = new Map<string, number>();
    presetMeta.preferredStationIds.forEach((id, idx) => preferredOrder.set(id, idx));

    const prioritized = base.filter((s) => preferredOrder.has(s.id));
    const list = prioritized.length > 0 ? prioritized : base;

    return [...list].sort((a, b) => {
      const aRank = preferredOrder.get(a.id) ?? 999;
      const bRank = preferredOrder.get(b.id) ?? 999;
      if (aRank !== bRank) return aRank - bRank;
      return a.name.localeCompare(b.name);
    });
  }, [stations, config.preset, presetMeta]);

  const activeStation = useMemo(
    () => visibleStations.find((s) => s.id === activeStationId) ?? visibleStations[0] ?? null,
    [visibleStations, activeStationId],
  );

  // CRITICAL: Audio is ONLY started on explicit user click — never on mount!
  const handleSelectAndPlay = async (station: Station): Promise<void> => {
    if (config.preset === 'lobby-safe' && station.lobbySafe !== true) {
      return;
    }

    const engine = getWebAudioEngine();

    if (activeStationId === station.id && isPlaying) {
      engine.pause();
      setIsPlaying(false);
      return;
    }

    setActiveStationId(station.id);
    await engine.playStation(station);
    setIsPlaying(true);
  };

  const handleTogglePlay = async (): Promise<void> => {
    if (!activeStation) return;
    await handleSelectAndPlay(activeStation);
  };

  const handleToggleMute = (): void => {
    const engine = getWebAudioEngine();
    const nextMuted = !muted;
    engine.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const isGuide2026 = config.theme === 'guide2026';
  const isLight = config.theme === 'light';

  const presetText = dict.embed.presets[config.preset] ?? dict.embed.presets.sleep;
  const heading = presetText.label;
  const subtitle = presetText.description;
  const tapToPlayLabel = dict.embed.tapToPlay;
  const playingLabel = dict.embed.playing;
  const zeroAdsBadge =
    config.preset === 'lobby-safe' ? dict.embed.lobbySafeBadge : dict.embed.zeroAdsBadge;

  const fullAppHref = useMemo(() => {
    const params = new URLSearchParams();
    if (safeStayName) params.set('stay', safeStayName);
    if (config.preset !== 'lobby-safe') params.set('preset', config.preset);
    const qs = params.toString();
    const basePath = publicPath(embedLocale, '');
    const baseUrl = `https://ez2listen.com${basePath === '/' ? '' : basePath}`;
    if (!qs) return absoluteSiteUrl(embedLocale, '');
    return `${baseUrl}${basePath === '/' ? '/' : ''}?${qs}`;
  }, [safeStayName, config.preset, embedLocale]);

  const containerClass = isGuide2026
    ? 'theme-guide2026 min-h-screen w-full p-3 sm:p-4'
    : isLight
      ? 'min-h-screen w-full bg-slate-50 p-3 text-slate-900 sm:p-4'
      : 'ez-mesh-bg min-h-screen w-full p-3 text-slate-100 sm:p-4';

  const cardClass = isGuide2026
    ? 'g26-glass rounded-3xl p-4 shadow-sm'
    : isLight
      ? 'rounded-3xl border border-slate-200 bg-white p-4 shadow-sm'
      : 'ez-glass rounded-3xl p-4 shadow-xl';

  const mutedTextClass = isGuide2026
    ? 'text-slate-600'
    : isLight
      ? 'text-slate-500'
      : 'text-slate-400';

  const welcomeBannerClass = isGuide2026 || isLight
    ? 'mb-3 rounded-2xl border border-blue-500/20 bg-blue-50/85 px-3 py-2 text-xs text-slate-800'
    : 'mb-3 rounded-2xl border border-sky-400/30 bg-blue-950/45 px-3 py-2 text-xs text-sky-100';

  const activeStationDisplayName = activeStation ? getStationDisplayName(activeStation, dict) : '';

  return (
    <div className={containerClass} data-theme={config.theme} data-preset={config.preset}>
      <div className={`mx-auto max-w-xl ${cardClass}`}>
        {safeStayName ? (
          <div role="status" className={welcomeBannerClass}>
            {dict.embed.welcomePrefix} <strong className="font-semibold">{safeStayName}</strong>{' '}
            {dict.embed.welcomeSuffix}
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isGuide2026
                    ? 'g26-pill'
                    : isLight
                      ? 'bg-slate-900 text-white'
                      : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                <ShieldCheck className="h-3 w-3" />
                <span>{zeroAdsBadge}</span>
              </span>
              <span className={`text-[11px] font-medium ${mutedTextClass}`}>EZ2Listen</span>
            </div>

            <h1 className="mt-2 text-base font-bold tracking-tight sm:text-lg">{heading}</h1>
            {!config.compact ? (
              <p className={`mt-1 text-xs leading-relaxed ${mutedTextClass}`}>{subtitle}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? dict.embed.unmuteAria : dict.embed.muteAria}
              className={`rounded-full p-2 transition ${
                isGuide2026 || isLight
                  ? 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white'
                  : 'border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white'
              }`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                void handleTogglePlay();
              }}
              aria-label={isPlaying ? dict.embed.pauseAudioAria : dict.embed.playAudioAria}
              className={`flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
                isGuide2026
                  ? 'g26-pill hover:opacity-90'
                  : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2" role="list" aria-label={dict.embed.presetStationsAria}>
          {visibleStations.map((station) => {
            const isSelected = activeStation?.id === station.id;
            const isActivePlaying = isSelected && isPlaying;
            const displayName = getStationDisplayName(station, dict);
            return (
              <button
                key={station.id}
                type="button"
                role="listitem"
                onClick={() => {
                  void handleSelectAndPlay(station);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isActivePlaying
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isSelected
                      ? isGuide2026
                        ? 'g26-pill'
                        : isLight
                          ? 'bg-slate-900 text-white'
                          : 'border border-blue-500/60 bg-blue-500/20 text-blue-200'
                      : isGuide2026
                        ? 'border border-slate-900/10 bg-white/75 text-slate-800 hover:bg-white'
                        : isLight
                          ? 'border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-blue-500/50 hover:text-white'
                }`}
              >
                {station.providerId === 'soundscape' ? (
                  <Sparkles className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                <span>{displayName}</span>
              </button>
            );
          })}
        </div>

        <div className={`mt-3 flex items-center justify-between text-[11px] ${mutedTextClass}`}>
          <span>
            {isPlaying && activeStation
              ? `${playingLabel}: ${activeStationDisplayName}`
              : tapToPlayLabel}
          </span>
          <a
            href={fullAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            ez2listen.com
          </a>
        </div>
      </div>
    </div>
  );
}
