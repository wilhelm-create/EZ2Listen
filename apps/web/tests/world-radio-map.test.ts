import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  WORLD_RADIO_HUBS,
  buildNightTerminatorPolygon,
  computeSolarElevationDeg,
  computeSolarTerminatorCurve,
  computeSubsolarPoint,
  formatHubLocalTime,
  getAudiophilePublicStations,
  getCuratedZeroAdStations,
  getHubDayPeriod,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  getWorldExpandedStations,
  getWorldRadioHubById,
  parseWorldMapDeepLink,
  resolveHubStations,
  type Station,
} from '@ez2listen/core';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import { WorldRadioMapModal } from '../src/components/WorldRadioMapModal';
import { I18nProvider } from '../src/lib/i18n/context';
import WorldRadioMapPage, {
  generateMetadata as generateWorldMapMetadata,
} from '../src/app/world-radio-map/page';
import sitemap from '../src/app/sitemap';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';
import {
  WORLD_RADIO_MAP_CANONICAL_URL,
  buildWorldRadioMapJsonLd,
} from '../src/lib/seo/json-ld';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

function buildAllCatalogStations(): Station[] {
  return [
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
    ...getWorldExpandedStations(),
    ...getAudiophilePublicStations(),
    ...getRomaniaFallbackStations(),
    ...getSoundscapeStations(),
  ];
}

afterEach(() => {
  cleanup();
});

describe('World Radio Map solar astronomy & math', () => {
  const SEASONAL_DATES = [
    { label: 'March equinox', date: new Date('2026-03-20T14:46:00Z') },
    { label: 'June solstice', date: new Date('2026-06-21T08:24:00Z') },
    { label: 'September equinox', date: new Date('2026-09-23T00:05:00Z') },
    { label: 'December solstice', date: new Date('2026-12-21T20:50:00Z') },
  ] as const;

  it('produces finite, clamped terminator coordinates across equinoxes and solstices', () => {
    for (const { date } of SEASONAL_DATES) {
      const subsolar = computeSubsolarPoint(date);
      expect(Number.isFinite(subsolar.lat)).toBe(true);
      expect(Number.isFinite(subsolar.lon)).toBe(true);
      expect(subsolar.lat).toBeGreaterThanOrEqual(-24);
      expect(subsolar.lat).toBeLessThanOrEqual(24);
      expect(subsolar.lon).toBeGreaterThanOrEqual(-180);
      expect(subsolar.lon).toBeLessThanOrEqual(180);

      const curve = computeSolarTerminatorCurve(date, 5);
      expect(curve.length).toBeGreaterThanOrEqual(73);
      expect(curve[0]?.lon).toBe(-180);
      expect(curve[curve.length - 1]?.lon).toBe(180);

      for (const pt of curve) {
        expect(Number.isFinite(pt.lat)).toBe(true);
        expect(Number.isFinite(pt.lon)).toBe(true);
        expect(pt.lat).toBeGreaterThanOrEqual(-90);
        expect(pt.lat).toBeLessThanOrEqual(90);
        expect(pt.lon).toBeGreaterThanOrEqual(-180);
        expect(pt.lon).toBeLessThanOrEqual(180);
      }

      const polygon = buildNightTerminatorPolygon(date, 720, 360, 5);
      expect(polygon.polygonPoints).not.toContain('NaN');
      expect(polygon.curvePoints).not.toContain('NaN');
      expect(polygon.subsolar.x).toBeGreaterThanOrEqual(0);
      expect(polygon.subsolar.x).toBeLessThanOrEqual(720);
      expect(polygon.subsolar.y).toBeGreaterThanOrEqual(0);
      expect(polygon.subsolar.y).toBeLessThanOrEqual(360);
    }
  });

  it('sets polar night hemisphere accurately on June vs December solstices', () => {
    const junePoly = buildNightTerminatorPolygon(
      new Date('2026-06-21T12:00:00Z'),
      720,
      360,
    );
    expect(junePoly.nightPole).toBe('south');

    const decPoly = buildNightTerminatorPolygon(
      new Date('2026-12-21T12:00:00Z'),
      720,
      360,
    );
    expect(decPoly.nightPole).toBe('north');
  });

  it('classifies day and night accurately at opposite sides of the globe', () => {
    // At 12:00 UTC on June 21, London (lon ~0) is in bright daylight; Sydney/Tokyo are in night.
    const noonUtc = new Date('2026-06-21T12:00:00Z');
    expect(computeSolarElevationDeg(51.5074, -0.1278, noonUtc)).toBeGreaterThan(50);
    expect(getHubDayPeriod(51.5074, -0.1278, noonUtc)).toBe('day');
    expect(getHubDayPeriod(-33.8688, 151.2093, noonUtc)).toBe('night');
  });
});

