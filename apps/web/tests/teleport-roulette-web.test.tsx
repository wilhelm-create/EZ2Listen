import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import {
  ANALOG_TUNER_DEFAULT_DURATION_MS,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type Station,
} from '@ez2listen/core';

const mockEngine = {
  playStation: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  resume: vi.fn().mockResolvedValue(undefined),
  stop: vi.fn(),
  setMuted: vi.fn(),
  setVolume: vi.fn(),
  setCrossfadeMs: vi.fn(),
  setStationGainDb: vi.fn(),
  setEqBands: vi.fn(),
  setEqBandGain: vi.fn(),
  setHeadphoneCrossfeed: vi.fn(),
  setTubeWarmth: vi.fn(),
  startOverlay: vi.fn().mockResolvedValue(undefined),
  stopOverlay: vi.fn(),
  setOverlayVolume: vi.fn(),
  playSingingBowlChime: vi.fn().mockReturnValue(true),
  playAnalogTunerBurst: vi.fn().mockReturnValue(true),
  cancelSleepFadeOut: vi.fn(),
  startSleepFadeOut: vi.fn(),
  subscribe: vi.fn(() => () => {}),
  setMediaSessionNavigationHandlers: vi.fn(),
  updateMediaSessionMetadata: vi.fn(),
  getState: () => ({
    status: 'idle' as const,
    isPlaying: false,
    isBuffering: false,
    dspActive: false,
    adShieldActive: false,
    activeStationId: null,
    activeStreamUrl: null,
    volume: 0.85,
    muted: false,
    stationGainDb: 0,
    crossfadeMs: 1000,
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  }),
};

vi.mock('../src/lib/web-audio-engine', async () => {
  const actual = await vi.importActual<typeof import('../src/lib/web-audio-engine')>(
    '../src/lib/web-audio-engine',
  );
  return {
    ...actual,
    getWebAudioEngine: () => mockEngine,
  };
});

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

import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { playAnalogTunerBurst } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';

