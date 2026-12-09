import { describe, expect, it, vi } from 'vitest';
import {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  SoundscapeGenerator,
  generateQrMatrix,
  getSoundscapeStations,
  parseSoundscapeMix,
  renderShareCardToCanvas,
  serializeSoundscapeMix,
} from '../src/index';

function createMockAudioContext(): {
  ctx: AudioContext;
  destination: AudioNode;
  gainNodes: Array<{ gain: { value: number } }>;
  startedCount: () => number;
  stoppedCount: () => number;
  disconnectedCount: () => number;
} {
  let started = 0;
  let stopped = 0;
  let disconnected = 0;
  const gainNodes: Array<{ gain: { value: number } }> = [];

  const makeAudioParam = () => ({ value: 0 });
  const makeBaseNode = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(() => {
      disconnected += 1;
    }),
  });

  const ctx = {
    sampleRate: 44100,
    createBuffer: vi.fn((channels: number, length: number) => {
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        getChannelData: (index: number) => channelArrays[index] ?? new Float32Array(length),
      };
    }),
    createBufferSource: vi.fn(() => ({
      ...makeBaseNode(),
      buffer: null,
      loop: false,
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
    createBiquadFilter: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'lowpass',
      frequency: makeAudioParam(),
      Q: makeAudioParam(),
    })),
    createGain: vi.fn(() => {
      const node = {
        ...makeBaseNode(),
        gain: makeAudioParam(),
      };
      gainNodes.push(node);
      return node;
    }),
    createOscillator: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'sine',
      frequency: makeAudioParam(),
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
    createChannelMerger: vi.fn(() => makeBaseNode()),
  } as unknown as AudioContext;

  const destination = makeBaseNode() as unknown as AudioNode;

  return {
    ctx,
    destination,
    gainNodes,
    startedCount: () => started,
    stoppedCount: () => stopped,
    disconnectedCount: () => disconnected,
  };
}

function assertFinderPattern(matrix: boolean[][], topRow: number, leftCol: number): void {
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
      const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      expect(matrix[topRow + r]?.[leftCol + c]).toBe(isOuter || isInner);
    }
  }
}

describe('multi-layer procedural soundscape mixes', () => {
  it('parses and serializes ?mix= strings with clamping, dedupe, new IDs, and max 4 layers', () => {
    expect(MAX_SOUNDSCAPE_MIX_LAYERS).toBe(4);

    const parsed = parseSoundscapeMix(
      'gen-eno-ambient:85, brown-noise:75, rain-on-tent:45, vinyl-crackle:30, ocean-waves:90',
    );
    expect(parsed).toEqual([
      { id: 'gen-eno-ambient', gain: 85 },
      { id: 'brown-noise', gain: 75 },
      { id: 'rain-on-tent', gain: 45 },
      { id: 'vinyl-crackle', gain: 30 },
    ]);

    expect(serializeSoundscapeMix(parsed)).toBe(
      'gen-eno-ambient:85,brown-noise:75,rain-on-tent:45,vinyl-crackle:30',
    );

    expect(
      parseSoundscapeMix(
        'soundscape:green-noise:150,green-noise:10,bad-id:50,gen-lofi-rhodes,binaural-4hz-sleep:40',
      ),
    ).toEqual([
      { id: 'green-noise', gain: 100 },
      { id: 'gen-lofi-rhodes', gain: 75 },
      { id: 'binaural-4hz-sleep', gain: 40 },
    ]);

    expect(parseSoundscapeMix('  ')).toEqual([]);
    expect(parseSoundscapeMix(null)).toEqual([]);
  });

  it('starts up to 4 concurrent layers with live gain adjustment and clean stop()', () => {
    const generator = new SoundscapeGenerator();
    const { ctx, destination, gainNodes, startedCount, stoppedCount, disconnectedCount } =
      createMockAudioContext();

    generator.startMix(
      [
        { id: 'brown-noise', gain: 80 },
        { id: 'rain-on-tent', gain: 50 },
        { id: 'vinyl-crackle', gain: 30 },
        { id: 'gen-eno-ambient', gain: 60 },
        { id: 'ocean-waves', gain: 70 },
      ],
      ctx,
      destination,
    );

    expect(generator.isRunning()).toBe(true);
    expect(generator.getActiveId()).toBe('brown-noise');
    expect(generator.getActiveLayers()).toEqual([
      { id: 'brown-noise', gain: 80 },
      { id: 'rain-on-tent', gain: 50 },
      { id: 'vinyl-crackle', gain: 30 },
      { id: 'gen-eno-ambient', gain: 60 },
    ]);

    // Master gain + layer gains + internal nodes (headroom = 1 / sqrt(4) = 0.5)
    expect(gainNodes[0]?.gain.value).toBeCloseTo(0.7, 4);
    const layer1GainNode = gainNodes[1];
    expect(layer1GainNode?.gain.value).toBeCloseTo(0.8 / Math.sqrt(4), 4);

    generator.setLayerGain('brown-noise', 40);
    expect(layer1GainNode?.gain.value).toBeCloseTo(0.4 / Math.sqrt(4), 4);
    expect(generator.getActiveLayers()[0]?.gain).toBe(40);

    generator.stop();
    expect(generator.isRunning()).toBe(false);
    expect(generator.getActiveId()).toBeNull();
    expect(generator.getActiveLayers()).toEqual([]);
    expect(startedCount()).toBeGreaterThanOrEqual(7);
    expect(stoppedCount()).toBe(startedCount());
    expect(disconnectedCount()).toBeGreaterThan(0);
  });
});