describe('World Radio Map time formatting, hub mapping & deep-links', () => {
  it('formats deterministic HH:MM local times across hub timezones and normalizes midnight', () => {
    const midnightUtc = new Date('2026-01-15T00:05:00Z');
    expect(formatHubLocalTime(midnightUtc, 'UTC')).toBe('00:05');
    expect(formatHubLocalTime(midnightUtc, 'Asia/Tokyo')).toBe('09:05');
    expect(formatHubLocalTime(midnightUtc, 'Europe/Bucharest')).toBe('02:05');
    expect(formatHubLocalTime(midnightUtc, 'America/New_York')).toBe('19:05');

    // Midnight in Tokyo (15:00 UTC = 00:00 JST) must never be "24:00"
    const tokyoMidnight = new Date('2026-01-15T15:00:00Z');
    expect(formatHubLocalTime(tokyoMidnight, 'Asia/Tokyo')).toBe('00:00');
  });

  it('maps every hub preferredStationIds to real catalog stations and enforces lobbySafeLocked', () => {
    const catalog = buildAllCatalogStations();
    const catalogIds = new Set(catalog.map((s) => s.id));

    expect(WORLD_RADIO_HUBS.length).toBeGreaterThanOrEqual(12);
    for (const hub of WORLD_RADIO_HUBS) {
      for (const stationId of hub.featuredStationIds ?? []) {
        expect(catalogIds.has(stationId)).toBe(true);
      }

      const resolved = resolveHubStations(hub, catalog, false);
      expect(resolved.primaryStation).not.toBeNull();
      expect(resolved.stations.length).toBeGreaterThan(0);
      expect(resolved.lobbySafeRestricted).toBe(false);

      const lobbyResolved = resolveHubStations(hub, catalog, true);
      expect(lobbyResolved.lobbySafeRestricted).toBe(true);
      expect(lobbyResolved.primaryStation?.lobbySafe).toBe(true);
      for (const st of lobbyResolved.stations) {
        expect(st.lobbySafe).toBe(true);
      }
    }
  });

  it('parses ?worldmap=1, ?worldmap=<hubId>, country codes, and falsy values', () => {
    expect(parseWorldMapDeepLink('1')).toEqual({ open: true, hubId: null });
    expect(parseWorldMapDeepLink('true')).toEqual({ open: true, hubId: null });
    expect(parseWorldMapDeepLink('tokyo')).toEqual({ open: true, hubId: 'tokyo' });
    expect(parseWorldMapDeepLink('PARIS')).toEqual({ open: true, hubId: 'paris' });
    expect(parseWorldMapDeepLink('bucharest')).toEqual({
      open: true,
      hubId: 'bucharest',
    });
    expect(parseWorldMapDeepLink('0')).toEqual({ open: false, hubId: null });
    expect(parseWorldMapDeepLink(null)).toEqual({ open: false, hubId: null });
    expect(getWorldRadioHubById('seattle')?.countryCode).toBe('US');
  });
});

