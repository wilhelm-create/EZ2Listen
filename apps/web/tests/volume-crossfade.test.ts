import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Station } from '@ez2listen/core';
import { WebAudioEngine, getWebAudioEngine } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';

function makeProceduralStation(id: string, soundscapeId = 'brown-noise'): Station {
  return {
    id,
    providerId: 'soundscape',
    remoteId: soundscapeId,
    name: `Station ${id}`,
    brandName: 'EZ2Listen Test',
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: ['test'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#60A5FA',
    streams: [
      {
        url: `procedural://soundscape/${soundscapeId}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Procedural',
      },
    ],
  };
}

function makeLiveStation(id: string, url = 'https://stream.example.com/live.mp3'): Station {
  return {
    id,
    providerId: 'somafm',
    remoteId: id,
    name: `Live ${id}`,
    brandName: 'EZ2Listen Test',
    adFreeTier: 'zero_ad_curated',
    lobbySafe: true,
    tags: ['test'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#60A5FA',
    streams: [
      {
        url,
        protocol: 'http',
        codec: 'MP3',
        label: 'Live MP3',
      },
    ],
  };
}

interface MockGainParam {
  value: number;
  setValueAtTime: ReturnType<typeof vi.fn>;
  linearRampToValueAtTime: ReturnType<typeof vi.fn>;
  setTargetAtTime: ReturnType<typeof vi.fn>;
  cancelScheduledValues: ReturnType<typeof vi.fn>;
}

function installMockAudioContext(): {
  gainNodes: Array<{ gain: MockGainParam; disconnect: ReturnType<typeof vi.fn> }>;
  restore: () => void;
} {
  const gainNodes: Array<{ gain: MockGainParam; disconnect: ReturnType<typeof vi.fn> }> = [];
  const originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;

  class MockAudioContext {
    public currentTime = 0;
    public state: AudioContextState = 'running';
    public sampleRate = 48000;
    public destination = {};

    resume = vi.fn().mockResolvedValue(undefined);
    suspend = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);

    createGain() {
      const param: MockGainParam = {
        value: 1,
        setValueAtTime: vi.fn((v: number) => {
          param.value = v;
        }),
        linearRampToValueAtTime: vi.fn((v: number) => {
          param.value = v;
        }),
        setTargetAtTime: vi.fn((v: number) => {
          param.value = v;
        }),
        cancelScheduledValues: vi.fn(),
      };
      const node = {
        gain: param,
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      gainNodes.push(node);
      return node;
    }

    createBiquadFilter() {
      return {
        type: 'peaking',
        frequency: { value: 1000 },
        Q: { value: 1 },
        gain: { value: 0, setTargetAtTime: vi.fn() },
        connect: vi.fn(),
      };
    }

    createAnalyser() {
      return {
        fftSize: 1024,
        smoothingTimeConstant: 0.55,
        minDecibels: -85,
        maxDecibels: -12,
        frequencyBinCount: 512,
        getByteFrequencyData: vi.fn(),
        connect: vi.fn(),
      };
    }

    createBuffer(channels: number, length: number, sampleRate: number) {
      const data = new Float32Array(length);
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: () => data,
      };
    }

    createBufferSource() {
      return {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 440, setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }
  }

  (window as unknown as { AudioContext: unknown }).AudioContext = MockAudioContext;
  return {
    gainNodes,
    restore: () => {
      (window as unknown as { AudioContext?: unknown }).AudioContext = originalAudioContext;
    },
  };
}

describe('Per-Station Volume Memory & Smooth Station Crossfade', () => {
  beforeEach(() => {
    window.localStorage.clear();
    const engine = getWebAudioEngine();
    engine.stop();
    engine.setStationGainDb(0);
    engine.setCrossfadeMs(1000);
    engine.setVolume(0.85);
    useWebPlayerStore.setState({
      activeStation: null,
      stationVolumeOffsets: {},
      crossfadeMs: 1000,
      volume: 0.85,
      muted: false,
      lobbySafeLocked: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('clamps per-station gain trim to [-12, +6] dB without altering master volume', () => {
    const engine = new WebAudioEngine();
    engine.setVolume(0.75);

    engine.setStationGainDb(-24);
    expect(engine.getStationGainDb()).toBe(-12);
    expect(engine.getState().stationGainDb).toBe(-12);
    expect(engine.getState().volume).toBe(0.75);

    engine.setStationGainDb(18);
    expect(engine.getStationGainDb()).toBe(6);
    expect(engine.getState().stationGainDb).toBe(6);
    expect(engine.getState().volume).toBe(0.75);

    engine.setStationGainDb(Number.NaN);
    expect(engine.getStationGainDb()).toBe(0);

    engine.destroy();
  });

  it('enforces LRU 200-station cap on stationVolumeOffsets and refreshes recency on update', () => {
    const store = useWebPlayerStore.getState();

    for (let i = 0; i < 205; i += 1) {
      store.setStationVolumeOffset(`station-${i}`, -3);
    }

    const offsetsAfterInsert = useWebPlayerStore.getState().stationVolumeOffsets;
    const keysAfterInsert = Object.keys(offsetsAfterInsert);
    expect(keysAfterInsert.length).toBe(200);
    expect(offsetsAfterInsert['station-0']).toBeUndefined();
    expect(offsetsAfterInsert['station-4']).toBeUndefined();
    expect(offsetsAfterInsert['station-5']).toBe(-3);
    expect(offsetsAfterInsert['station-204']).toBe(-3);

    // Touch station-5 so it moves to most-recently-used, then add station-205
    useWebPlayerStore.getState().setStationVolumeOffset('station-5', 2.5);
    useWebPlayerStore.getState().setStationVolumeOffset('station-205', -1.5);

    const offsetsAfterLru = useWebPlayerStore.getState().stationVolumeOffsets;
    expect(Object.keys(offsetsAfterLru).length).toBe(200);
    expect(offsetsAfterLru['station-5']).toBe(2.5);
    expect(offsetsAfterLru['station-6']).toBeUndefined();
    expect(offsetsAfterLru['station-205']).toBe(-1.5);
  });

  it('auto-applies saved per-station dB trim on playStation and resets cleanly', async () => {
    const stationA = makeLiveStation('station-a');
    const stationB = makeLiveStation('station-b');
    const engine = getWebAudioEngine();

    useWebPlayerStore.getState().setStationVolumeOffset('station-a', -6);
    useWebPlayerStore.getState().setStationVolumeOffset('station-b', 4.5);

    await useWebPlayerStore.getState().playStation(stationA);
    expect(engine.getStationGainDb()).toBe(-6);

    await useWebPlayerStore.getState().playStation(stationB);
    expect(engine.getStationGainDb()).toBe(4.5);

    // Live adjustment on active station updates engine immediately
    useWebPlayerStore.getState().setStationVolumeOffset('station-b', -10);
    expect(engine.getStationGainDb()).toBe(-10);

    // Resetting active station restores 0 dB trim
    useWebPlayerStore.getState().resetStationVolumeOffset('station-b');
    expect(engine.getStationGainDb()).toBe(0);
    expect(useWebPlayerStore.getState().stationVolumeOffsets['station-b']).toBeUndefined();
  });

  it('supports crossfade enable/disable and ramps gain smoothly on station switch', async () => {
    vi.useFakeTimers();
    const mockCtx = installMockAudioContext();

    try {
      const engine = new WebAudioEngine();
      const station1 = makeProceduralStation('proc-1', 'brown-noise');
      const station2 = makeProceduralStation('proc-2', 'pink-noise');

      engine.setCrossfadeMs(1000);
      expect(engine.getCrossfadeMs()).toBe(1000);

      await engine.playStation(station1);
      // primarySoundscapeGain is index 1 in ensureDspGraph (0=preamp, 1=primaryGain)
      const primaryGain = mockCtx.gainNodes[1];
      expect(primaryGain).toBeDefined();

      // Switch to station2 while station1 is playing -> crossfade ramps from 0 to 1
      await engine.playStation(station2);
      const initialCalls = primaryGain!.gain.setTargetAtTime.mock.calls.length;

      // Halfway through 1000ms crossfade (~520ms)
      await vi.advanceTimersByTimeAsync(520);
      const midCalls = primaryGain!.gain.setTargetAtTime.mock.calls;
      expect(midCalls.length).toBeGreaterThan(initialCalls);
      const midGainValue = midCalls[midCalls.length - 1]?.[0] as number;
      expect(midGainValue).toBeGreaterThan(0.3);
      expect(midGainValue).toBeLessThan(0.9);

      // Finish crossfade (> 1000ms + cleanup)
      await vi.advanceTimersByTimeAsync(600);
      const endCalls = primaryGain!.gain.setTargetAtTime.mock.calls;
      const finalGainValue = endCalls[endCalls.length - 1]?.[0] as number;
      expect(finalGainValue).toBeCloseTo(1, 2);

      // Outgoing fade-out gain node should have ramped to 0 and disconnected
      const fadeOutNode = mockCtx.gainNodes.find((n) =>
        n.gain.linearRampToValueAtTime.mock.calls.some((c) => c[0] === 0),
      );
      expect(fadeOutNode).toBeDefined();
      expect(fadeOutNode!.disconnect).toHaveBeenCalled();

      // Disabling crossfade (0ms) skips fade ramp and applies full gain immediately
      engine.setCrossfadeMs(0);
      expect(engine.getCrossfadeMs()).toBe(0);
      await engine.playStation(station1);
      const immediateCall = primaryGain!.gain.setTargetAtTime.mock.calls.at(-1)?.[0] as number;
      expect(immediateCall).toBeCloseTo(1, 2);

      engine.destroy();
    } finally {
      mockCtx.restore();
    }
  });

  it('supports 0s / 1.5s / 3s / 5s crossfade presets and preserves outgoing station gain on switch', async () => {
    vi.useFakeTimers();
    const mockCtx = installMockAudioContext();

    try {
      const store = useWebPlayerStore.getState();
      for (const presetMs of [0, 1500, 3000, 5000]) {
        store.setCrossfadeMs(presetMs);
        expect(useWebPlayerStore.getState().crossfadeMs).toBe(presetMs);
        expect(getWebAudioEngine().getCrossfadeMs()).toBe(presetMs);
      }

      const stationA = makeProceduralStation('proc-a', 'brown-noise');
      const stationB = makeProceduralStation('proc-b', 'pink-noise');
      useWebPlayerStore.getState().setStationVolumeOffset('proc-a', -6);
      useWebPlayerStore.getState().setStationVolumeOffset('proc-b', 6);
      useWebPlayerStore.getState().setCrossfadeMs(3000);

      await useWebPlayerStore.getState().playStation(stationA);
      expect(getWebAudioEngine().getStationGainDb()).toBe(-6);

      const callsBeforeSwitch = mockCtx.gainNodes.length;
      await useWebPlayerStore.getState().playStation(stationB);
      expect(getWebAudioEngine().getStationGainDb()).toBe(6);

      // The outgoing fadeOutGain node created during switch must start at stationA's -6 dB linear gain (~0.5012),
      // not stationB's +6 dB (~1.995).
      const fadeOutNodes = mockCtx.gainNodes
        .slice(callsBeforeSwitch)
        .filter((n) => n.gain.linearRampToValueAtTime.mock.calls.some((c) => c[0] === 0));
      expect(fadeOutNodes.length).toBeGreaterThan(0);
      const fadeOutStartGain = fadeOutNodes[0]!.gain.setValueAtTime.mock.calls[0]?.[0] as number;
      expect(fadeOutStartGain).toBeCloseTo(10 ** (-6 / 20), 4);

      await vi.advanceTimersByTimeAsync(3100);
    } finally {
      mockCtx.restore();
    }
  });

  it('sanitizes persisted stationVolumeOffsets and crossfadeMs on rehydration', async () => {
    const oversizedOffsets: Record<string, unknown> = {};
    for (let i = 0; i < 205; i += 1) {
      oversizedOffsets[`station-${i}`] = i === 204 ? 14.3 : -2.2;
    }
    oversizedOffsets['bad-nan'] = Number.NaN;
    oversizedOffsets['bad-str'] = 'loud';
    oversizedOffsets[''] = 3;

    const storageKey = useWebPlayerStore.persist.getOptions().name ?? 'ez2listen-web-v1';
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        state: {
          stationVolumeOffsets: oversizedOffsets,
          crossfadeMs: 9999,
        },
        version: 0,
      }),
    );

    await useWebPlayerStore.persist.rehydrate();

    const rehydrated = useWebPlayerStore.getState();
    expect(rehydrated.crossfadeMs).toBe(5000);
    expect(Object.keys(rehydrated.stationVolumeOffsets).length).toBe(200);
    expect(rehydrated.stationVolumeOffsets['bad-nan']).toBeUndefined();
    expect(rehydrated.stationVolumeOffsets['bad-str']).toBeUndefined();
    expect(rehydrated.stationVolumeOffsets['']).toBeUndefined();
    expect(rehydrated.stationVolumeOffsets['station-204']).toBe(6);
  });
});
