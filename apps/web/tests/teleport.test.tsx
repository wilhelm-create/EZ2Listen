import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  TELEPORT_MOODS,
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
import { EN_DICTIONARY } from '../src/lib/i18n/messages/en';
import { playAnalogTunerBurst } from '../src/lib/web-audio-engine';
import { MAX_TELEPORT_HISTORY_IDS, useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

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

describe('Retro Analog Tuner Static synthesis (playAnalogTunerBurst)', () => {
  it('synthesizes bandpass-filtered white noise + quick sine carrier sweep at ~0.12 peak gain and disconnects cleanly after durationMs', () => {
    vi.useFakeTimers();

    const createdGains: Array<{
      peakRamps: number[];
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];
    const createdFilters: Array<{
      type: BiquadFilterType;
      freqRamps: number[];
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];
    const createdOscillators: Array<{
      type: OscillatorType;
      startedAt: number | null;
      stoppedAt: number | null;
      disconnect: ReturnType<typeof vi.fn>;
      onended: (() => void) | null;
    }> = [];
    const createdBufferSources: Array<{
      buffer: AudioBuffer | null;
      startedAt: number | null;
      stoppedAt: number | null;
      disconnect: ReturnType<typeof vi.fn>;
      onended: (() => void) | null;
    }> = [];

    const mockDestination = {} as AudioDestinationNode;
    const mockCtx = {
      currentTime: 5,
      sampleRate: 44100,
      destination: mockDestination,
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
        const record = {
          buffer: null as AudioBuffer | null,
          startedAt: null as number | null,
          stoppedAt: null as number | null,
          disconnect: vi.fn(),
          onended: null as (() => void) | null,
        };
        createdBufferSources.push(record);
        return {
          get buffer() {
            return record.buffer;
          },
          set buffer(val: AudioBuffer | null) {
            record.buffer = val;
          },
          get onended() {
            return record.onended;
          },
          set onended(fn: (() => void) | null) {
            record.onended = fn;
          },
          connect: vi.fn(),
          disconnect: record.disconnect,
          start: vi.fn((when = 0) => {
            record.startedAt = when;
          }),
          stop: vi.fn((when = 0) => {
            record.stoppedAt = when;
          }),
        } as unknown as AudioBufferSourceNode;
      }),
      createBiquadFilter: vi.fn(() => {
        const record = {
          type: 'lowpass' as BiquadFilterType,
          freqRamps: [] as number[],
          disconnect: vi.fn(),
        };
        createdFilters.push(record);
        return {
          get type() {
            return record.type;
          },
          set type(val: BiquadFilterType) {
            record.type = val;
          },
          Q: { value: 1, setValueAtTime: vi.fn() },
          frequency: {
            value: 1000,
            setValueAtTime: vi.fn((v: number) => {
              record.freqRamps.push(v);
            }),
            linearRampToValueAtTime: vi.fn((v: number) => {
              record.freqRamps.push(v);
            }),
          },
          connect: vi.fn(),
          disconnect: record.disconnect,
        } as unknown as BiquadFilterNode;
      }),
      createOscillator: vi.fn(() => {
        const record = {
          type: 'sawtooth' as OscillatorType,
          startedAt: null as number | null,
          stoppedAt: null as number | null,
          disconnect: vi.fn(),
          onended: null as (() => void) | null,
        };
        createdOscillators.push(record);
        return {
          get type() {
            return record.type;
          },
          set type(val: OscillatorType) {
            record.type = val;
          },
          get onended() {
            return record.onended;
          },
          set onended(fn: (() => void) | null) {
            record.onended = fn;
          },
          frequency: {
            value: 440,
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
          disconnect: record.disconnect,
          start: vi.fn((when = 0) => {
            record.startedAt = when;
          }),
          stop: vi.fn((when = 0) => {
            record.stoppedAt = when;
          }),
        } as unknown as OscillatorNode;
      }),
      createGain: vi.fn(() => {
        const record = {
          peakRamps: [] as number[],
          disconnect: vi.fn(),
        };
        createdGains.push(record);
        return {
          gain: {
            value: 1,
            setValueAtTime: vi.fn((v: number) => {
              record.peakRamps.push(v);
            }),
            linearRampToValueAtTime: vi.fn((v: number) => {
              record.peakRamps.push(v);
            }),
            exponentialRampToValueAtTime: vi.fn((v: number) => {
              record.peakRamps.push(v);
            }),
          },
          connect: vi.fn(),
          disconnect: record.disconnect,
        } as unknown as GainNode;
      }),
    } as unknown as AudioContext;

    expect(playAnalogTunerBurst(260, null)).toBe(false);

    const ok = playAnalogTunerBurst(260, mockCtx);
    expect(ok).toBe(true);

    // Verify bandpass-filtered white noise buffer
    expect(createdBufferSources).toHaveLength(1);
    const noiseSrc = createdBufferSources[0]!;
    expect(noiseSrc.buffer).not.toBeNull();
    const samples = noiseSrc.buffer!.getChannelData(0);
    expect(samples.some((s) => s !== 0)).toBe(true);
    expect(noiseSrc.startedAt).toBe(5);
    expect(noiseSrc.stoppedAt).toBeCloseTo(5.26, 3);

    expect(createdFilters).toHaveLength(1);
    expect(createdFilters[0]!.type).toBe('bandpass');
    expect(createdFilters[0]!.freqRamps.length).toBeGreaterThanOrEqual(3);

    // Verify soft sine carrier sweep
    expect(createdOscillators).toHaveLength(1);
    const carrier = createdOscillators[0]!;
    expect(carrier.type).toBe('sine');
    expect(carrier.startedAt).toBe(5);
    expect(carrier.stoppedAt).toBeCloseTo(5.26, 3);

    // Verify low non-jarring volume (~0.12 peak envelope)
    const allEnvelopeRamps = createdGains.flatMap((g) => g.peakRamps);
    expect(allEnvelopeRamps).toContain(0.12);
    expect(Math.max(...allEnvelopeRamps)).toBeLessThanOrEqual(0.15);

    // Advance past durationMs and verify every node disconnects cleanly
    vi.advanceTimersByTime(300);
    expect(noiseSrc.disconnect).toHaveBeenCalledTimes(1);
    expect(createdFilters[0]!.disconnect).toHaveBeenCalledTimes(1);
    expect(carrier.disconnect).toHaveBeenCalledTimes(1);
    for (const gain of createdGains) {
      expect(gain.disconnect).toHaveBeenCalledTimes(1);
    }
  });
});

