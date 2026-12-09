export type QrErrorCorrectionLevel = 'L' | 'M';

export interface QrMatrixOptions {
  ecc?: QrErrorCorrectionLevel;
}

interface QrEccSpec {
  ecPerBlock: number;
  groups: ReadonlyArray<readonly [blocks: number, dataCodewords: number]>;
}

interface QrVersionSpec {
  version: number;
  totalCodewords: number;
  alignment: readonly number[];
  L: QrEccSpec;
  M: QrEccSpec;
}

const QR_VERSION_SPECS: readonly QrVersionSpec[] = [
  {
    version: 1,
    totalCodewords: 26,
    alignment: [],
    L: { ecPerBlock: 7, groups: [[1, 19]] },
    M: { ecPerBlock: 10, groups: [[1, 16]] },
  },
  {
    version: 2,
    totalCodewords: 44,
    alignment: [6, 18],
    L: { ecPerBlock: 10, groups: [[1, 34]] },
    M: { ecPerBlock: 16, groups: [[1, 28]] },
  },
  {
    version: 3,
    totalCodewords: 70,
    alignment: [6, 22],
    L: { ecPerBlock: 15, groups: [[1, 55]] },
    M: { ecPerBlock: 26, groups: [[1, 44]] },
  },
  {
    version: 4,
    totalCodewords: 100,
    alignment: [6, 26],
    L: { ecPerBlock: 20, groups: [[1, 80]] },
    M: { ecPerBlock: 18, groups: [[2, 32]] },
  },
  {
    version: 5,
    totalCodewords: 134,
    alignment: [6, 30],
    L: { ecPerBlock: 26, groups: [[1, 108]] },
    M: { ecPerBlock: 24, groups: [[2, 43]] },
  },
  {
    version: 6,
    totalCodewords: 172,
    alignment: [6, 34],
    L: { ecPerBlock: 18, groups: [[2, 68]] },
    M: { ecPerBlock: 16, groups: [[4, 27]] },
  },
  {
    version: 7,
    totalCodewords: 196,
    alignment: [6, 22, 38],
    L: { ecPerBlock: 20, groups: [[2, 78]] },
    M: { ecPerBlock: 18, groups: [[4, 31]] },
  },
  {
    version: 8,
    totalCodewords: 242,
    alignment: [6, 24, 42],
    L: { ecPerBlock: 24, groups: [[2, 97]] },
    M: {
      ecPerBlock: 22,
      groups: [
        [2, 38],
        [2, 39],
      ],
    },
  },
  {
    version: 9,
    totalCodewords: 292,
    alignment: [6, 26, 46],
    L: { ecPerBlock: 30, groups: [[2, 116]] },
    M: {
      ecPerBlock: 22,
      groups: [
        [3, 36],
        [2, 37],
      ],
    },
  },
  {
    version: 10,
    totalCodewords: 346,
    alignment: [6, 28, 50],
    L: {
      ecPerBlock: 18,
      groups: [
        [2, 68],
        [2, 69],
      ],
    },
    M: {
      ecPerBlock: 26,
      groups: [
        [4, 43],
        [1, 44],
      ],
    },
  },
];

// GF(256) log/antilog tables with primitive polynomial 0x11D.
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j]!;
      next[j + 1] ^= gfMul(poly[j]!, factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i += 1) {
    const coef = res[i]!;
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j]!, coef);
      }
    }
  }
  return res.slice(data.length);
}

function encodeUtf8Bytes(text: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text);
  }
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    let code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      const low = text.charCodeAt(i + 1);
      if (low >= 0xdc00 && low <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
        i += 1;
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f),
        );
      }
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function totalDataCodewordsForSpec(eccSpec: QrEccSpec): number {
  let total = 0;
  for (const [blocks, dataLen] of eccSpec.groups) {
    total += blocks * dataLen;
  }
  return total;
}

function selectVersion(byteLength: number, ecc: QrErrorCorrectionLevel): QrVersionSpec {
  for (const spec of QR_VERSION_SPECS) {
    const eccSpec = spec[ecc];
    const dataCodewords = totalDataCodewordsForSpec(eccSpec);
    const countBits = spec.version >= 10 ? 16 : 8;
    const requiredBits = 4 + countBits + byteLength * 8;
    if (requiredBits <= dataCodewords * 8) {
      return spec;
    }
  }
  throw new RangeError(
    `QR payload exceeds maximum Byte mode capacity for ECC ${ecc} (${byteLength} bytes).`,
  );
}

