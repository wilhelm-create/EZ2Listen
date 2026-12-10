import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getCuratedZeroAdStations } from '@ez2listen/core';
import { WorldLocalRadioSection } from '../src/components/WorldLocalRadioSection';
import { COUNTRY_OPTIONS, formatCompactMillions, sortCountryOptions } from '../src/lib/countries';
import { I18nProvider } from '../src/lib/i18n/context';

describe('WorldLocalRadioSection & country sorting', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('sorts countries alphabetically, by most tourism, and by largest population', () => {
    const alphabetical = sortCountryOptions(COUNTRY_OPTIONS, 'alphabetical');
    expect(alphabetical[0]?.code).toBe('AL');

    const byTourism = sortCountryOptions(COUNTRY_OPTIONS, 'tourism');
    expect(byTourism[0]?.code).toBe('FR');
    expect(byTourism[1]?.code).toBe('ES');

    const byPopulation = sortCountryOptions(COUNTRY_OPTIONS, 'population');
    expect(byPopulation[0]?.code).toBe('IN');
    expect(byPopulation[1]?.code).toBe('CN');

    expect(formatCompactMillions(1442)).toBe('1.44B');
    expect(formatCompactMillions(100)).toBe('100M');
  });

  it('switches sort modes, loads local music recommendations, and plays a station', async () => {
    const sampleStation = getCuratedZeroAdStations()[0]!;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/passport/recommendations')) {
        const countryMatch = /country=([A-Z]{2})/.exec(url);
        const code = countryMatch?.[1] ?? 'RO';
        return new Response(
          JSON.stringify({
            countryCode: code,
            countryName: code === 'IN' ? 'India' : 'Romania',
            metrics: { annualTouristsMillions: 13, populationMillions: 19 },
            guide: {
              countryCode: code,
              region: 'Europe',
              signatureGenres: ['Local Indie', 'Balkan Groove', 'Jazz'],
              editorialTagline: 'Local music stream.',
              curatedStationHints: [],
              representativeTags: ['indie'],
            },
            stations: [sampleStation],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const onPlayStation = vi.fn();
    render(
      <I18nProvider locale="en">
        <WorldLocalRadioSection
          initialCountryCode="RO"
          activeStationId={null}
          isPlaying={false}
          onPlayStation={onPlayStation}
        />
      </I18nProvider>,
    );

    const playBtn = await screen.findByTestId(`world-local-play-${sampleStation.id}`);
    fireEvent.click(playBtn);
    expect(onPlayStation).toHaveBeenCalledWith(sampleStation);

    // Switch to Population sort -> India should be first button in list
    fireEvent.click(screen.getByTestId('country-sort-population'));
    const list = screen.getByTestId('world-country-list');
    const firstBtn = list.querySelector('button');
    expect(firstBtn?.getAttribute('data-testid')).toBe('world-country-btn-IN');

    // Switch to Alphabetical sort -> Albania (AL) should be first
    fireEvent.click(screen.getByTestId('country-sort-alphabetical'));
    const firstAlphaBtn = list.querySelector('button');
    expect(firstAlphaBtn?.getAttribute('data-testid')).toBe('world-country-btn-AL');
  });
});
