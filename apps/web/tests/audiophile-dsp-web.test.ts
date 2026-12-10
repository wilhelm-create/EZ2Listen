import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_LPF_HZ,
  STUDIO_CROSSFEED_DELAY_SEC,
  STUDIO_CROSSFEED_DIRECT_GAIN,
  STUDIO_CROSSFEED_FEED_GAIN,
  STUDIO_CROSSFEED_LPF_HZ,
  computeWarmthDspParams,
  type Station,
} from '@ez2listen/core';
import { LOCALES } from '../src/lib/i18n/locales';
import { WebAudioEngine, getWebAudioEngine } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';
import {
  AudiophileDspControls,
  getAudiophileDspCopy,
  hasAudiophileDspLocaleCopy,
} from '../src/components/AudiophileDspControls';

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

function makeExternalHttpStation(id: string, url: string): Station {
  return {
    id,
    providerId: 'radiobrowser',
    remoteId: id,
    name: `External ${id}`,
    brandName: 'External Broadcaster',
    adFreeTier: 'verified_zero_ad',
    lobbySafe: false,
    tags: ['jazz'],
    accentPrimary: '#10B981',
    accentSecondary: '#34D399',
    streams: [
      {
        url,
        protocol: 'http',
        codec: 'MP3',
        bitrateKbps: 192,
        label: 'MP3 192k',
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
  const gainNodes: Array<{
    gain: MockParam;
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const delayNodes: Array<{
    delayTime: MockParam;
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const biquadFilters: Array<{
    type: BiquadFilterType;
    frequency: MockParam;
    Q: MockParam;
    gain: MockParam;
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const waveShapers: Array<{
    curve: Float32Array | null;
    oversample: OverSampleType;
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const splitters: Array<{
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const mergers: Array<{
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];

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
        disconnect: vi.fn(),
      };
      biquadFilters.push(node);
      return node;
    }

    createChannelSplitter() {
      const node = { connect: vi.fn(), disconnect: vi.fn() };
      splitters.push(node);
      return node;
    }

    createChannelMerger() {
      const node = { connect: vi.fn(), disconnect: vi.fn() };
      mergers.push(node);
      return node;
    }

    createDelay() {
      const node = {
        delayTime: makeParam(0),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      delayNodes.push(node);
      return node;
    }

    createWaveShaper() {
      const node = {
        curve: null as Float32Array | null,
        oversample: 'none' as OverSampleType,
        connect: vi.fn(),
        disconnect: vi.fn(),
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

    createMediaElementSource() {
      return {
        connect: vi.fn(),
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

describe('Audiophile Crossfeed & Warmth DSP Web Integration', () => {
  let restoreCtx: (() => void) | null = null;
  let restoreAudio: (() => void) | null = null;

  beforeEach(() => {
    window.localStorage.clear();
    useWebPlayerStore.setState({
      headphoneCrossfeed: false,
      crossfeedPreset: 'off',
      tubeWarmth: false,
      warmthMode: 'off',
    });
  });

  afterEach(() => {
    cleanup();
    restoreCtx?.();
    restoreCtx = null;
    restoreAudio?.();
    restoreAudio = null;
    vi.restoreAllMocks();
  });

  it('updates crossfeed LPF, delay, gains, and warmth shelving filters across all presets and modes', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const engine = new WebAudioEngine();
    await engine.playStation(makeProceduralStation('soundscape:brown-noise'));

    const lowpassFilters = mock.biquadFilters.filter(
      (f) => f.type === 'lowpass' && f.frequency.value === CROSSFEED_LPF_HZ,
    );
    expect(lowpassFilters).toHaveLength(2);
    expect(lowpassFilters[0]?.frequency.value).toBe(CROSSFEED_LPF_HZ);

    // Warmth shelving filters are the last two BiquadFilterNodes created after the 10-band EQ + 2 crossfeed LPFs
    const warmthLowShelf = mock.biquadFilters.find(
      (f) => f.type === 'lowshelf' && f.frequency.value === 110,
    );
    const warmthHighShelf = mock.biquadFilters.find(
      (f) => f.type === 'highshelf' && f.frequency.value === 9500,
    );
    expect(warmthLowShelf).toBeDefined();
    expect(warmthHighShelf).toBeDefined();
    expect(warmthLowShelf?.gain.value).toBe(0);
    expect(warmthHighShelf?.gain.value).toBe(0);

    // Switch Crossfeed to Studio
    engine.setCrossfeedPreset('studio');
    expect(engine.getCrossfeedPreset()).toBe('studio');
    expect(engine.isHeadphoneCrossfeedEnabled()).toBe(true);
    expect(engine.getState().crossfeedPreset).toBe('studio');
    expect(mock.delayNodes[0]?.delayTime.value).toBeCloseTo(STUDIO_CROSSFEED_DELAY_SEC, 8);
    expect(mock.delayNodes[1]?.delayTime.value).toBeCloseTo(STUDIO_CROSSFEED_DELAY_SEC, 8);
    expect(lowpassFilters[0]?.frequency.value).toBe(STUDIO_CROSSFEED_LPF_HZ);
    expect(lowpassFilters[1]?.frequency.value).toBe(STUDIO_CROSSFEED_LPF_HZ);
    expect(
      mock.gainNodes.filter((g) => Math.abs(g.gain.value - STUDIO_CROSSFEED_DIRECT_GAIN) < 1e-6)
        .length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      mock.gainNodes.filter((g) => Math.abs(g.gain.value - STUDIO_CROSSFEED_FEED_GAIN) < 1e-6)
        .length,
    ).toBeGreaterThanOrEqual(2);

    // Switch Crossfeed to Natural
    engine.setCrossfeedPreset('natural');
    expect(engine.getCrossfeedPreset()).toBe('natural');
    expect(mock.delayNodes[0]?.delayTime.value).toBeCloseTo(CROSSFEED_DELAY_SEC, 8);
    expect(lowpassFilters[0]?.frequency.value).toBe(CROSSFEED_LPF_HZ);

    // Switch Warmth to Tape Air
    const tapeParams = computeWarmthDspParams('tape-air');
    engine.setWarmthMode('tape-air');
    expect(engine.getWarmthMode()).toBe('tape-air');
    expect(engine.isTubeWarmthEnabled()).toBe(true);
    expect(engine.getState().warmthMode).toBe('tape-air');
    expect(mock.waveShapers[0]?.curve).toBeInstanceOf(Float32Array);
    expect(mock.waveShapers[0]?.oversample).toBe('2x');
    expect(warmthLowShelf?.frequency.value).toBe(tapeParams.lowShelf.frequencyHz);
    expect(warmthLowShelf?.gain.value).toBeCloseTo(tapeParams.lowShelf.gainDb, 6);
    expect(warmthHighShelf?.frequency.value).toBe(tapeParams.highShelf.frequencyHz);
    expect(warmthHighShelf?.gain.value).toBeCloseTo(tapeParams.highShelf.gainDb, 6);

    // Switch Warmth to Tube Warmth
    const tubeParams = computeWarmthDspParams('tube-warmth');
    engine.setWarmthMode('tube-warmth');
    expect(warmthLowShelf?.frequency.value).toBe(tubeParams.lowShelf.frequencyHz);
    expect(warmthLowShelf?.gain.value).toBeCloseTo(tubeParams.lowShelf.gainDb, 6);
    expect(warmthHighShelf?.frequency.value).toBe(tubeParams.highShelf.frequencyHz);
    expect(warmthHighShelf?.gain.value).toBeCloseTo(tubeParams.highShelf.gainDb, 6);

    // Return both to Off -> bit-transparent bypass
    engine.setCrossfeedPreset('off');
    engine.setWarmthMode('off');
    expect(engine.getCrossfeedPreset()).toBe('off');
    expect(engine.getWarmthMode()).toBe('off');
    expect(mock.delayNodes[0]?.delayTime.value).toBe(0);
    expect(mock.waveShapers[0]?.curve).toBeNull();
    expect(mock.waveShapers[0]?.oversample).toBe('none');
    expect(warmthLowShelf?.gain.value).toBe(0);
    expect(warmthHighShelf?.gain.value).toBe(0);
  });

  it('safely bypasses DSP on non-CORS external <audio> streams without breaking playback', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const originalAudio = globalThis.Audio;
    restoreAudio = () => {
      globalThis.Audio = originalAudio;
    };

    class MockHtmlAudio {
      public src = '';
      public crossOrigin: string | null = null;
      public preload = 'none';
      public volume = 1;
      public muted = false;
      public paused = true;
      public readyState = 4;
      public currentTime = 0;
      private listeners = new Map<string, Array<() => void>>();

      addEventListener(event: string, cb: () => void) {
        const list = this.listeners.get(event) ?? [];
        list.push(cb);
        this.listeners.set(event, list);
      }

      removeAttribute(attr: string) {
        if (attr === 'src') this.src = '';
      }

      load() {
        // no-op
      }

      pause() {
        this.paused = true;
      }

      play() {
        if (this.crossOrigin === 'anonymous') {
          return Promise.reject(new Error('CORS blocked'));
        }
        this.paused = false;
        for (const cb of this.listeners.get('playing') ?? []) {
          cb();
        }
        return Promise.resolve();
      }
    }

    globalThis.Audio = MockHtmlAudio as unknown as typeof Audio;

    const engine = new WebAudioEngine();
    const station = makeExternalHttpStation('ext-nocors', 'https://nocors.example.com/live.mp3');

    await engine.playStation(station);
    expect(engine.getState().isPlaying).toBe(true);
    expect(engine.getState().dspActive).toBe(false);

    // Toggling presets while on non-CORS stream must never throw or interrupt playback
    expect(() => {
      engine.setCrossfeedPreset('studio');
      engine.setWarmthMode('tape-air');
    }).not.toThrow();

    expect(engine.getCrossfeedPreset()).toBe('studio');
    expect(engine.getWarmthMode()).toBe('tape-air');
    expect(engine.getState().isPlaying).toBe(true);
    expect(engine.getState().dspActive).toBe(false);
  });

  it('engages Web Audio DSP on CORS-enabled external <audio> streams and supports legacy engine setters', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const originalAudio = globalThis.Audio;
    restoreAudio = () => {
      globalThis.Audio = originalAudio;
    };

    class MockCorsHtmlAudio {
      public src = '';
      public crossOrigin: string | null = null;
      public preload = 'none';
      public volume = 1;
      public muted = false;
      public paused = true;
      public readyState = 4;
      public currentTime = 0;
      private listeners = new Map<string, Array<() => void>>();

      addEventListener(event: string, cb: () => void) {
        const list = this.listeners.get(event) ?? [];
        list.push(cb);
        this.listeners.set(event, list);
      }

      removeAttribute(attr: string) {
        if (attr === 'src') this.src = '';
      }

      load() {
        // no-op
      }

      pause() {
        this.paused = true;
      }

      play() {
        this.paused = false;
        for (const cb of this.listeners.get('playing') ?? []) {
          cb();
        }
        return Promise.resolve();
      }
    }

    globalThis.Audio = MockCorsHtmlAudio as unknown as typeof Audio;

    const engine = new WebAudioEngine();
    const station = makeExternalHttpStation('ext-cors', 'https://cors-ok.example.com/live.mp3');

    await engine.playStation(station);
    expect(engine.getState().isPlaying).toBe(true);
    expect(engine.getState().dspActive).toBe(true);

    engine.setHeadphoneCrossfeed(true);
    engine.setTubeWarmth(true);
    expect(engine.getCrossfeedPreset()).toBe('natural');
    expect(engine.getWarmthMode()).toBe('tube-warmth');
    expect(mock.delayNodes[0]?.delayTime.value).toBeCloseTo(CROSSFEED_DELAY_SEC, 8);
    expect(mock.waveShapers[0]?.oversample).toBe('2x');
  });

  it('synchronizes presets with legacy booleans in web-store and migrates legacy persisted storage', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const engine = getWebAudioEngine();
    useWebPlayerStore.getState().setCrossfeedPreset('studio');
    useWebPlayerStore.getState().setWarmthMode('tape-air');

    expect(useWebPlayerStore.getState().crossfeedPreset).toBe('studio');
    expect(useWebPlayerStore.getState().headphoneCrossfeed).toBe(true);
    expect(useWebPlayerStore.getState().warmthMode).toBe('tape-air');
    expect(useWebPlayerStore.getState().tubeWarmth).toBe(true);
    expect(engine.getCrossfeedPreset()).toBe('studio');
    expect(engine.getWarmthMode()).toBe('tape-air');

    // Legacy boolean setters stay bidirectionally synchronized
    useWebPlayerStore.getState().setHeadphoneCrossfeed(false);
    useWebPlayerStore.getState().setTubeWarmth(false);
    expect(useWebPlayerStore.getState().crossfeedPreset).toBe('off');
    expect(useWebPlayerStore.getState().warmthMode).toBe('off');

    // Simulate legacy persisted payload containing only booleans (no crossfeedPreset / warmthMode)
    window.localStorage.setItem(
      'ez2listen-web-v1',
      JSON.stringify({
        state: {
          headphoneCrossfeed: true,
          tubeWarmth: true,
        },
        version: 0,
      }),
    );

    await useWebPlayerStore.persist.rehydrate();
    expect(useWebPlayerStore.getState().crossfeedPreset).toBe('natural');
    expect(useWebPlayerStore.getState().headphoneCrossfeed).toBe(true);
    expect(useWebPlayerStore.getState().warmthMode).toBe('tube-warmth');
    expect(useWebPlayerStore.getState().tubeWarmth).toBe(true);
    expect(engine.getCrossfeedPreset()).toBe('natural');
    expect(engine.getWarmthMode()).toBe('tube-warmth');
  });

  it('disconnects and releases all crossfeed and warmth DSP nodes cleanly on destroy()', async () => {
    const mock = installFullMockAudioContext();
    restoreCtx = mock.restore;

    const engine = new WebAudioEngine();
    await engine.playStation(makeProceduralStation('soundscape:brown-noise'));
    engine.setCrossfeedPreset('studio');
    engine.setWarmthMode('tape-air');

    engine.destroy();

    expect(mock.splitters[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(mock.mergers[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(mock.delayNodes[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(mock.delayNodes[1]?.disconnect).toHaveBeenCalledTimes(1);
    expect(mock.waveShapers[0]?.disconnect).toHaveBeenCalledTimes(1);

    // Subsequent calls after destroy must not throw or mutate disposed nodes
    expect(() => {
      engine.setCrossfeedPreset('off');
      engine.setWarmthMode('off');
    }).not.toThrow();
  });

  it('provides localized copy across all active LOCALES with safe English fallback and zero Romanian cedillas', () => {
    const english = getAudiophileDspCopy('en');
    const romanianCedillaRegex = /[\u015f\u0163\u015e\u0162]/;

    for (const locale of LOCALES) {
      const copy = getAudiophileDspCopy(locale);
      expect(copy.sectionLabel.length).toBeGreaterThan(0);
      expect(copy.crossfeedTitle.length).toBeGreaterThan(0);
      expect(copy.warmthTitle.length).toBeGreaterThan(0);
      expect(copy.corsNotice.length).toBeGreaterThan(0);
      if (locale !== 'en' && hasAudiophileDspLocaleCopy(locale)) {
        expect(copy.crossfeedDesc).not.toBe(english.crossfeedDesc);
      }
      if (locale === 'ro') {
        expect(JSON.stringify(copy)).not.toMatch(romanianCedillaRegex);
      }
    }

    expect(getAudiophileDspCopy('en').crossfeedPresets.studio).toBe('Studio');
    expect(getAudiophileDspCopy('ro').warmthModes['tape-air']).toBe('Bandă & Aer');
    expect(getAudiophileDspCopy('ja').crossfeedPresets.natural).toBe('ナチュラル');
    expect(getAudiophileDspCopy('zh').crossfeedPresets.natural).toBeTruthy();
    expect(getAudiophileDspCopy('unknown-xx').crossfeedTitle).toBe(english.crossfeedTitle);
  });

  it('renders AudiophileDspControls with 44px touch targets, reduced-motion safety, CORS notice, and zero green classes', () => {
    const onSelectCrossfeedPreset = vi.fn();
    const onSelectWarmthMode = vi.fn();
    const greenClassRegex = /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

    const { container, rerender } = render(
      React.createElement(AudiophileDspControls, {
        locale: 'en',
        dspActive: true,
        crossfeedPreset: 'natural',
        warmthMode: 'tube-warmth',
        onSelectCrossfeedPreset,
        onSelectWarmthMode,
      }),
    );

    expect(container.innerHTML).not.toMatch(greenClassRegex);
    expect(screen.getByTestId('audiophile-dsp-status').textContent).toContain('DSP Active');
    expect(screen.getByTestId('crossfeed-readout').textContent).toContain('250 µs');
    expect(screen.getByTestId('warmth-readout').textContent).toContain('2x OS');

    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons).toHaveLength(6);
    for (const btn of buttons) {
      expect(btn.className).toContain('min-h-[44px]');
      expect(btn.className).toContain('min-w-[44px]');
      expect(btn.className).toContain('motion-reduce:transition-none');
    }

    fireEvent.click(screen.getByRole('button', { name: 'Studio' }));
    expect(onSelectCrossfeedPreset).toHaveBeenCalledWith('studio');

    fireEvent.click(screen.getByRole('button', { name: 'Tape Air' }));
    expect(onSelectWarmthMode).toHaveBeenCalledWith('tape-air');

    // Non-CORS active preset displays safe bypass notice
    rerender(
      React.createElement(AudiophileDspControls, {
        locale: 'en',
        dspActive: false,
        crossfeedPreset: 'studio',
        warmthMode: 'off',
        onSelectCrossfeedPreset,
        onSelectWarmthMode,
      }),
    );
    expect(screen.getByTestId('audiophile-dsp-status').textContent).toContain('CORS Safe Bypass');
    expect(container.textContent).toContain('CORS audio headers');
  });
});