function buildDataCodewords(
  bytes: Uint8Array,
  version: number,
  targetDataCodewords: number,
): Uint8Array {
  const bits: number[] = [];
  const pushBits = (value: number, bitLength: number): void => {
    for (let i = bitLength - 1; i >= 0; i -= 1) {
      bits.push((value >> i) & 1);
    }
  };

  // Mode indicator 0100 (Byte mode)
  pushBits(0b0100, 4);
  const countBits = version >= 10 ? 16 : 8;
  pushBits(bytes.length, countBits);
  for (const byte of bytes) {
    pushBits(byte, 8);
  }

  const targetBits = targetDataCodewords * 8;
  const terminatorLen = Math.min(4, targetBits - bits.length);
  for (let i = 0; i < terminatorLen; i += 1) {
    bits.push(0);
  }
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const out = new Uint8Array(targetDataCodewords);
  const byteCount = bits.length / 8;
  for (let i = 0; i < byteCount; i += 1) {
    let val = 0;
    for (let b = 0; b < 8; b += 1) {
      val = (val << 1) | bits[i * 8 + b]!;
    }
    out[i] = val;
  }

  const padBytes = [0xec, 0x11];
  for (let i = byteCount; i < targetDataCodewords; i += 1) {
    out[i] = padBytes[(i - byteCount) % 2]!;
  }

  return out;
}

function interleaveCodewords(data: Uint8Array, eccSpec: QrEccSpec): number[] {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  let maxDataLen = 0;

  for (const [blockCount, dataLen] of eccSpec.groups) {
    maxDataLen = Math.max(maxDataLen, dataLen);
    for (let b = 0; b < blockCount; b += 1) {
      const slice = data.slice(offset, offset + dataLen);
      offset += dataLen;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEcc(slice, eccSpec.ecPerBlock));
    }
  }

  const interleaved: number[] = [];
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) {
        interleaved.push(block[i]!);
      }
    }
  }
  for (let i = 0; i < eccSpec.ecPerBlock; i += 1) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[i]!);
    }
  }
  return interleaved;
}

function createMatrix(size: number): { modules: boolean[][]; isFunction: boolean[][] } {
  const modules = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunction = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  return { modules, isFunction };
}

function setFunctionModule(
  modules: boolean[][],
  isFunction: boolean[][],
  row: number,
  col: number,
  dark: boolean,
): void {
  modules[row]![col] = dark;
  isFunction[row]![col] = true;
}

function drawFinderPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  topRow: number,
  leftCol: number,
): void {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = topRow + dr;
      const c = leftCol + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const inBounds = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      setFunctionModule(modules, isFunction, r, c, inBounds && (inOuter || inInner));
    }
  }
}

function drawAlignmentPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  centerRow: number,
  centerCol: number,
): void {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setFunctionModule(modules, isFunction, centerRow + dr, centerCol + dc, dist !== 1);
    }
  }
}

function drawFunctionPatterns(
  spec: QrVersionSpec,
  modules: boolean[][],
  isFunction: boolean[][],
): void {
  const size = modules.length;

  // Timing patterns
  for (let i = 0; i < size; i += 1) {
    setFunctionModule(modules, isFunction, 6, i, i % 2 === 0);
    setFunctionModule(modules, isFunction, i, 6, i % 2 === 0);
  }

  // Three finder patterns + 1-module separators
  drawFinderPattern(modules, isFunction, 0, 0);
  drawFinderPattern(modules, isFunction, 0, size - 7);
  drawFinderPattern(modules, isFunction, size - 7, 0);

  // Alignment patterns (skip corners occupied by finder patterns)
  for (const r of spec.alignment) {
    for (const c of spec.alignment) {
      const overlapsTopLeft = r <= 8 && c <= 8;
      const overlapsTopRight = r <= 8 && c >= size - 9;
      const overlapsBottomLeft = r >= size - 9 && c <= 8;
      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) continue;
      drawAlignmentPattern(modules, isFunction, r, c);
    }
  }

  // Reserve format info modules (placeholders; filled after mask selection)
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      setFunctionModule(modules, isFunction, 8, i, false);
      setFunctionModule(modules, isFunction, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i += 1) {
    setFunctionModule(modules, isFunction, 8, size - 1 - i, false);
    setFunctionModule(modules, isFunction, size - 1 - i, 8, false);
  }

  // Fixed dark module
  setFunctionModule(modules, isFunction, 4 * spec.version + 9, 8, true);

  // Version info blocks for version >= 7
  if (spec.version >= 7) {
    let rem = spec.version << 12;
    for (let i = 17; i >= 12; i -= 1) {
      if ((rem >> i) & 1) {
        rem ^= 0x1f25 << (i - 12);
      }
    }
    const versionBits = (spec.version << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const dark = ((versionBits >> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunctionModule(modules, isFunction, b, a, dark);
      setFunctionModule(modules, isFunction, a, b, dark);
    }
  }
}

function drawCodewords(
  modules: boolean[][],
  isFunction: boolean[][],
  codewords: readonly number[],
): void {
  const size = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!isFunction[row]![col] && bitIdx < totalBits) {
          const byte = codewords[bitIdx >> 3]!;
          const dark = ((byte >> (7 - (bitIdx & 7))) & 1) === 1;
          modules[row]![col] = dark;
          bitIdx += 1;
        }
      }
    }
  }
}

function isMaskBitInverted(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
    default:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

function applyMask(modules: boolean[][], isFunction: boolean[][], mask: number): void {
  const size = modules.length;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!isFunction[r]![c] && isMaskBitInverted(mask, r, c)) {
        modules[r]![c] = !modules[r]![c];
      }
    }
  }
}

