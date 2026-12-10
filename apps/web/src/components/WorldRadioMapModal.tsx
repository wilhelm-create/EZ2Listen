'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  WORLD_RADIO_HUBS,
  buildSolarNightPolygonPoints,
  buildSolarTerminatorPolylinePoints,
  computeSubsolarPoint,
  formatHubLocalTime,
  getSolarPhaseAt,
  getWorldRadioHubById,
  projectEquirectangular,
  resolveHubStations,
  type SolarPhase,
  type Station,
  type WorldHubRegion,
  type WorldRadioHub,
} from '@ez2listen/core';
import {
  Clock,
  Compass,
  ExternalLink,
  Filter,
  Globe,
  Moon,
  Play,
  Radio,
  RotateCcw,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import { countryCodeToFlag } from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import type { Locale } from '../lib/i18n/locales';

interface WorldMapCopy {
  title: string;
  subtitle: string;
  liveBadge: string;
  previewBadge: string;
  resetLive: string;
  timeScrubLabel: string;
  allRegions: string;
  europe: string;
  americas: string;
  asiaPacific: string;
  africaMideast: string;
  phaseDay: string;
  phaseTwilight: string;
  phaseNight: string;
  localTimeLabel: string;
  curatedStationsHeading: string;
  playStation: string;
  playingNow: string;
  filterCountry: string;
  noStationsFallback: string;
  guideLink: string;
  closeAria: string;
  offlineNote: string;
}

const WORLD_MAP_COPY: Partial<Record<Locale, WorldMapCopy>> = {
  en: {
    title: 'Day/Night World Radio Map',
    subtitle: 'Live solar terminator & local city times — zero external map tiles, 100% offline math.',
    liveBadge: 'Live UTC',
    previewBadge: 'Time Preview',
    resetLive: 'Live Now',
    timeScrubLabel: 'Scrub UTC Solar Curve',
    allRegions: 'All Hubs',
    europe: 'Europe',
    americas: 'Americas',
    asiaPacific: 'Asia-Pacific',
    africaMideast: 'Africa & Mid-East',
    phaseDay: 'Daylight',
    phaseTwilight: 'Twilight',
    phaseNight: 'Night',
    localTimeLabel: 'Local time',
    curatedStationsHeading: 'Matching Zero-Ad Stations',
    playStation: 'Play',
    playingNow: 'Playing',
    filterCountry: 'Filter Country',
    noStationsFallback: 'No live stations loaded yet. Try switching to another hub or clearing filters.',
    guideLink: 'World Map Guide',
    closeAria: 'Close Day/Night World Radio Map',
    offlineNote: 'Pure solar math · 0 external map requests',
  },
  ro: {
    title: 'Harta Radio Zi/Noapte (Ora Locală)',
    subtitle: 'Terminator solar în timp real și ora locală — zero tile-uri externe, 100% calcul local.',
    liveBadge: 'UTC Live',
    previewBadge: 'Previzualizare',
    resetLive: 'Live Acum',
    timeScrubLabel: 'Simulare curbă solară UTC',
    allRegions: 'Toate Hub-urile',
    europe: 'Europa',
    americas: 'Americi',
    asiaPacific: 'Asia-Pacific',
    africaMideast: 'Africa & Orient',
    phaseDay: 'Zi',
    phaseTwilight: 'Amurg',
    phaseNight: 'Noapte',
    localTimeLabel: 'Ora locală',
    curatedStationsHeading: 'Posturi Recomandate Fără Reclame',
    playStation: 'Redă',
    playingNow: 'Redă acum',
    filterCountry: 'Filtrează Țara',
    noStationsFallback: 'Nu sunt posturi încărcate momentan. Alege un alt oraș sau resetează filtrele.',
    guideLink: 'Ghid Hartă Radio',
    closeAria: 'Închide Harta Radio Zi/Noapte',
    offlineNote: 'Calcul solar pur · 0 cereri externe de hărți',
  },
  es: {
    title: 'Mapa Mundial de Radio Día/Noche',
    subtitle: 'Terminador solar en vivo y hora local — sin mapas externos ni rastreadores.',
    liveBadge: 'UTC En Vivo',
    previewBadge: 'Vista Previa',
    resetLive: 'En Vivo',
    timeScrubLabel: 'Explorar curva solar UTC',
    allRegions: 'Todas',
    europe: 'Europa',
    americas: 'Américas',
    asiaPacific: 'Asia-Pacífico',
    africaMideast: 'África y Oriente',
    phaseDay: 'Día',
    phaseTwilight: 'Crepúsculo',
    phaseNight: 'Noche',
    localTimeLabel: 'Hora local',
    curatedStationsHeading: 'Emisoras Sin Anuncios',
    playStation: 'Reproducir',
    playingNow: 'Sonando',
    filterCountry: 'Filtrar País',
    noStationsFallback: 'No hay emisoras cargadas todavía. Prueba otra ciudad.',
    guideLink: 'Guía del Mapa',
    closeAria: 'Cerrar Mapa Mundial de Radio',
    offlineNote: 'Cálculo solar local · 0 mapas externos',
  },
  de: {
    title: 'Tag/Nacht-Weltradiokarte',
    subtitle: 'Echtzeit-Sonnenterminator & Ortszeit — ohne externe Kartenkacheln, 100% offline berechnet.',
    liveBadge: 'UTC Live',
    previewBadge: 'Zeitvorschau',
    resetLive: 'Jetzt Live',
    timeScrubLabel: 'UTC-Sonnenkurve verschieben',
    allRegions: 'Alle Städte',
    europe: 'Europa',
    americas: 'Amerika',
    asiaPacific: 'Asien-Pazifik',
    africaMideast: 'Afrika & Nahost',
    phaseDay: 'Tag',
    phaseTwilight: 'Dämmerung',
    phaseNight: 'Nacht',
    localTimeLabel: 'Ortszeit',
    curatedStationsHeading: 'Passende Werbefreie Sender',
    playStation: 'Abspielen',
    playingNow: 'Läuft',
    filterCountry: 'Land filtern',
    noStationsFallback: 'Noch keine Sender geladen. Wähle eine andere Stadt.',
    guideLink: 'Karten-Guide',
    closeAria: 'Weltradiokarte schließen',
    offlineNote: 'Reine Sonnenmathematik · 0 externe Kartenabrufe',
  },
};

export function getWorldMapCopy(locale: Locale): WorldMapCopy {
  return WORLD_MAP_COPY[locale] ?? WORLD_MAP_COPY.en!;
}

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 500;

/**
 * Clean simplified equirectangular continent paths (1000x500 viewBox, zero external map tiles).
 */
const SIMPLIFIED_WORLD_LANDMASSES: readonly string[] = [
  // North America
  'M 42 74 L 118 58 L 190 54 L 245 78 L 286 98 L 312 128 L 296 155 L 268 178 L 246 205 L 222 222 L 210 242 L 194 236 L 178 214 L 154 196 L 136 168 L 114 140 L 82 114 L 54 96 Z',
  // Greenland
  'M 342 28 L 418 24 L 444 46 L 426 78 L 386 92 L 352 72 Z',
  // South America
  'M 252 248 L 294 244 L 336 270 L 372 302 L 366 340 L 344 382 L 320 426 L 300 448 L 288 438 L 284 396 L 270 352 L 254 308 L 244 274 Z',
  // Europe
  'M 468 78 L 516 58 L 574 58 L 606 78 L 598 112 L 574 134 L 548 144 L 520 144 L 496 132 L 474 128 L 466 104 Z',
  // UK & Ireland
  'M 466 92 L 480 88 L 484 106 L 470 112 Z',
  // Iceland
  'M 426 68 L 446 66 L 448 76 L 428 78 Z',
  // Africa
  'M 468 164 L 528 158 L 584 176 L 620 218 L 634 252 L 606 296 L 582 346 L 552 384 L 526 378 L 512 332 L 496 286 L 464 256 L 446 216 L 452 184 Z',
  // Madagascar
  'M 624 316 L 636 312 L 634 344 L 622 346 Z',
  // Asia
  'M 604 62 L 716 48 L 832 56 L 934 74 L 948 102 L 908 134 L 872 162 L 842 198 L 804 222 L 764 212 L 732 232 L 698 228 L 664 198 L 626 196 L 596 164 L 596 118 Z',
  // Japan
  'M 878 134 L 896 124 L 904 146 L 888 162 L 874 156 Z',
  // Indonesia / Maritime Southeast Asia
  'M 786 244 L 832 246 L 868 258 L 856 270 L 814 264 L 782 256 Z',
  // Australia
  'M 820 310 L 888 296 L 934 320 L 944 364 L 916 392 L 866 388 L 826 368 L 814 338 Z',
  // New Zealand
  'M 956 390 L 972 382 L 976 408 L 958 414 Z',
  // Antarctica horizon band
  'M 60 474 L 240 468 L 460 472 L 700 466 L 920 474 L 960 494 L 40 494 Z',
];

export interface WorldRadioMapModalProps {
  open: boolean;
  onClose: () => void;
  stations: readonly Station[];
  activeStationId?: string | null;
  isPlaying?: boolean;
  initialHubId?: string | null;
  nowDate?: Date;
  lobbySafeLocked?: boolean;
  onPlayStation: (station: Station) => void;
  onSelectCountry?: (countryCode: string) => void;
  onFilterCountry?: (countryCode: string) => void;
}

function coordsStringToSvgPath(coordPairs: string, closePath: boolean): string {
  const tokens = coordPairs.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return '';
  const [first, ...rest] = tokens;
  return `M ${first} ${rest.map((pair) => `L ${pair}`).join(' ')}${closePath ? ' Z' : ''}`;
}

function getPhaseLabel(phase: SolarPhase, copy: WorldMapCopy): string {
  if (phase === 'day') return copy.phaseDay;
  if (phase === 'twilight') return copy.phaseTwilight;
  return copy.phaseNight;
}

function PhaseIcon({ phase, className }: { phase: SolarPhase; className?: string }): React.ReactElement {
  if (phase === 'day') return <Sun className={className} aria-hidden="true" />;
  if (phase === 'twilight') return <Sunset className={className} aria-hidden="true" />;
  return <Moon className={className} aria-hidden="true" />;
}

export function WorldRadioMapModal({
  open,
  onClose,
  stations,
  activeStationId = null,
  isPlaying = false,
  initialHubId = null,
  nowDate,
  lobbySafeLocked = false,
  onPlayStation,
  onSelectCountry,
  onFilterCountry,
}: WorldRadioMapModalProps): React.ReactElement | null {
  const { locale } = useI18n();
  const copy = getWorldMapCopy(locale);

  const [nowMs, setNowMs] = useState<number>(() => nowDate?.getTime() ?? Date.now());
  const [offsetMinutes, setOffsetMinutes] = useState<number>(0);
  const [regionFilter, setRegionFilter] = useState<WorldHubRegion | 'all'>('all');
  const [selectedHubId, setSelectedHubId] = useState<string>(() => {
    const initial = getWorldRadioHubById(initialHubId);
    return initial?.id ?? 'tokyo';
  });

  useEffect(() => {
    if (!initialHubId) return;
    const matched = getWorldRadioHubById(initialHubId);
    if (matched) {
      setSelectedHubId(matched.id);
    }
  }, [initialHubId]);

  useEffect(() => {
    if (!open || nowDate) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [open, nowDate]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const effectiveDate = useMemo(
    () => new Date((nowDate ? nowDate.getTime() : nowMs) + offsetMinutes * 60_000),
    [nowDate, nowMs, offsetMinutes],
  );

  const utcTimeLabel = useMemo(
    () => formatHubLocalTime('UTC', effectiveDate),
    [effectiveDate],
  );

  const subsolar = useMemo(() => computeSubsolarPoint(effectiveDate), [effectiveDate]);

  const subsolarXY = useMemo(
    () => projectEquirectangular(subsolar.lat, subsolar.lon, MAP_WIDTH, MAP_HEIGHT),
    [subsolar.lat, subsolar.lon],
  );

  const nightShadePathD = useMemo(
    () => coordsStringToSvgPath(buildSolarNightPolygonPoints(effectiveDate, MAP_WIDTH, MAP_HEIGHT, 5), true),
    [effectiveDate],
  );

  const terminatorCurvePathD = useMemo(
    () => coordsStringToSvgPath(buildSolarTerminatorPolylinePoints(effectiveDate, MAP_WIDTH, MAP_HEIGHT, 5), false),
    [effectiveDate],
  );

  const enrichedHubs = useMemo(
    () =>
      WORLD_RADIO_HUBS.map((hub) => {
        const localTime = formatHubLocalTime(hub.ianaTimeZone, effectiveDate);
        const phase = getSolarPhaseAt(hub.lat, hub.lon, effectiveDate);
        const xy = projectEquirectangular(hub.lat, hub.lon, MAP_WIDTH, MAP_HEIGHT);
        return { hub, localTime, phase, xy };
      }),
    [effectiveDate],
  );

  const visibleHubs = useMemo(() => {
    if (regionFilter === 'all') return enrichedHubs;
    return enrichedHubs.filter((item) => item.hub.region === regionFilter);
  }, [enrichedHubs, regionFilter]);

  const selectedHubEntry = useMemo(
    () => enrichedHubs.find((item) => item.hub.id === selectedHubId) ?? enrichedHubs[0]!,
    [enrichedHubs, selectedHubId],
  );

  const matchedStations = useMemo(
    () => resolveHubStations(selectedHubEntry.hub, stations, lobbySafeLocked).stations,
    [selectedHubEntry.hub, stations, lobbySafeLocked],
  );

  if (!open) return null;

  const handleSelectHub = (hub: WorldRadioHub): void => {
    setSelectedHubId(hub.id);
  };

  const handleFilterCountry = (): void => {
    const handler = onFilterCountry ?? onSelectCountry;
    handler?.(selectedHubEntry.hub.countryCode);
    onClose();
  };

  const offsetHoursText =
    offsetMinutes === 0
      ? '0h'
      : `${offsetMinutes > 0 ? '+' : ''}${(offsetMinutes / 60).toFixed(
          offsetMinutes % 60 === 0 ? 0 : 1,
        )}h`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-radio-map-title"
      data-testid="world-radio-map-modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-x-hidden bg-slate-950/55 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div className="apple-glass flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-white/60 shadow-2xl dark:border-white/10 sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 px-4 py-3.5 dark:border-white/10 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
            >
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="world-radio-map-title"
                  className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg"
                >
                  {copy.title}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {offsetMinutes === 0 ? copy.liveBadge : copy.previewBadge} · {utcTimeLabel} UTC
                  </span>
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/world-radio-map"
              className="apple-glass-pill hidden min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80 sm:inline-flex"
            >
              <span>{copy.guideLink}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              data-testid="close-world-map-button"
              className="apple-glass-pill inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
          {/* Interactive Inline SVG Solar Terminator Map */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-900/10 bg-gradient-to-b from-sky-100 via-sky-50 to-indigo-100 shadow-inner dark:border-white/10 dark:from-[#0b1530] dark:via-[#0f1d40] dark:to-[#091124]">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label="Interactive Day and Night World Radio Map with real-time solar terminator"
              data-testid="world-map-svg"
              className="block h-auto w-full select-none"
            >
              <defs>
                <linearGradient id="ez2-day-ocean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#eff6ff" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.85" />
                </linearGradient>
                <radialGradient id="ez2-sun-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.7" />
                  <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ez2-night-shade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.62" />
                  <stop offset="50%" stopColor="#1e1b4b" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#020617" stopOpacity="0.76" />
                </linearGradient>
              </defs>

              {/* Day Base Ocean */}
              <rect
                x={0}
                y={0}
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                className="fill-sky-100 dark:fill-[#13254c]"
              />

              {/* Subtle Graticule (Equator, Tropics, Prime Meridian) */}
              <g className="stroke-slate-400/25 dark:stroke-sky-300/15" strokeWidth={1}>
                <line x1={0} y1={MAP_HEIGHT / 2} x2={MAP_WIDTH} y2={MAP_HEIGHT / 2} strokeDasharray="4 4" />
                <line x1={0} y1={185} x2={MAP_WIDTH} y2={185} strokeDasharray="2 6" />
                <line x1={0} y1={315} x2={MAP_WIDTH} y2={315} strokeDasharray="2 6" />
                <line x1={MAP_WIDTH / 2} y1={0} x2={MAP_WIDTH / 2} y2={MAP_HEIGHT} strokeDasharray="4 4" />
                <line x1={250} y1={0} x2={250} y2={MAP_HEIGHT} strokeDasharray="2 6" />
                <line x1={750} y1={0} x2={750} y2={MAP_HEIGHT} strokeDasharray="2 6" />
              </g>

              {/* Simplified Offline Landmasses */}
              <g
                className="fill-slate-300/90 stroke-slate-500/35 dark:fill-slate-600/75 dark:stroke-sky-200/25"
                strokeWidth={1.2}
                strokeLinejoin="round"
              >
                {SIMPLIFIED_WORLD_LANDMASSES.map((d, index) => (
                  <path key={index} d={d} />
                ))}
              </g>

              {/* Night Hemisphere Overlay */}
              <path
                data-testid="solar-night-polygon"
                d={nightShadePathD}
                fill="url(#ez2-night-shade)"
              />

              {/* Glowing Twilight Solar Terminator Curve */}
              <path
                data-testid="solar-terminator-curve"
                d={terminatorCurvePathD}
                fill="none"
                stroke="#f59e0b"
                strokeOpacity={0.78}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Subsolar Point Indicator */}
              <g data-testid="subsolar-indicator" transform={`translate(${subsolarXY.x}, ${subsolarXY.y})`}>
                <circle r={24} fill="url(#ez2-sun-glow)" />
                <circle r={6} fill="#f59e0b" stroke="#ffffff" strokeWidth={1.8} />
              </g>

              {/* Interactive Hub Pins */}
              {visibleHubs.map(({ hub, localTime, phase, xy }) => {
                const isSelected = hub.id === selectedHubEntry.hub.id;
                const pinFill =
                  phase === 'day'
                    ? '#f59e0b'
                    : phase === 'twilight'
                      ? '#a855f7'
                      : '#38bdf8';

                return (
                  <g
                    key={hub.id}
                    transform={`translate(${xy.x}, ${xy.y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${hub.city}, ${hub.country} — ${localTime} (${getPhaseLabel(phase, copy)})`}
                    data-testid={`map-pin-${hub.id}`}
                    onClick={() => handleSelectHub(hub)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleSelectHub(hub);
                      }
                    }}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] dark:focus-visible:outline-sky-400"
                  >
                    {isSelected ? (
                      <circle
                        r={15}
                        fill={pinFill}
                        fillOpacity={0.28}
                        className="motion-safe:animate-pulse"
                      />
                    ) : null}
                    <circle
                      r={isSelected ? 7.5 : 5.5}
                      fill={pinFill}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 2.4 : 1.5}
                    />
                    {isSelected ? (() => {
                      const labelText = `${hub.city} · ${localTime}`;
                      const pillWidth = Math.min(164, Math.max(104, labelText.length * 6.8 + 18));
                      const halfWidth = pillWidth / 2;
                      const minCenterX = halfWidth + 6;
                      const maxCenterX = MAP_WIDTH - halfWidth - 6;
                      const clampedCenterX = Math.max(minCenterX, Math.min(maxCenterX, xy.x));
                      const offsetX = clampedCenterX - xy.x;
                      const offsetY = xy.y < 42 ? 26 : -16;
                      return (
                        <g transform={`translate(${offsetX}, ${offsetY})`}>
                          <rect
                            x={-halfWidth}
                            y={-15}
                            width={pillWidth}
                            height={20}
                            rx={10}
                            fill="#0f172a"
                            fillOpacity={0.9}
                            stroke="#ffffff"
                            strokeOpacity={0.35}
                            strokeWidth={1}
                          />
                          <text
                            textAnchor="middle"
                            y={-2}
                            fill="#ffffff"
                            fontSize={10.5}
                            fontWeight={700}
                          >
                            {labelText}
                          </text>
                        </g>
                      );
                    })() : null}
                  </g>
                );
              })}
            </svg>

            {/* Map Legend Overlay */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 bg-white/80 px-3 py-2 text-[11px] font-medium text-slate-700 backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-200">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span>{copy.phaseDay}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
                  <span>{copy.phaseTwilight}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                  <span>{copy.phaseNight}</span>
                </span>
              </div>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                {copy.offlineNote}
              </span>
            </div>
          </div>

          <div className="mt-2 flex justify-end sm:hidden">
            <Link
              href="/world-radio-map"
              className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80"
            >
              <span>{copy.guideLink}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* UTC Time-Scrub Preview Bar */}
          <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-slate-900/10 bg-white/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-900/55 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Compass className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <span>{copy.timeScrubLabel}</span>
              <span className="rounded-full bg-slate-900/8 px-2 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-white/10 dark:text-slate-100">
                {offsetHoursText}
              </span>
            </div>

            <div className="flex flex-1 items-center gap-2.5 sm:max-w-md">
              <input
                type="range"
                min={-720}
                max={720}
                step={30}
                value={offsetMinutes}
                aria-label={copy.timeScrubLabel}
                data-testid="utc-scrub-slider"
                onChange={(event) => setOffsetMinutes(Number(event.target.value))}
                className="min-h-[44px] w-full cursor-pointer accent-[#3b6df6] dark:accent-sky-400"
              />
              <button
                type="button"
                disabled={offsetMinutes === 0}
                onClick={() => setOffsetMinutes(0)}
                data-testid="reset-live-time-button"
                className="apple-glass-pill inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.resetLive}</span>
              </button>
            </div>
          </div>

          {/* Region Filter Pills (>= 44px touch targets) */}
          <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter hubs by region">
            {(
              [
                { id: 'all' as const, label: copy.allRegions },
                { id: 'europe' as const, label: copy.europe },
                { id: 'americas' as const, label: copy.americas },
                { id: 'asia-pacific' as const, label: copy.asiaPacific },
                { id: 'africa-mideast' as const, label: copy.africaMideast },
              ] as const
            ).map((tab) => {
              const active = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRegionFilter(tab.id)}
                  className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#3b6df6] text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Accessible Mobile-First Hub Selector Grid */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {visibleHubs.map(({ hub, localTime, phase }) => {
              const isSelected = hub.id === selectedHubEntry.hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  data-testid={`hub-card-${hub.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectHub(hub)}
                  className={`flex min-h-[52px] flex-col items-start justify-between rounded-2xl border px-3 py-2 text-left transition ${
                    isSelected
                      ? 'border-[#3b6df6] bg-[#3b6df6]/12 shadow-sm dark:border-sky-400 dark:bg-sky-400/15'
                      : 'border-slate-900/10 bg-white/75 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {countryCodeToFlag(hub.countryCode)} {hub.city}
                    </span>
                    <PhaseIcon
                      phase={phase}
                      className={`h-3.5 w-3.5 shrink-0 ${
                        phase === 'day'
                          ? 'text-amber-500'
                          : phase === 'twilight'
                            ? 'text-purple-500 dark:text-purple-400'
                            : 'text-sky-500 dark:text-sky-400'
                      }`}
                    />
                  </div>
                  <div className="mt-1 flex w-full items-center justify-between gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-mono font-semibold">{localTime}</span>
                    <span className="truncate text-[10px] opacity-80">{hub.countryCode}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Hub Detail & Curated Station Actions */}
          <div
            data-testid="selected-hub-panel"
            className="mt-4 rounded-2xl border border-slate-900/10 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/75 sm:p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg" aria-hidden="true">
                    {countryCodeToFlag(selectedHubEntry.hub.countryCode)}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                    {selectedHubEntry.hub.city}, {selectedHubEntry.hub.country}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/8 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-800 dark:bg-white/10 dark:text-slate-100">
                    <PhaseIcon
                      phase={selectedHubEntry.phase}
                      className={`h-3.5 w-3.5 ${
                        selectedHubEntry.phase === 'day'
                          ? 'text-amber-500'
                          : selectedHubEntry.phase === 'twilight'
                            ? 'text-purple-500 dark:text-purple-400'
                            : 'text-sky-500 dark:text-sky-400'
                      }`}
                    />
                    <span>
                      {selectedHubEntry.localTime} · {getPhaseLabel(selectedHubEntry.phase, copy)}
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                  {selectedHubEntry.hub.tagline}
                </p>
              </div>

              {(onFilterCountry || onSelectCountry) && !lobbySafeLocked ? (
                <button
                  type="button"
                  onClick={handleFilterCountry}
                  data-testid="filter-hub-country-button"
                  className="apple-glass-pill inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Filter className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                  <span>
                    {copy.filterCountry} ({selectedHubEntry.hub.countryCode})
                  </span>
                </button>
              ) : null}
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {copy.curatedStationsHeading}
              </h4>

              {matchedStations.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {copy.noStationsFallback}
                </p>
              ) : (
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {matchedStations.map((station) => {
                    const isCurrent = activeStationId === station.id && isPlaying;
                    const hasFlac = station.streams.some((s) => s.codec === 'FLAC');
                    return (
                      <div
                        key={station.id}
                        className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-900/10 bg-white/85 px-3 py-2.5 dark:border-white/10 dark:bg-slate-950/65"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <Radio className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {station.name}
                            </p>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {station.brandName ?? station.countryCode ?? 'World Radio'}
                            {hasFlac ? ' · FLAC' : ''}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onPlayStation(station)}
                          data-testid={`hub-play-station-${station.id}`}
                          className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-sm dark:bg-sky-400 dark:text-slate-950'
                              : 'bg-[#3b6df6] text-white shadow-xs hover:bg-[#2b5ce6] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>{isCurrent ? copy.playingNow : copy.playStation}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