describe('WorldRadioMapModal UI interactions', () => {
  it('renders SVG map, terminator, hub pins, selects a hub, and fires play & filter callbacks', () => {
    const stations = buildAllCatalogStations();
    const onPlayStation = vi.fn();
    const onFilterCountry = vi.fn();
    const onClose = vi.fn();

    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WorldRadioMapModal, {
          open: true,
          onClose,
          stations,
          activeStationId: null,
          initialHubId: 'paris',
          onPlayStation,
          onFilterCountry,
        }),
      ),
    );

    expect(screen.getByTestId('world-radio-map-modal')).toBeTruthy();
    expect(screen.getByTestId('world-map-svg')).toBeTruthy();
    expect(screen.getByTestId('solar-night-polygon')).toBeTruthy();
    expect(screen.getByTestId('solar-terminator-curve')).toBeTruthy();
    expect(screen.getByTestId('subsolar-indicator')).toBeTruthy();

    // Zero green Tailwind classes
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    // Select Tokyo pin on the SVG map
    fireEvent.click(screen.getByTestId('map-pin-tokyo'));
    expect(screen.getByTestId('selected-hub-panel').textContent).toContain('Tokyo');

    // Play a Tokyo hub station
    const tokyoHub = getWorldRadioHubById('tokyo')!;
    const primaryTokyoStationId = resolveHubStations(tokyoHub, stations, false).primaryStation!.id;
    fireEvent.click(screen.getByTestId(`hub-play-station-${primaryTokyoStationId}`));
    expect(onPlayStation).toHaveBeenCalledTimes(1);
    expect(onPlayStation.mock.calls[0]?.[0]?.id).toBe(primaryTokyoStationId);

    // Filter Country in Directory button
    fireEvent.click(screen.getByTestId('filter-hub-country-button'));
    expect(onFilterCountry).toHaveBeenCalledWith('JP');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('enforces lobbySafeLocked inside the modal, supports UTC time-scrub, region filtering, and Escape close', () => {
    const stations = buildAllCatalogStations();
    const onPlayStation = vi.fn();
    const onFilterCountry = vi.fn();
    const onClose = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WorldRadioMapModal, {
          open: true,
          onClose,
          stations,
          initialHubId: 'tokyo',
          nowDate: new Date('2026-06-21T12:00:00Z'),
          lobbySafeLocked: true,
          onPlayStation,
          onFilterCountry,
        }),
      ),
    );

    // Country filter must be hidden in lobby-safe locked mode
    expect(screen.queryByTestId('filter-hub-country-button')).toBeNull();

    // Every rendered playable station button in lobby-safe mode must belong to a lobbySafe station
    const playButtons = screen.getAllByTestId(/^hub-play-station-/);
    expect(playButtons.length).toBeGreaterThan(0);
    const stationById = new Map(stations.map((s) => [s.id, s]));
    for (const btn of playButtons) {
      const stationId = btn.getAttribute('data-testid')!.replace('hub-play-station-', '');
      expect(stationById.get(stationId)?.lobbySafe).toBe(true);
    }

    // UTC time-scrub slider shifts preview offset and reset button restores live time
    const slider = screen.getByTestId('utc-scrub-slider') as HTMLInputElement;
    const resetBtn = screen.getByTestId('reset-live-time-button') as HTMLButtonElement;
    expect(resetBtn.disabled).toBe(true);
    fireEvent.change(slider, { target: { value: '180' } });
    expect(resetBtn.disabled).toBe(false);
    fireEvent.click(resetBtn);
    expect(resetBtn.disabled).toBe(true);

    // Region filter tab filters visible pins
    fireEvent.click(screen.getByRole('tab', { name: 'Europe' }));
    expect(screen.queryByTestId('map-pin-tokyo')).toBeNull();
    expect(screen.getByTestId('map-pin-paris')).toBeTruthy();

    // Escape key closes modal
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('/world-radio-map SEO/AEO/GEO route, JSON-LD, sitemap & llms.txt', () => {
  it('generates canonical metadata and complete JSON-LD graph', () => {
    const metadata = generateWorldMapMetadata();
    expect(metadata.alternates?.canonical).toBe(WORLD_RADIO_MAP_CANONICAL_URL);
    expect(String(metadata.title)).toContain('World Radio Map');

    const jsonLd = buildWorldRadioMapJsonLd();
    const graph = jsonLd['@graph'] as Array<{ '@type': string }>;
    const types = graph.map((node) => node['@type']);
    expect(types).toContain('WebApplication');
    expect(types).toContain('HowTo');
    expect(types).toContain('FAQPage');
    expect(types).toContain('BreadcrumbList');
  });

  it('renders /world-radio-map page with hub deep-links, FAQ details, and zero green classes', () => {
    const { container } = render(React.createElement(WorldRadioMapPage));
    expect(container.querySelector('h1')?.textContent).toContain('World Radio Map');
    expect(container.textContent).toContain(`${WORLD_RADIO_HUBS.length} Global Radio Hubs`);
    expect(container.querySelectorAll('ul li').length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll('details').length).toBeGreaterThanOrEqual(4);
    expect(container.innerHTML).toContain('/?worldmap=tokyo');
    expect(container.innerHTML).toContain('/?worldmap=bucharest');
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
  });

  it('registers /world-radio-map in sitemap, llms.txt, and llms-full.txt', async () => {
    const entries = sitemap();
    expect(entries.some((e) => e.url === 'https://ez2listen.com/world-radio-map')).toBe(
      true,
    );

    const llmsText = await getLlmsTxt().text();
    expect(llmsText).toContain('https://ez2listen.com/world-radio-map');
    expect(llmsText).toContain('?worldmap=1');
    expect(llmsText.split('https://ez2listen.com/world-radio-map').length - 1).toBe(1);

    const llmsFullText = await getLlmsFullTxt().text();
    expect(llmsFullText).toContain('/world-radio-map');
    expect(llmsFullText).toContain('?worldmap=1');
    expect(llmsFullText).toContain('22 global hubs');
  });
});
