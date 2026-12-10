import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_DIRECT_GAIN,
  CROSSFEED_FEED_GAIN,
  CROSSFEED_LPF_HZ,
  type Station,
} from '@ez2listen/core';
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

interface MockParam {
  value: number;
  setValueAtTime: ReturnType<typeof vi.fn>;
  linearRampToValueAtTime: ReturnType<typeof vi.fn>;
  setTargetAtTime: ReturnType<typeof vi.fn>;
  cancelScheduledValues: ReturnType<typeof vi.fn>;
}

function makeParam(initial = 0): MockParam {
  const param: MockParam = {
    value: initial,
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
  return param;
}

function installFullMockAudioContext() {
  const gainNodes: Array<{ gain: MockParam; connect: ReturnType<typeof vi.fn> }> = [];
  const delayNodes: Array<{ delayTime: MockParam; connect: ReturnType<typeof vi.fn> }> = [];
  const biquadFilters: Array<{
    type: BiquadFilterType;
    frequency: MockParam;
    Q: MockParam;
    gain: MockParam;
    connect: ReturnType<typeof vi.fn>;
  }> = [];
  const waveShapers: Array<{
    curve: Float32Array | null;
    oversample: OverSampleType;
    connect: ReturnType<typeof vi.fn>;
  }> = [];
  const splitters: Array<{ connect: ReturnType<typeof vi.fn> }> = [];
  const mergers: Array<{ connect: ReturnType<typeof vi.fn> }> = [];

  const originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;

  class FullMockAudioContext {
    public currentTime = 0;
    public state: AudioContextState = 'running';
    public sampleRate = 48000;
    public destination = {};

    resume = vi.fn().mockResolvedValue(undefined);
    suspend = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);

    createGain() {
      const node = {
        gain: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      gainNodes.push(node);
      return node;
    }

    createBiquadFilter() {
      const node = {
        type: 'peaking' as BiquadFilterType,
        frequency: makeParam(1000),
        Q: makeParam(1),
        gain: makeParam(0),
        connect: vi.fn(),
      };
      biquadFilters.push(node);
      return node;
    }

    createChannelSplitter() {
      const node = { connect: vi.fn() };
      splitters.push(node);
      return node;
    }

    createChannelMerger() {
      const node = { connect: vi.fn() };
      mergers.push(node);
      return node;
    }

    createDelay() {
      const node = {
        delayTime: makeParam(0),
        connect: vi.fn(),
      };
      delayNodes.push(node);
      return node;
    }

    createWaveShaper() {
      const node = {
        curve: null as Float32Array | null,
        oversample: 'none' as OverSampleType,
        connect: vi.fn(),
      };
      waveShapers.push(node);
      return node;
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
      const channelData = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        sampleRate,
        length,
        duration: length / sampleRate,
        numberOfChannels: channels,
        getChannelData: (idx: number) => channelData[idx] ?? new Float32Array(length),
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
  }

  (window as unknown as { AudioContext: unknown }).AudioContext = FullMockAudioContext;

  return {
    gainNodes,
    delayNodes,
    biquadFilters,
    waveShapers,
    splitters,
    mergers,
    restore: () => {
      (window as unknown as { AudioContext?: unknown }).AudioContext = originalAudioContext;
    },
  };
}

function installMinimalMockAudioContext() {
  const originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;

  class MinimalMockAudioContext {
    public currentTime = 0;
    public state: AudioContextState = 'running';
    public sampleRate = 48000;
    public destination = {};

    resume = vi.fn().mockResolvedValue(undefined);
    createGain = () => ({ gain: makeParam(1), connect: vi.fn(), disconnect: vi.fn() });
    createBiquadFilter = () => ({
      type: 'peaking',
      frequency: makeParam(1000),
      Q: makeParam(1),
      gain: makeParam(0),
      connect: vi.fn(),
    });
    createAnalyser = () => ({
      fftSize: 1024,
      smoothingTimeConstant: 0.55,
      minDecibels: -85,
      maxDecibels: -12,
      frequencyBinCount: 512,
      getByteFrequencyData: vi.fn(),
      connect: vi.fn(),
    });
    createBuffer = (channels: number, length: number, sampleRate: number) => {
      const channelData = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        sampleRate,
        length,
        duration: length / sampleRate,
        numberOfChannels: channels,
        getChannelData: (idx: number) => channelData[idx] ?? new Float32Array(length),
      };
    };
    createBufferSource = () => ({
      buffer: null,
      loop: false,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      disconnect: vi.fn(),
    });
  }

  (window as unknown as { AudioContext: unknown }).AudioContext = MinimalMockAudioContext;

  return {
    restore: () => {
      (window as unknown as { AudioContext?: unknown }).AudioContext = originalAudioContext;
    },
  };
}

describe('Audiophile Headphone Crossfeed & Tube Warmth DSP', () => {
  let restoreCtx: (() => void) | null = null;

  beforeEach(() => {
    window.localStorage.clear();
    useWebPlayerStore.setState({
      headphoneCrossfeed: false,
      tubeWarmth: false,
    });
  });

  afterEach(() => {
    restoreCtx?.();
    restoreCtx = null;
    vi.restoreAllMocks();
  });

  it('wires crossfeed and tube warmth stages with bit-transparent bypass when disabled', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const engine = new WebAudioEngine();
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(false);
    expect(engine.isTubeWarmthEnabled()).toBe(false);

    await engine.playStation(makeProceduralStation('soundscape:brown-noise'));

    expect(mock.splitters).toHaveLength(1);
    expect(mock.mergers).toHaveLength(1);
    expect(mock.delayNodes).toHaveLength(2);
    expect(mock.waveShapers).toHaveLength(1);

    const lowpassFilters = mock.biquadFilters.filter(
      (f) => f.type === 'lowpass' && f.frequency.value === CROSSFEED_LPF_HZ,
    );
    expect(lowpassFilters).toHaveLength(2);

    // Disabled by default -> bit-transparent bypass
    expect(mock.waveShapers[0]?.curve).toBeNull();
    expect(mock.waveShapers[0]?.oversample).toBe('none');
    expect(mock.delayNodes[0]?.delayTime.value).toBe(0);
    expect(mock.delayNodes[1]?.delayTime.value).toBe(0);

    // Enable Headphone Crossfeed
    engine.setHeadphoneCrossfeed(true);
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(true);
    expect(mock.delayNodes[0]?.delayTime.value).toBe(CROSSFEED_DELAY_SEC);
    expect(mock.delayNodes[1]?.delayTime.value).toBe(CROSSFEED_DELAY_SEC);
    // Crossfeed direct & feed gains should be applied
    const directGainValues = mock.gainNodes.filter(
      (g) => Math.abs(g.gain.value - CROSSFEED_DIRECT_GAIN) < 1e-6,
    );
    const feedGainValues = mock.gainNodes.filter(
      (g) => Math.abs(g.gain.value - CROSSFEED_FEED_GAIN) < 1e-6,
    );
    expect(directGainValues.length).toBeGreaterThanOrEqual(2);
    expect(feedGainValues.length).toBeGreaterThanOrEqual(2);

    // Enable Tube Warmth
    engine.setTubeWarmth(true);
    expect(engine.isTubeWarmthEnabled()).toBe(true);
    expect(mock.waveShapers[0]?.curve).toBeInstanceOf(Float32Array);
    expect(mock.waveShapers[0]?.curve?.length).toBe(1024);
    expect(mock.waveShapers[0]?.oversample).toBe('2x');

    // Disable both -> returns to bit-transparent bypass
    engine.setHeadphoneCrossfeed(false);
    engine.setTubeWarmth(false);
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(false);
    expect(engine.isTubeWarmthEnabled()).toBe(false);
    expect(mock.delayNodes[0]?.delayTime.value).toBe(0);
    expect(mock.waveShapers[0]?.curve).toBeNull();
    expect(mock.waveShapers[0]?.oversample).toBe('none');
  });

  it('gracefully handles AudioContext mocks missing splitter, delay, and waveShaper', async () => {
    const mock = installMinimalMockAudioContext();
    restoreCtx = mock.restore;

    const engine = new WebAudioEngine();
    await expect(
      engine.playStation(makeProceduralStation('soundscape:brown-noise')),
    ).resolves.not.toThrow();

    engine.setHeadphoneCrossfeed(true);
    engine.setTubeWarmth(true);
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(true);
    expect(engine.isTubeWarmthEnabled()).toBe(true);
  });

  it('persists headphoneCrossfeed and tubeWarmth in useWebPlayerStore and syncs to WebAudioEngine', () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const engine = getWebAudioEngine();
    const store = useWebPlayerStore.getState();
    expect(store.headphoneCrossfeed).toBe(false);
    expect(store.tubeWarmth).toBe(false);

    store.setHeadphoneCrossfeed(true);
    store.setTubeWarmth(true);

    expect(useWebPlayerStore.getState().headphoneCrossfeed).toBe(true);
    expect(useWebPlayerStore.getState().tubeWarmth).toBe(true);
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(true);
    expect(engine.isTubeWarmthEnabled()).toBe(true);

    // Check localStorage persistence
    const keys = Object.keys(window.localStorage);
    expect(keys.length).toBeGreaterThan(0);
    const persistedRaw = window.localStorage.getItem(keys[0]!);
    expect(persistedRaw).toBeTruthy();
    const parsed = JSON.parse(persistedRaw!) as {
      state?: { headphoneCrossfeed?: boolean; tubeWarmth?: boolean };
    };
    expect(parsed.state?.headphoneCrossfeed).toBe(true);
    expect(parsed.state?.tubeWarmth).toBe(true);
  });
});
