import { SOUNDSCAPE_CONFIGS } from './constants';
import type { SoundscapeId, SoundscapeMixLayer, Station } from './types';

export const MAX_SOUNDSCAPE_MIX_LAYERS = 3;

export const VALID_SOUNDSCAPE_IDS: ReadonlySet<SoundscapeId> = new Set<SoundscapeId>(
  SOUNDSCAPE_CONFIGS.map((config) => config.id),
);

export function isSoundscapeId(value: string): value is SoundscapeId {
  return VALID_SOUNDSCAPE_IDS.has(value as SoundscapeId);
}

function clampMixGain(gain: number): number {
  if (!Number.isFinite(gain)) return 75;
  return Math.round(Math.min(100, Math.max(0, gain)));
}

function normalizeMixLayers(layers: readonly SoundscapeMixLayer[]): SoundscapeMixLayer[] {
  const seen = new Set<SoundscapeId>();
  const normalized: SoundscapeMixLayer[] = [];

  for (const layer of layers) {
    if (!layer || typeof layer.id !== 'string') continue;
    const candidateId = layer.id.trim().toLowerCase();
    if (!isSoundscapeId(candidateId) || seen.has(candidateId)) continue;
    seen.add(candidateId);
    normalized.push({
      id: candidateId,
      gain: clampMixGain(layer.gain),
    });
    if (normalized.length >= MAX_SOUNDSCAPE_MIX_LAYERS) {
      break;
    }
  }

  return normalized;
}

/**
 * Parses a soundscape mix query string such as
 * `brown-noise:75,soft-rain:45,warm-fireplace:30` into at most 3 unique layers.
 */
export function parseSoundscapeMix(raw: string | null | undefined): SoundscapeMixLayer[] {
  if (!raw || typeof raw !== 'string') return [];
  const entries = raw.split(',');
  const parsed: SoundscapeMixLayer[] = [];

  for (const entry of entries) {
    const trimmed = entry
      .trim()
      .replace(/^(?:procedural:\/\/soundscape\/|soundscape:)/i, '');
    if (!trimmed) continue;

    const colonIndex = trimmed.indexOf(':');
    const rawId = (colonIndex === -1 ? trimmed : trimmed.slice(0, colonIndex))
      .trim()
      .toLowerCase();
    if (!isSoundscapeId(rawId)) continue;

    let gain = 75;
    if (colonIndex !== -1) {
      const rawGain = trimmed.slice(colonIndex + 1).trim();
      if (rawGain.length > 0) {
        const numeric = Number(rawGain);
        if (!Number.isFinite(numeric)) continue;
        gain = clampMixGain(numeric);
      }
    }

    parsed.push({ id: rawId, gain });
  }

  return normalizeMixLayers(parsed);
}

/**
 * Serializes up to 3 soundscape mix layers into a canonical `?mix=` query value.
 */
export function serializeSoundscapeMix(layers: readonly SoundscapeMixLayer[]): string {
  return normalizeMixLayers(layers)
    .map((layer) => `${layer.id}:${layer.gain}`)
    .join(',');
}