function makeCatalog(): Station[] {
  return [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
  ];
}

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, '', '/');
  useWebPlayerStore.setState({
    stations: makeCatalog(),
    hiddenOfflineIds: [],
    activeStation: null,
    activeOfflinePackId: null,
    activeMixLayers: [],
    overlayLayers: [],
    volume: 0.85,
    muted: false,
    lobbySafeLocked: false,
    teleportMood: 'surprise',
    teleportTunerSoundEnabled: true,
    teleportHistoryIds: [],
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('playAnalogTunerBurst 220ms default & detent click synthesis', () => {
  it('defaults to 220ms and synthesizes static + detent click using 1 BufferSource, 1 Filter, and 1 Oscillator', () => {
    vi.useFakeTimers();

    const createdBufferSources: Array<{
      buffer: AudioBuffer | null;
      startedAt: number | null;
      stoppedAt: number | null;
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];
    const createdFilters: Array<{ disconnect: ReturnType<typeof vi.fn> }> = [];
    const createdOscillators: Array<{
      startedAt: number | null;
      stoppedAt: number | null;
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];

    const mockCtx = {
      currentTime: 2,
      sampleRate: 44100,
      destination: {} as AudioDestinationNode,
      createBuffer: vi.fn((channels: number, length: number, sampleRate: number) => {
        const channelArray = new Float32Array(length);
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          duration: length / sampleRate,
          getChannelData: () => channelArray,
        } as unknown as AudioBuffer;
      }),
      createBufferSource: vi.fn(() => {
        const rec = {
          buffer: null as AudioBuffer | null,
          startedAt: null as number | null,
          stoppedAt: null as number | null,
          disconnect: vi.fn(),
        };
        createdBufferSources.push(rec);
        return {
          get buffer() {
            return rec.buffer;
          },
          set buffer(val: AudioBuffer | null) {
            rec.buffer = val;
          },
          onended: null,
          connect: vi.fn(),
          disconnect: rec.disconnect,
          start: vi.fn((when = 0) => {
            rec.startedAt = when;
          }),
          stop: vi.fn((when = 0) => {
            rec.stoppedAt = when;
          }),
        } as unknown as AudioBufferSourceNode;
      }),
      createBiquadFilter: vi.fn(() => {
        const rec = { disconnect: vi.fn() };
        createdFilters.push(rec);
        return {
          type: 'bandpass',
          Q: { value: 1, setValueAtTime: vi.fn() },
          frequency: {
            value: 1000,
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
          disconnect: rec.disconnect,
        } as unknown as BiquadFilterNode;
      }),
      createOscillator: vi.fn(() => {
        const rec = {
          startedAt: null as number | null,
          stoppedAt: null as number | null,
          disconnect: vi.fn(),
        };
        createdOscillators.push(rec);
        return {
          type: 'sine',
          onended: null,
          frequency: {
            value: 440,
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
          disconnect: rec.disconnect,
          start: vi.fn((when = 0) => {
            rec.startedAt = when;
          }),
          stop: vi.fn((when = 0) => {
            rec.stoppedAt = when;
          }),
        } as unknown as OscillatorNode;
      }),
      createGain: vi.fn(() => ({
        gain: {
          value: 1,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      })) as unknown as () => GainNode,
    } as unknown as AudioContext;

    expect(ANALOG_TUNER_DEFAULT_DURATION_MS).toBe(220);
    const ok = playAnalogTunerBurst(undefined, mockCtx);
    expect(ok).toBe(true);
    expect(createdBufferSources).toHaveLength(1);
    expect(createdFilters).toHaveLength(1);
    expect(createdOscillators).toHaveLength(1);
    expect(createdBufferSources[0]!.stoppedAt).toBeCloseTo(2.22, 3);
    expect(createdOscillators[0]!.stoppedAt).toBeCloseTo(2.22, 3);

    vi.advanceTimersByTime(300);
    expect(createdBufferSources[0]!.disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('WebPlayerShell ?teleport= deep-link handling', () => {
  it('applies ?teleport=late-night&tuner=0 on mount without playing tuner burst', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ stations: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    try {
      window.history.replaceState({}, '', '/?teleport=late-night&tuner=0');
      const catalog = makeCatalog();
      await act(async () => {
        render(
          <I18nProvider locale="en">
            <WebPlayerShell initialStations={catalog} />
          </I18nProvider>,
        );
      });

      await waitFor(() => {
        expect(mockEngine.playStation).toHaveBeenCalledTimes(1);
      });
      expect(useWebPlayerStore.getState().teleportMood).toBe('late-night');
      expect(useWebPlayerStore.getState().teleportTunerSoundEnabled).toBe(false);
      expect(mockEngine.playAnalogTunerBurst).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('normalizes ?teleport=lossless-surprise to audiophile-flac and plays a FLAC station', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ stations: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    try {
      window.history.replaceState({}, '', '/?teleport=lossless-surprise');
      const catalog = makeCatalog();
      await act(async () => {
        render(
          <I18nProvider locale="en">
            <WebPlayerShell initialStations={catalog} />
          </I18nProvider>,
        );
      });

      await waitFor(() => {
        expect(mockEngine.playStation).toHaveBeenCalledTimes(1);
      });
      expect(useWebPlayerStore.getState().teleportMood).toBe('audiophile-flac');
      expect(useWebPlayerStore.getState().activeStation?.streams.some((s) => s.codec === 'FLAC')).toBe(
        true,
      );
      expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('suppresses ?teleport=1 when preset=lobby-safe is locked', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ stations: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    try {
      window.history.replaceState({}, '', '/?preset=lobby-safe&teleport=1');
      const catalog = makeCatalog();
      await act(async () => {
        render(
          <I18nProvider locale="en">
            <WebPlayerShell initialStations={catalog} initialPreset="lobby-safe" />
          </I18nProvider>,
        );
      });

      expect(useWebPlayerStore.getState().lobbySafeLocked).toBe(true);
      expect(mockEngine.playStation).not.toHaveBeenCalled();
      expect(mockEngine.playAnalogTunerBurst).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('llms.txt and llms-full.txt Teleport Radio Roulette documentation', () => {
  it('documents Teleport Radio Roulette & Analog Tuner Sound and canonical ?teleport= deep-links', async () => {
    const llmsText = await getLlmsTxt().text();
    const llmsFullText = await getLlmsFullTxt().text();

    for (const content of [llmsText, llmsFullText]) {
      expect(content).toContain('Teleport Radio Roulette & Analog Tuner Sound');
      expect(content).toContain('https://ez2listen.com/?teleport=1');
      expect(content).toContain('?teleport=late-night');
      expect(content).toContain('?teleport=lossless-surprise');
    }
  });
});
