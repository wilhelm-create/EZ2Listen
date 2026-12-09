import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  getSoundscapeStations,
  getWorldExpandedStations,
  type Station,
} from '@ez2listen/core';
import { GET as stationsGet } from '../src/app/api/stations/route';
import { GET as nowPlayingGet } from '../src/app/api/now-playing/route';
import { CloudSyncProfileSchema, createEmptyCloudSyncProfile } from '../src/lib/cloud-sync-schema';
import { clearStationHealthCache } from '../src/lib/station-health';
import { WebAudioEngine } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';
import {
  MORE_GENRE_CATEGORIES,
  getStationsForCategory,
  stationMatchesCategory,
} from '../src/lib/categories';
import { I18nProvider } from '../src/lib/i18n/context';
import { StationBrowser } from '../src/components/StationBrowser';
import { MixBuilderModal } from '../src/components/MixBuilderModal';
import { TravelPacksDrawer } from '../src/components/TravelPacksDrawer';

beforeEach(() => {
  clearStationHealthCache();
  window.localStorage.clear();
  useWebPlayerStore.setState({
    customStations: [],
    overlayLayers: [],
    overlayVolume: 0.35,
    activeStation: null,
    isPlaying: false,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Expanded Providers API & Cloud Sync Schema Parity', () => {
  it('accepts all 5 new ProviderIds in /api/stations', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, {
        status: 200,
        headers: { 'content-type': 'audio/flac' },
      }),
    );

    for (const provider of [
      'flacradio',
      'francemusique',
      'concertzender',
      'publicradio',
      'indieradio',
    ] as const) {
      const res = await stationsGet(
        new Request(`https://ez2listen.com/api/stations?provider=${provider}`),
      );
      expect(res.status).toBe(200);
      const body = (await res.json()) as { stations: Station[]; count: number };
      expect(body.count).toBeGreaterThan(0);
      expect(body.stations.every((s) => s.providerId === provider)).toBe(true);
    }
  });

  it('resolves France Musique now-playing via JSON API in /api/now-playing', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('api.radiofrance.fr/livemeta/pull/408')) {
        return new Response(
          JSON.stringify({
            levels: [{ items: ['step-1'], position: 0 }],
            steps: {
              'step-1': {
                title: 'Brandenburg Concerto No. 3',
                authors: 'Johann Sebastian Bach',
                start: 1700000000,
              },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    const res = await nowPlayingGet(
      new Request(
        'https://ez2listen.com/api/now-playing?stationId=francemusique:baroque&providerId=francemusique&stationName=France+Musique+Baroque',
      ),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      source: string;
      track: { artist: string; title: string; providerId: string } | null;
    };
    expect(body.source).toBe('json');
    expect(body.track?.providerId).toBe('francemusique');
    expect(body.track?.artist).toContain('Bach');
    expect(body.track?.title).toContain('Brandenburg');
  });

  it('validates all 5 new ProviderIds in CloudSyncProfileSchema', () => {
    const worldStations = getWorldExpandedStations();
    const samples = (
      ['flacradio', 'francemusique', 'concertzender', 'publicradio', 'indieradio'] as const
    ).map((providerId) => worldStations.find((s) => s.providerId === providerId)!);

    const profile = createEmptyCloudSyncProfile('2026-12-09T22:30:00.000Z');
    profile.favoriteStations = samples;
    profile.pinnedStationIds = samples.map((s) => s.id);

    const parsed = CloudSyncProfileSchema.safeParse(profile);
    expect(parsed.success).toBe(true);
  });
});

describe('WebAudioEngine & Store Ambience Overlay + Custom Stations', () => {
  it('maintains overlay layers independently when switching live radio stations', async () => {
    const engine = new WebAudioEngine();
    await engine.startOverlay([
      { id: 'soft-rain', gain: 70 },
      { id: 'vinyl-crackle', gain: 50 },
    ]);
    engine.setOverlayVolume(0.42);

    expect(engine.getOverlayLayers()).toEqual([
      { id: 'soft-rain', gain: 70 },
      { id: 'vinyl-crackle', gain: 50 },
    ]);
    expect(engine.getOverlayVolume()).toBeCloseTo(0.42, 2);

    const liveStation: Station = {
      id: 'flacradio:naim-jazz',
      providerId: 'flacradio',
      remoteId: 'naim-jazz',
      name: 'Naim Jazz (FLAC)',
      adFreeTier: 'verified_zero_ads',
      tags: ['flac', 'jazz'],
      streams: [
        {
          url: 'https://mscp3.live-streams.nl:8342/jazz-flac.flac',
          protocol: 'icecast',
          codec: 'FLAC',
        },
      ],
    };

    await engine.playStation(liveStation);
    // Overlay must NOT be stopped by playStation()
    expect(engine.getOverlayLayers()).toHaveLength(2);

    engine.stopOverlay();
    expect(engine.getOverlayLayers()).toHaveLength(0);
    engine.destroy();
  });

  it('adds, deduplicates, and removes customStations in useWebPlayerStore', () => {
    const customA: Station = {
      id: 'custom:m3u:1',
      providerId: 'custom',
      remoteId: 'https://stream.example.com/a.mp3',
      name: 'My Custom Jazz',
      adFreeTier: 'unverified_commercial',
      tags: ['jazz'],
      streams: [
        { url: 'https://stream.example.com/a.mp3', protocol: 'icecast', codec: 'MP3' },
      ],
    };
    const duplicateUrl: Station = {
      ...customA,
      id: 'custom:m3u:2',
      name: 'Duplicate URL Jazz',
    };

    useWebPlayerStore.getState().addCustomStations([customA, duplicateUrl]);
    expect(useWebPlayerStore.getState().customStations).toHaveLength(1);
    expect(useWebPlayerStore.getState().customStations[0]?.name).toBe('My Custom Jazz');

    useWebPlayerStore.getState().removeCustomStation('custom:m3u:1');
    expect(useWebPlayerStore.getState().customStations).toHaveLength(0);
  });
});

describe('Categories, M3U/OPML Import, 4-Layer Mixer & Archive CC Search UI', () => {
  it('matches expanded curated stations across primary & new More Genres categories', () => {
    const allStations = [...getSoundscapeStations(), ...getWorldExpandedStations()];

    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'flac-lossless')).toBe(true);
    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'generative-music')).toBe(true);
    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'balkan')).toBe(true);
    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'synthwave')).toBe(true);
    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'deep-focus')).toBe(true);
    expect(MORE_GENRE_CATEGORIES.some((g) => g.id === 'cafe-bistro')).toBe(true);

    const flacMatches = getStationsForCategory(allStations, 'flac-lossless');
    expect(flacMatches.length).toBeGreaterThanOrEqual(7);

    const genMatches = getStationsForCategory(allStations, 'generative-music');
    expect(genMatches.length).toBeGreaterThanOrEqual(4);

    const folkit = allStations.find((s) => s.id === 'concertzender:folkit')!;
    expect(stationMatchesCategory(folkit, 'balkan')).toBe(true);
  });

  it('imports M3U and OPML playlists inside StationBrowser modal and surfaces customStations', () => {
    const imported: Station[] = [];
    const onAddCustomStations = vi.fn((stations: readonly Station[]) => {
      imported.push(...stations);
    });
    const onRemoveCustomStation = vi.fn();

    const { rerender } = render(
      <I18nProvider locale="en">
        <StationBrowser
          stations={getSoundscapeStations()}
          loading={false}
          selectedCategoryId={null}
          onSelectCategory={vi.fn()}
          searchQuery=""
          activeStationId={null}
          isPlaying={false}
          pinnedStationIds={[]}
          onPlayStation={vi.fn()}
          onTogglePlayPause={vi.fn()}
          onTogglePin={vi.fn()}
          customStations={[]}
          onAddCustomStations={onAddCustomStations}
          onRemoveCustomStation={onRemoveCustomStation}
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByTestId('open-import-streams-button'));
    const textarea = screen.getByLabelText('Paste M3U or OPML playlist');
    fireEvent.change(textarea, {
      target: {
        value:
          '#EXTM3U\n#EXTINF:-1 group-title="Jazz",Imported Cafe Jazz\nhttps://stream.example.com/cafe.mp3\n',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Import Playlist/i }));

    expect(onAddCustomStations).toHaveBeenCalledTimes(1);
    expect(imported).toHaveLength(1);
    expect(imported[0]?.name).toBe('Imported Cafe Jazz');

    // Also test OPML import
    fireEvent.change(textarea, {
      target: {
        value:
          '<opml version="2.0"><body><outline text="OPML Baroque" url="https://stream.example.com/baroque.aac" /></body></opml>',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Import Playlist/i }));
    expect(imported).toHaveLength(2);
    expect(imported[1]?.name).toBe('OPML Baroque');

    // Rerender with customStations surfaced
    rerender(
      <I18nProvider locale="en">
        <StationBrowser
          stations={getSoundscapeStations()}
          loading={false}
          selectedCategoryId={null}
          onSelectCategory={vi.fn()}
          searchQuery=""
          activeStationId={null}
          isPlaying={false}
          pinnedStationIds={[]}
          onPlayStation={vi.fn()}
          onTogglePlayPause={vi.fn()}
          onTogglePin={vi.fn()}
          customStations={imported}
          onAddCustomStations={onAddCustomStations}
          onRemoveCustomStation={onRemoveCustomStation}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Imported Cafe Jazz')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Remove custom stream Imported Cafe Jazz'));
    expect(onRemoveCustomStation).toHaveBeenCalledWith(imported[0]?.id);
  });

  it('supports up to 4 layers and category grouping in MixBuilderModal', () => {
    expect(MAX_SOUNDSCAPE_MIX_LAYERS).toBe(4);
    render(
      <I18nProvider locale="en">
        <MixBuilderModal
          open
          onClose={vi.fn()}
          activeMixLayers={[
            { id: 'gen-eno-ambient', gain: 70 },
            { id: 'soft-rain', gain: 60 },
            { id: 'vinyl-crackle', gain: 50 },
          ]}
          activeMixName="Focus Mix"
          isPlayingMix={false}
          onPlayMix={vi.fn()}
          onUpdateLayerVolumes={vi.fn()}
          onStopMix={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByText('0-MB Generative Music')).toBeTruthy();
    expect(screen.getByText('Nature & Travel')).toBeTruthy();
    expect(screen.getByText('Noise & Focus')).toBeTruthy();
    expect(screen.getByText(/Active Layers \(3\/4\)/i)).toBeTruthy();

    // Adding a 4th layer succeeds
    fireEvent.click(screen.getByRole('button', { name: /40Hz Binaural Focus/i }));
    expect(screen.getByText(/Active Layers \(4\/4\)/i)).toBeTruthy();
  });

  it('displays Commercial/Lobby Safe vs Personal Only badges and searches Archive.org CC packs in TravelPacksDrawer', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          response: {
            docs: [
              {
                identifier: 'cc0-piano-demo',
                title: 'CC0 Nocturne Piano',
                creator: 'Open Pianist',
                description: 'Royalty-free solo piano recordings.',
                licenseurl: 'https://creativecommons.org/publicdomain/zero/1.0/',
                subject: 'Piano',
                item_size: 25 * 1024 * 1024,
              },
            ],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    const onDownloadPack = vi.fn();
    render(
      <I18nProvider locale="en">
        <TravelPacksDrawer
          open
          onClose={vi.fn()}
          isOffline={false}
          downloadedPacks={[]}
          downloadProgressByPackId={{}}
          activeOfflinePackId={null}
          activeOfflineTrackIndex={0}
          isPlaying={false}
          offlineStorageBytes={0}
          onDownloadPack={onDownloadPack}
          onCancelDownload={vi.fn()}
          onDeletePack={vi.fn()}
          onPlayPackTrack={vi.fn()}
          onTogglePlayPause={vi.fn()}
        />
      </I18nProvider>,
    );

    // Curated packs display both badge variants
    expect(screen.getAllByTestId('commercial-safe-badge').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('personal-only-badge').length).toBeGreaterThan(0);

    // Search Archive.org CC Music
    const input = screen.getByLabelText('Search Archive.org Creative Commons music');
    fireEvent.change(input, { target: { value: 'piano' } });
    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));

    await waitFor(() => {
      expect(screen.getByText('CC0 Nocturne Piano')).toBeTruthy();
    });

    const downloadButtons = screen.getAllByRole('button', { name: /Download/i });
    fireEvent.click(downloadButtons[0]!);
    expect(onDownloadPack).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'ia:cc0-piano-demo',
        commercialSafe: true,
      }),
    );
  });
});