describe('Web Store teleportStation repeat-avoidance & tuner sound toggle', () => {
  it('avoids repeats across teleportHistoryIds (capped at 12), filters by mood, and respects teleportTunerSoundEnabled', async () => {
    const flacStations: Station[] = [
      ...getRadioParadiseStations(),
      ...getCuratedZeroAdStations(),
    ].filter((s) => s.streams.some((st) => st.codec === 'FLAC'));
    expect(flacStations.length).toBeGreaterThanOrEqual(2);

    useWebPlayerStore.getState().setTeleportMood('audiophile-flac');
    expect(useWebPlayerStore.getState().teleportMood).toBe('audiophile-flac');

    const firstPick = await useWebPlayerStore.getState().teleportStation();
    expect(firstPick).not.toBeNull();
    expect(firstPick?.streams.some((st) => st.codec === 'FLAC')).toBe(true);
    expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledTimes(1);
    expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledWith(260);
    expect(mockEngine.playStation).toHaveBeenCalledWith(firstPick);
    expect(useWebPlayerStore.getState().teleportHistoryIds).toEqual([firstPick!.id]);

    // Second teleport with tuner sound disabled must pick a different FLAC station and skip tuner burst
    useWebPlayerStore.getState().setTeleportTunerSoundEnabled(false);
    expect(useWebPlayerStore.getState().teleportTunerSoundEnabled).toBe(false);

    const secondPick = await useWebPlayerStore.getState().teleportStation();
    expect(secondPick).not.toBeNull();
    expect(secondPick?.id).not.toBe(firstPick?.id);
    expect(secondPick?.streams.some((st) => st.codec === 'FLAC')).toBe(true);
    expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledTimes(1); // still 1 (not called again)

    // Verify 12-item history cap and zero consecutive repeats across 15 teleports in 'surprise' mode
    useWebPlayerStore.getState().setTeleportMood('surprise');
    let previousId = useWebPlayerStore.getState().activeStation?.id ?? null;
    for (let i = 0; i < 15; i += 1) {
      const picked = await useWebPlayerStore.getState().teleportStation();
      expect(picked).not.toBeNull();
      expect(picked?.providerId).not.toBe('soundscape');
      expect(picked?.id).not.toBe(previousId);
      previousId = picked?.id ?? null;
    }

    const history = useWebPlayerStore.getState().teleportHistoryIds;
    expect(history.length).toBeLessThanOrEqual(MAX_TELEPORT_HISTORY_IDS);
    expect(new Set(history).size).toBe(history.length);
  });
});