export function getSoundscapeStations(): Station[] {
  return SOUNDSCAPE_CONFIGS.map((config) => ({
    id: `soundscape:${config.id}`,
    providerId: 'soundscape',
    remoteId: config.id,
    slug: config.id,
    name: config.name,
    brandName: 'EZ2Listen Soundscapes',
    description: config.description,
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: [...config.tags],
    accentPrimary: config.accentPrimary,
    accentSecondary: config.accentSecondary,
    streams: [
      {
        url: `procedural://soundscape/${config.id}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Procedural Web Audio (0 MB)',
      },
    ],
  }));
}

interface StoppableAudioNode {
  stop: () => void;
}

function createNoiseBuffer(
  ctx: AudioContext,
  durationSeconds: number,
  mode: 'white' | 'pink' | 'brown' | 'crackle',
): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    if (mode === 'white') {
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (mode === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-1, Math.min(1, lastOut * 3.5));
      }
    } else if (mode === 'pink') {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
        data[i] = Math.max(-1, Math.min(1, pink));
      }
    } else {
      for (let i = 0; i < length; i += 1) {
        const trigger = Math.random();
        if (trigger > 0.9994) {
          data[i] = (Math.random() * 2 - 1) * 0.85;
        } else if (trigger > 0.9985) {
          data[i] = (Math.random() * 2 - 1) * 0.25;
        } else {
          data[i] = 0;
        }
      }
    }
  }

  return buffer;
}

export class SoundscapeGenerator {
  private activeId: SoundscapeId | null = null;
  private activeLayers: SoundscapeMixLayer[] = [];
  private layerGains: Map<SoundscapeId, GainNode> = new Map();
  private layerHeadroom = 1;
  private running = false;
  private activeNodes: AudioNode[] = [];
  private stoppableSources: StoppableAudioNode[] = [];

  public getActiveId(): SoundscapeId | null {
    return this.activeId;
  }

  public getActiveLayers(): SoundscapeMixLayer[] {
    return this.activeLayers.map((layer) => ({ ...layer }));
  }

  public isRunning(): boolean {
    return this.running;
  }

  public stop(): void {
    for (const source of this.stoppableSources) {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped nodes.
      }
    }
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore already-disconnected nodes.
      }
    }
    this.stoppableSources = [];
    this.activeNodes = [];
    this.layerGains.clear();
    this.activeLayers = [];
    this.layerHeadroom = 1;
    this.activeId = null;
    this.running = false;
  }

  public start(id: SoundscapeId, ctx: AudioContext, destination: AudioNode): void {
    this.startMix([{ id, gain: 100 }], ctx, destination);
  }

  public startMix(
    layers: readonly SoundscapeMixLayer[],
    ctx: AudioContext,
    destination: AudioNode,
  ): void {
    this.stop();

    const normalized = normalizeMixLayers(layers);
    if (normalized.length === 0) {
      return;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(destination);
    this.activeNodes.push(masterGain);

    // Scale per-layer headroom gently so 2-3 concurrent layers remain warm without clipping.
    this.layerHeadroom = 1 / Math.sqrt(normalized.length);

    for (const layer of normalized) {
      const layerGain = ctx.createGain();
      layerGain.gain.value = (layer.gain / 100) * this.layerHeadroom;
      layerGain.connect(masterGain);
      this.activeNodes.push(layerGain);
      this.layerGains.set(layer.id, layerGain);
      this.buildLayer(layer.id, ctx, layerGain);
    }

    this.activeLayers = normalized;
    this.activeId = normalized[0]?.id ?? null;
    this.running = true;
  }

  public setLayerGain(id: SoundscapeId, gain: number): void {
    const clamped = clampMixGain(gain);
    const layerGain = this.layerGains.get(id);
    if (layerGain) {
      layerGain.gain.value = (clamped / 100) * this.layerHeadroom;
    }
    const existing = this.activeLayers.find((layer) => layer.id === id);
    if (existing) {
      existing.gain = clamped;
    }
  }

  private buildLayer(id: SoundscapeId, ctx: AudioContext, output: AudioNode): void {
    switch (id) {
      case 'brown-noise':
        this.buildBrownNoise(ctx, output);
        break;
      case 'soft-rain':
        this.buildSoftRain(ctx, output);
        break;
      case 'ocean-waves':
        this.buildOceanWaves(ctx, output);
        break;
      case 'warm-fireplace':
        this.buildWarmFireplace(ctx, output);
        break;
      case 'binaural-40hz':
        this.buildBinaural40Hz(ctx, output);
        break;
      case 'pink-noise':
        this.buildPinkNoise(ctx, output);
        break;
      case 'cabin-flight':
        this.buildCabinFlight(ctx, output);
        break;
      case 'mountain-creek':
        this.buildMountainCreek(ctx, output);
        break;
    }
  }

  private buildBrownNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 4, 'brown');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;

    const gain = ctx.createGain();
    gain.gain.value = 0.85;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start();

    this.activeNodes.push(source, filter, gain);
    this.stoppableSources.push(source);
  }

  private buildSoftRain(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 320;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 4200;

    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.55;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;

    lfo.connect(lfoGain);
    lfoGain.connect(swellGain.gain);

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(swellGain);
    swellGain.connect(output);

    source.start();
    lfo.start();

    this.activeNodes.push(source, highpass, lowpass, swellGain, lfo, lfoGain);
    this.stoppableSources.push(source, lfo);
  }

  private buildOceanWaves(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 6, 'pink');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.5;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;

    const lfoFreqDepth = ctx.createGain();
    lfoFreqDepth.gain.value = 320;

    const lfoAmpDepth = ctx.createGain();
    lfoAmpDepth.gain.value = 0.25;

    lfo.connect(lfoFreqDepth);
    lfoFreqDepth.connect(filter.frequency);

    lfo.connect(lfoAmpDepth);
    lfoAmpDepth.connect(waveGain.gain);

    source.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(output);

    source.start();
    lfo.start();

    this.activeNodes.push(source, filter, waveGain, lfo, lfoFreqDepth, lfoAmpDepth);
    this.stoppableSources.push(source, lfo);
  }

  private buildWarmFireplace(ctx: AudioContext, output: AudioNode): void {
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = createNoiseBuffer(ctx, 4, 'brown');
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 140;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.75;

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(output);

    const crackleSource = ctx.createBufferSource();
    crackleSource.buffer = createNoiseBuffer(ctx, 6, 'crackle');
    crackleSource.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.value = 2400;
    crackleFilter.Q.value = 0.9;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.4;

    crackleSource.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(output);

    rumbleSource.start();
    crackleSource.start();

    this.activeNodes.push(
      rumbleSource,
      rumbleFilter,
      rumbleGain,
      crackleSource,
      crackleFilter,
      crackleGain,
    );
    this.stoppableSources.push(rumbleSource, crackleSource);
  }

  private buildBinaural40Hz(ctx: AudioContext, output: AudioNode): void {
    const leftOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.value = 200;

    const rightOsc = ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.value = 240;

    const toneGain = ctx.createGain();
    toneGain.gain.value = 0.22;

    if (typeof ctx.createChannelMerger === 'function') {
      const merger = ctx.createChannelMerger(2);
      leftOsc.connect(merger, 0, 0);
      rightOsc.connect(merger, 0, 1);
      merger.connect(toneGain);
      this.activeNodes.push(merger);
    } else {
      leftOsc.connect(toneGain);
      rightOsc.connect(toneGain);
    }

    toneGain.connect(output);

    const airSource = ctx.createBufferSource();
    airSource.buffer = createNoiseBuffer(ctx, 4, 'pink');
    airSource.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 600;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.25;

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(output);

    leftOsc.start();
    rightOsc.start();
    airSource.start();

    this.activeNodes.push(leftOsc, rightOsc, toneGain, airSource, airFilter, airGain);
    this.stoppableSources.push(leftOsc, rightOsc, airSource);
  }

  private buildPinkNoise(ctx: AudioContext, output: AudioNode): void {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const warmLowpass = ctx.createBiquadFilter();
    warmLowpass.type = 'lowpass';
    warmLowpass.frequency.value = 1850;
    warmLowpass.Q.value = 0.7;

    const subShelf = ctx.createBiquadFilter();
    subShelf.type = 'lowpass';
    subShelf.frequency.value = 320;

    const mainGain = ctx.createGain();
    mainGain.gain.value = 0.68;

    const warmthGain = ctx.createGain();
    warmthGain.gain.value = 0.24;

    source.connect(warmLowpass);
    warmLowpass.connect(mainGain);
    mainGain.connect(output);

    source.connect(subShelf);
    subShelf.connect(warmthGain);
    warmthGain.connect(output);

    source.start();

    this.activeNodes.push(source, warmLowpass, subShelf, mainGain, warmthGain);
    this.stoppableSources.push(source);
  }

  private buildCabinFlight(ctx: AudioContext, output: AudioNode): void {
    const humSource = ctx.createBufferSource();
    humSource.buffer = createNoiseBuffer(ctx, 6, 'brown');
    humSource.loop = true;

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 190;
    humFilter.Q.value = 0.8;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.78;

    humSource.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(output);

    const airSource = ctx.createBufferSource();
    airSource.buffer = createNoiseBuffer(ctx, 5, 'pink');
    airSource.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 420;
    airFilter.Q.value = 0.65;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.22;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.05;

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.04;

    lfo.connect(lfoDepth);
    lfoDepth.connect(airGain.gain);

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(output);

    humSource.start();
    airSource.start();
    lfo.start();

    this.activeNodes.push(
      humSource,
      humFilter,
      humGain,
      airSource,
      airFilter,
      airGain,
      lfo,
      lfoDepth,
    );
    this.stoppableSources.push(humSource, airSource, lfo);
  }

  private buildMountainCreek(ctx: AudioContext, output: AudioNode): void {
    const waterSource = ctx.createBufferSource();
    waterSource.buffer = createNoiseBuffer(ctx, 6, 'pink');
    waterSource.loop = true;

    const waterBandpass = ctx.createBiquadFilter();
    waterBandpass.type = 'bandpass';
    waterBandpass.frequency.value = 1100;
    waterBandpass.Q.value = 1.2;

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.48;

    const waterLfo = ctx.createOscillator();
    waterLfo.type = 'sine';
    waterLfo.frequency.value = 0.22;

    const waterFreqDepth = ctx.createGain();
    waterFreqDepth.gain.value = 280;

    const waterAmpDepth = ctx.createGain();
    waterAmpDepth.gain.value = 0.1;

    waterLfo.connect(waterFreqDepth);
    waterFreqDepth.connect(waterBandpass.frequency);
    waterLfo.connect(waterAmpDepth);
    waterAmpDepth.connect(waterGain.gain);

    waterSource.connect(waterBandpass);
    waterBandpass.connect(waterGain);
    waterGain.connect(output);

    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = createNoiseBuffer(ctx, 6, 'pink');
    breezeSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.value = 620;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.28;

    const breezeLfo = ctx.createOscillator();
    breezeLfo.type = 'sine';
    breezeLfo.frequency.value = 0.07;

    const breezeFreqDepth = ctx.createGain();
    breezeFreqDepth.gain.value = 180;

    breezeLfo.connect(breezeFreqDepth);
    breezeFreqDepth.connect(breezeFilter.frequency);

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(output);

    waterSource.start();
    waterLfo.start();
    breezeSource.start();
    breezeLfo.start();

    this.activeNodes.push(
      waterSource,
      waterBandpass,
      waterGain,
      waterLfo,
      waterFreqDepth,
      waterAmpDepth,
      breezeSource,
      breezeFilter,
      breezeGain,
      breezeLfo,
      breezeFreqDepth,
    );
    this.stoppableSources.push(waterSource, waterLfo, breezeSource, breezeLfo);
  }
}