function drawFormatBits(
  modules: boolean[][],
  ecc: QrErrorCorrectionLevel,
  mask: number,
): void {
  const size = modules.length;
  const eccCode = ecc === 'M' ? 0 : 1; // M=00, L=01
  const data5 = (eccCode << 3) | mask;
  let rem = data5 << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  const formatBits = ((data5 << 10) | rem) ^ 0x5412;

  for (let i = 0; i <= 5; i += 1) {
    modules[8]![i] = ((formatBits >> (14 - i)) & 1) === 1;
  }
  modules[8]![7] = ((formatBits >> 8) & 1) === 1;
  modules[8]![8] = ((formatBits >> 7) & 1) === 1;
  modules[7]![8] = ((formatBits >> 6) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) {
    modules[5 - i]![8] = ((formatBits >> (5 - i)) & 1) === 1;
  }

  for (let i = 0; i < 7; i += 1) {
    modules[size - 1 - i]![8] = ((formatBits >> (14 - i)) & 1) === 1;
  }
  for (let i = 0; i < 8; i += 1) {
    modules[8]![size - 8 + i] = ((formatBits >> (7 - i)) & 1) === 1;
  }
}

function countLinePenalty(line: readonly boolean[]): number {
  let penalty = 0;
  let runColor = line[0] ?? false;
  let runLen = 1;

  for (let i = 1; i < line.length; i += 1) {
    if (line[i] === runColor) {
      runLen += 1;
    } else {
      if (runLen >= 5) {
        penalty += 3 + (runLen - 5);
      }
      runColor = line[i]!;
      runLen = 1;
    }
  }
  if (runLen >= 5) {
    penalty += 3 + (runLen - 5);
  }

  // Rule 3: 1:1:3:1:1 finder-like pattern with 4 light modules on either side
  for (let i = 0; i <= line.length - 11; i += 1) {
    const p1 =
      !line[i] &&
      !line[i + 1] &&
      !line[i + 2] &&
      !line[i + 3] &&
      line[i + 4] &&
      !line[i + 5] &&
      line[i + 6] &&
      line[i + 7] &&
      line[i + 8] &&
      !line[i + 9] &&
      line[i + 10];
    const p2 =
      line[i] &&
      !line[i + 1] &&
      line[i + 2] &&
      line[i + 3] &&
      line[i + 4] &&
      !line[i + 5] &&
      line[i + 6] &&
      !line[i + 7] &&
      !line[i + 8] &&
      !line[i + 9] &&
      !line[i + 10];
    if (p1 || p2) {
      penalty += 40;
    }
  }

  return penalty;
}

function calculatePenalty(modules: readonly (readonly boolean[])[]): number {
  const size = modules.length;
  let penalty = 0;
  let darkCount = 0;

  for (let r = 0; r < size; r += 1) {
    const row = modules[r]!;
    penalty += countLinePenalty(row);
    const col: boolean[] = new Array<boolean>(size);
    for (let c = 0; c < size; c += 1) {
      const dark = row[c]!;
      if (dark) darkCount += 1;
      col[c] = modules[c]![r]!;
    }
    penalty += countLinePenalty(col);
  }

  // Rule 2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const color = modules[r]![c];
      if (
        color === modules[r]![c + 1] &&
        color === modules[r + 1]![c] &&
        color === modules[r + 1]![c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 4: balance of dark modules vs 50%
  const total = size * size;
  const darkPercent = (darkCount * 100) / total;
  const k = Math.floor(Math.abs(darkPercent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Generates a pure client-side ISO/IEC 18004 QR Code boolean matrix (`true` = dark module)
 * using Byte mode and Reed-Solomon error correction (level L or M, default M), with zero network calls.
 */
export function generateQrMatrix(text: string, options?: QrMatrixOptions): boolean[][] {
  const ecc: QrErrorCorrectionLevel = options?.ecc ?? 'M';
  const bytes = encodeUtf8Bytes(text);
  const spec = selectVersion(bytes.length, ecc);
  const eccSpec = spec[ecc];
  const totalDataCodewords = totalDataCodewordsForSpec(eccSpec);
  const dataCodewords = buildDataCodewords(bytes, spec.version, totalDataCodewords);
  const finalCodewords = interleaveCodewords(dataCodewords, eccSpec);

  const size = 17 + 4 * spec.version;
  const { modules, isFunction } = createMatrix(size);
  drawFunctionPatterns(spec, modules, isFunction);
  drawCodewords(modules, isFunction, finalCodewords);

  let bestMask = 0;
  let lowestPenalty = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask += 1) {
    applyMask(modules, isFunction, mask);
    drawFormatBits(modules, ecc, mask);
    const penalty = calculatePenalty(modules);
    if (penalty < lowestPenalty) {
      lowestPenalty = penalty;
      bestMask = mask;
    }
    applyMask(modules, isFunction, mask);
  }

  applyMask(modules, isFunction, bestMask);
  drawFormatBits(modules, ecc, bestMask);

  return modules;
}