describe('zero-dependency client QR matrix & share card renderer', () => {
  it('generates valid QR matrices for short, ~120-char URLs, UTF-8 text, and ECC L/M without network', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const shortMatrix = generateQrMatrix('https://ez2listen.com', { ecc: 'M' });
    expect(shortMatrix.length).toBe(25); // Version 2 (21 bytes fits V2-M = 26 bytes)
    for (const row of shortMatrix) {
      expect(row.length).toBe(shortMatrix.length);
    }
    assertFinderPattern(shortMatrix, 0, 0);
    assertFinderPattern(shortMatrix, 0, shortMatrix.length - 7);
    assertFinderPattern(shortMatrix, shortMatrix.length - 7, 0);
    expect(shortMatrix[shortMatrix.length - 8]?.[8]).toBe(true); // fixed dark module

    // Timing pattern checks
    for (let i = 8; i < shortMatrix.length - 8; i += 1) {
      expect(shortMatrix[6]?.[i]).toBe(i % 2 === 0);
      expect(shortMatrix[i]?.[6]).toBe(i % 2 === 0);
    }

    const longUrl =
      'https://ez2listen.com/?stay=Popcorn+Hostel+Bra%C8%99ov&preset=sleep&mix=brown-noise:75,soft-rain:45,warm-fireplace:30';
    expect(longUrl.length).toBeGreaterThanOrEqual(115);

    const longMatrixM = generateQrMatrix(longUrl, { ecc: 'M' });
    const longMatrixL = generateQrMatrix(longUrl, { ecc: 'L' });
    expect(longMatrixM.length).toBeGreaterThanOrEqual(37);
    expect(longMatrixL.length).toBeLessThanOrEqual(longMatrixM.length);
    assertFinderPattern(longMatrixM, 0, 0);
    assertFinderPattern(longMatrixM, 0, longMatrixM.length - 7);
    assertFinderPattern(longMatrixM, longMatrixM.length - 7, 0);

    // Deterministic output
    expect(generateQrMatrix(longUrl, { ecc: 'M' })).toEqual(longMatrixM);

    // UTF-8 payload
    const utf8Matrix = generateQrMatrix('https://ez2listen.com/?stay=Cabana+Munții+Apuseni');
    expect(utf8Matrix.length).toBeGreaterThanOrEqual(29);

    // Capacity overflow throws RangeError
    expect(() => generateQrMatrix('x'.repeat(300), { ecc: 'L' })).toThrow(RangeError);
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('renders upgraded 1080x1080 share card with optional QR matrices, badge, and shareUrl', () => {
    const station = getSoundscapeStations()[0]!;
    const qrMatrix = generateQrMatrix('https://ez2listen.com/?soundscape=brown-noise');
    const hostGiftQrMatrix = generateQrMatrix('https://ez2stay.com/go/GUEST42');

    const mockCtx = {
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      clip: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((t: string) => ({ width: t.length * 14 })),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'center',
      textBaseline: 'alphabetic',
    };

    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
      toDataURL: vi.fn(() => 'data:image/png;base64,QR_CARD'),
    } as unknown as HTMLCanvasElement;

    const result = renderShareCardToCanvas(mockCanvas, {
      track: null,
      station,
      shareUrl: 'https://ez2listen.com/?soundscape=brown-noise',
      qrMatrix,
      badgeText: '100% Procedural · Zero Ads',
      hostGiftQrMatrix,
      hostGiftLabel: 'Host €50 Gift',
    });

    expect(result).toBe('data:image/png;base64,QR_CARD');
    expect(mockCtx.fillText).toHaveBeenCalledWith('100% Procedural · Zero Ads', 540, 113);
    expect(mockCtx.fillText).toHaveBeenCalledWith(
      'ez2listen.com/?soundscape=brown-noise',
      540,
      892,
    );
    expect(mockCtx.fillText).toHaveBeenCalledWith('SCAN TO LISTEN', 920, 986);
    expect(mockCtx.fillText).toHaveBeenCalledWith('Host €50 Gift', 160, 986);
    // White QR backgrounds + dark module rects
    expect(mockCtx.fillRect.mock.calls.length).toBeGreaterThan(200);
  });
});