describe('WebPlayerShell Teleport button, mood selector & analog tuner toggle UI', () => {
  it('renders mobile-first 44px+ Teleport button, all 6 mood options, and tuner static toggle with zero green classes', async () => {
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
      const initialStations = makeCatalog();
      const { container } = render(
        <I18nProvider locale="en">
          <WebPlayerShell initialStations={initialStations} />
        </I18nProvider>,
      );

      expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

      const teleportBtn = screen.getByTestId('teleport-button');
      expect(teleportBtn.textContent).toContain(EN_DICTIONARY.teleport.buttonLabel);
      expect(teleportBtn.className).toContain('min-h-[44px]');

      const moodSelect = screen.getByTestId('teleport-mood-select') as HTMLSelectElement;
      const options = Array.from(moodSelect.querySelectorAll('option')).map((o) => ({
        value: o.value,
        label: o.textContent,
      }));
      expect(options.map((o) => o.value)).toEqual([...TELEPORT_MOODS]);
      expect(options.map((o) => o.label)).toEqual([
        'Surprise',
        'Late Night',
        'Morning Coffee',
        'Deep Focus',
        'Roadtrip',
        'Audiophile FLAC',
      ]);

      // Switch mood to Audiophile FLAC
      fireEvent.change(moodSelect, { target: { value: 'audiophile-flac' } });
      expect(useWebPlayerStore.getState().teleportMood).toBe('audiophile-flac');

      // Click Teleport button -> triggers analog tuner burst + plays a FLAC station
      await act(async () => {
        fireEvent.click(teleportBtn);
      });

      expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledTimes(1);
      expect(mockEngine.playStation).toHaveBeenCalledTimes(1);
      const active = useWebPlayerStore.getState().activeStation;
      expect(active).not.toBeNull();
      expect(active?.streams.some((st) => st.codec === 'FLAC')).toBe(true);

      // Toggle off Analog Tuner Static sound in UI and teleport again
      const tunerToggle = screen.getByTestId('teleport-tuner-toggle');
      expect(tunerToggle.getAttribute('aria-pressed')).toBe('true');
      fireEvent.click(tunerToggle);
      expect(tunerToggle.getAttribute('aria-pressed')).toBe('false');
      expect(useWebPlayerStore.getState().teleportTunerSoundEnabled).toBe(false);

      await act(async () => {
        fireEvent.click(teleportBtn);
      });

      expect(mockEngine.playAnalogTunerBurst).toHaveBeenCalledTimes(1);
      expect(mockEngine.playStation).toHaveBeenCalledTimes(2);
      expect(useWebPlayerStore.getState().activeStation?.id).not.toBe(active?.id);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
