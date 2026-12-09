'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import { buildShareText, buildSocialShareUrls, renderShareCardToCanvas } from '@ez2listen/core';
import { Check, Copy, Download, Gift, QrCode, Share2, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL, absoluteSiteUrl } from '../lib/i18n/locales';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import { serializeSoundscapeMix } from '../lib/web-store';

// --- Pure Zero-Dependency QR Matrix Generator (ISO/IEC 18004, Byte Mode, ECC-L) ---

interface QrVersionSpec {
  version: number;
  size: number;
  dataCodewordsPerBlock: number;
  eccCodewordsPerBlock: number;
  blocks: number;
  alignments: readonly number[];
}

const QR_VERSIONS: readonly QrVersionSpec[] = [
  { version: 1, size: 21, dataCodewordsPerBlock: 19, eccCodewordsPerBlock: 7, blocks: 1, alignments: [] },
  { version: 2, size: 25, dataCodewordsPerBlock: 34, eccCodewordsPerBlock: 10, blocks: 1, alignments: [6, 18] },
  { version: 3, size: 29, dataCodewordsPerBlock: 55, eccCodewordsPerBlock: 15, blocks: 1, alignments: [6, 22] },
  { version: 4, size: 33, dataCodewordsPerBlock: 80, eccCodewordsPerBlock: 20, blocks: 1, alignments: [6, 26] },
  { version: 5, size: 37, dataCodewordsPerBlock: 108, eccCodewordsPerBlock: 26, blocks: 1, alignments: [6, 30] },
  { version: 6, size: 41, dataCodewordsPerBlock: 68, eccCodewordsPerBlock: 18, blocks: 2, alignments: [6, 18, 34] },
  { version: 7, size: 45, dataCodewordsPerBlock: 78, eccCodewordsPerBlock: 20, blocks: 2, alignments: [6, 22, 38] },
];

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
    GF_EXP[i] = GF_EXP[i - 255] ?? 0;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[((GF_LOG[a] ?? 0) + (GF_LOG[b] ?? 0)) % 255] ?? 0;
}

function computeRsEcc(data: readonly number[], eccLen: number): number[] {
  let gen = [1];
  for (let i = 0; i < eccLen; i += 1) {
    const next = new Array<number>(gen.length + 1).fill(0);
    const root = GF_EXP[i] ?? 1;
    for (let j = 0; j < gen.length; j += 1) {
      next[j] = (next[j] ?? 0) ^ (gen[j] ?? 0);
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(gen[j] ?? 0, root);
    }
    gen = next;
  }

  const msg = [...data, ...new Array<number>(eccLen).fill(0)];
  for (let i = 0; i < data.length; i += 1) {
    const coef = msg[i] ?? 0;
    if (coef === 0) continue;
    for (let j = 0; j < gen.length; j += 1) {
      msg[i + j] = (msg[i + j] ?? 0) ^ gfMul(gen[j] ?? 0, coef);
    }
  }
  return msg.slice(data.length);
}

function encodeQrFormatBits(maskPattern: number): number {
  const data = (0b01 << 3) | (maskPattern & 0b111); // ECC L = 01
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let bit = 14; bit >= 10; bit -= 1) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 10);
    }
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function encodeQrVersionBits(version: number): number {
  let rem = version << 12;
  const poly = 0b1111100100101;
  for (let bit = 17; bit >= 12; bit -= 1) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 12);
    }
  }
  return (version << 12) | rem;
}

export function generateClientQrMatrix(text: string): boolean[][] {
  const rawBytes = Array.from(new TextEncoder().encode(text || SITE_BASE_URL));
  const spec =
    QR_VERSIONS.find((v) => v.dataCodewordsPerBlock * v.blocks >= rawBytes.length + 2) ??
    QR_VERSIONS[QR_VERSIONS.length - 1]!;

  const totalDataCodewords = spec.dataCodewordsPerBlock * spec.blocks;
  const maxPayloadBytes = totalDataCodewords - 2;
  const payload = rawBytes.slice(0, maxPayloadBytes);

  // Build bit stream: Mode 0100 (Byte), 8-bit char count, payload bytes, terminator, pad bytes
  const bits: number[] = [];
  const pushBits = (val: number, len: number): void => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const byte of payload) {
    pushBits(byte, 8);
  }
  const maxBits = totalDataCodewords * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) {
    bits.push(0);
  }
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxBits) {
    pushBits(padBytes[padIdx % 2] ?? 0xec, 8);
    padIdx += 1;
  }

  const dataCodewords: number[] = [];
  for (let i = 0; i < totalDataCodewords; i += 1) {
    let val = 0;
    for (let b = 0; b < 8; b += 1) {
      val = (val << 1) | (bits[i * 8 + b] ?? 0);
    }
    dataCodewords.push(val);
  }

  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  for (let b = 0; b < spec.blocks; b += 1) {
    const start = b * spec.dataCodewordsPerBlock;
    const block = dataCodewords.slice(start, start + spec.dataCodewordsPerBlock);
    dataBlocks.push(block);
    eccBlocks.push(computeRsEcc(block, spec.eccCodewordsPerBlock));
  }

  const finalCodewords: number[] = [];
  for (let i = 0; i < spec.dataCodewordsPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      finalCodewords.push(dataBlocks[b]?.[i] ?? 0);
    }
  }
  for (let i = 0; i < spec.eccCodewordsPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      finalCodewords.push(eccBlocks[b]?.[i] ?? 0);
    }
  }

  const size = spec.size;
  const matrix: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );

  const setModule = (r: number, c: number, dark: boolean, markReserved = true): void => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    matrix[r]![c] = dark;
    if (markReserved) reserved[r]![c] = true;
  };

  const placeFinder = (top: number, left: number): void => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        setModule(rr, cc, inBox && (inBorder || inCenter));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    setModule(6, i, dark);
    setModule(i, 6, dark);
  }

  // Alignment patterns
  for (const rCenter of spec.alignments) {
    for (const cCenter of spec.alignments) {
      const overlapsTopLeft = rCenter <= 8 && cCenter <= 8;
      const overlapsTopRight = rCenter <= 8 && cCenter >= size - 9;
      const overlapsBottomLeft = rCenter >= size - 9 && cCenter <= 8;
      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(rCenter + dr, cCenter + dc, dark);
        }
      }
    }
  }

  // Dark module & reserve format/version areas
  setModule(4 * spec.version + 9, 8, true);
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      reserved[8]![i] = true;
      reserved[i]![8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8]![size - 1 - i] = true;
    reserved[size - 1 - i]![8] = true;
  }
  if (spec.version >= 7) {
    const vBits = encodeQrVersionBits(spec.version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((vBits >> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setModule(r, c, bit);
      setModule(c, r, bit);
    }
  }

  // Place data bits in zig-zag order
  const allBits: number[] = [];
  for (const cw of finalCodewords) {
    for (let b = 7; b >= 0; b -= 1) {
      allBits.push((cw >> b) & 1);
    }
  }

  let bitPtr = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const r = goingUp ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = col - dx;
        if (reserved[r]?.[c]) continue;
        const bit = allBits[bitPtr] ?? 0;
        bitPtr += 1;
        matrix[r]![c] = bit === 1;
      }
    }
    goingUp = !goingUp;
  }

  // Evaluate mask 0..7 and select lowest penalty
  const applyMaskAndFormat = (mask: number): boolean[][] => {
    const candidate = matrix.map((row) => [...row]);
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (reserved[r]?.[c]) continue;
        let invert = false;
        switch (mask) {
          case 0:
            invert = (r + c) % 2 === 0;
            break;
          case 1:
            invert = r % 2 === 0;
            break;
          case 2:
            invert = c % 3 === 0;
            break;
          case 3:
            invert = (r + c) % 3 === 0;
            break;
          case 4:
            invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
            break;
          case 5:
            invert = ((r * c) % 2) + ((r * c) % 3) === 0;
            break;
          case 6:
            invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
            break;
          default:
            invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
            break;
        }
        if (invert) {
          candidate[r]![c] = !candidate[r]![c];
        }
      }
    }

    const fmt = encodeQrFormatBits(mask);
    for (let i = 0; i < 15; i += 1) {
      const bit = ((fmt >> i) & 1) === 1;
      if (i < 6) {
        candidate[8]![i] = bit;
      } else if (i < 8) {
        candidate[8]![i + 1] = bit;
      } else {
        candidate[8]![size - 15 + i] = bit;
      }

      if (i < 7) {
        candidate[size - 1 - i]![8] = bit;
      } else if (i < 9) {
        candidate[15 - i]![8] = bit;
      } else {
        candidate[14 - i]![8] = bit;
      }
    }
    return candidate;
  };

  const scorePenalty = (grid: boolean[][]): number => {
    let penalty = 0;
    for (let r = 0; r < size; r += 1) {
      let run = 1;
      for (let c = 1; c < size; c += 1) {
        if (grid[r]?.[c] === grid[r]?.[c - 1]) {
          run += 1;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else {
          run = 1;
        }
      }
    }
    for (let c = 0; c < size; c += 1) {
      let run = 1;
      for (let r = 1; r < size; r += 1) {
        if (grid[r]?.[c] === grid[r - 1]?.[c]) {
          run += 1;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else {
          run = 1;
        }
      }
    }
    return penalty;
  };

  let bestGrid = applyMaskAndFormat(0);
  let bestScore = scorePenalty(bestGrid);
  for (let mask = 1; mask < 8; mask += 1) {
    const nextGrid = applyMaskAndFormat(mask);
    const nextScore = scorePenalty(nextGrid);
    if (nextScore < bestScore) {
      bestScore = nextScore;
      bestGrid = nextGrid;
    }
  }

  return bestGrid;
}

export function QrMatrixSvg({
  value,
  size = 136,
  label,
}: {
  value: string;
  size?: number;
  label: string;
}): React.ReactElement {
  const matrix = useMemo(() => generateClientQrMatrix(value), [value]);
  const dim = matrix.length;
  const cells: string[] = [];
  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      if (matrix[r]?.[c]) {
        cells.push(`M${c + 2},${r + 2}h1v1h-1z`);
      }
    }
  }
  const viewBoxSize = dim + 4;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={label}
      className="rounded-xl bg-white p-1 shadow-sm"
    >
      <rect x={0} y={0} width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      <path d={cells.join('')} fill="#0f172a" />
    </svg>
  );
}

function drawQrTileOnCanvas(
  ctx: CanvasRenderingContext2D,
  matrix: boolean[][],
  x: number,
  y: number,
  tileSize: number,
  caption?: string,
): void {
  const dim = matrix.length;
  if (dim === 0) return;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect?.(x, y, tileSize, tileSize, 16);
  if (!ctx.roundRect) {
    ctx.rect(x, y, tileSize, tileSize);
  }
  ctx.fill();

  const quiet = 10;
  const cellSize = (tileSize - quiet * 2) / dim;
  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      if (matrix[r]?.[c]) {
        ctx.fillRect(
          x + quiet + c * cellSize,
          y + quiet + r * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize),
        );
      }
    }
  }

  if (caption) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption, x + tileSize / 2, y + tileSize + 24);
  }
  ctx.restore();
}

export interface WebShareModalProps {
  open: boolean;
  onClose: () => void;
  track: NowPlayingTrack | null;
  station: Station | null;
  activeMixLayers?: readonly SoundscapeMixLayer[];
  blockedAdsCount?: number;
  ambassadorCode?: string | null;
  lobbySafeLocked?: boolean;
}

export function WebShareModal({
  open,
  onClose,
  track,
  station,
  activeMixLayers = [],
  blockedAdsCount = 0,
  ambassadorCode = null,
  lobbySafeLocked = false,
}: WebShareModalProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const isRo = locale === 'ro';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [artworkImage, setArtworkImage] = useState<HTMLImageElement | null>(null);
  const [includeHostGiftQr, setIncludeHostGiftQr] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied-png' | 'copied-text'>('idle');
  const [canShareFiles, setCanShareFiles] = useState(false);

  const deepLinkUrl = useMemo(() => {
    const base = absoluteSiteUrl(locale, '');
    const queryParts: string[] = [];
    const serializedMix = serializeSoundscapeMix(activeMixLayers);
    if (serializedMix) {
      queryParts.push(`mix=${serializedMix}`);
    } else if (station) {
      queryParts.push(`station=${encodeURIComponent(station.slug || station.id)}`);
    }
    if (lobbySafeLocked) {
      queryParts.push('preset=lobby-safe');
    }
    if (queryParts.length === 0) return base;
    return `${base}${base.endsWith('/') ? '' : '/'}?${queryParts.join('&')}`;
  }, [locale, activeMixLayers, station, lobbySafeLocked]);

  const shareText = useMemo(() => {
    const base = buildShareText(track, station).replace(SITE_BASE_URL, deepLinkUrl);
    return base.includes(deepLinkUrl) ? base : `${base} — ${deepLinkUrl}`;
  }, [track, station, deepLinkUrl]);

  const socialLinks = useMemo(
    () => buildSocialShareUrls(shareText, deepLinkUrl),
    [shareText, deepLinkUrl],
  );

  const artworkUrl = track?.artworkUrl || station?.artworkUrl || null;

  useEffect(() => {
    if (!open || !artworkUrl || typeof Image === 'undefined') {
      setArtworkImage(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setArtworkImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setArtworkImage(null);
    };
    img.src = artworkUrl;
    return () => {
      cancelled = true;
    };
  }, [open, artworkUrl]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      setCanShareFiles(false);
      return;
    }
    try {
      if (typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
        const probe = new File(['x'], 'probe.png', { type: 'image/png' });
        setCanShareFiles(navigator.canShare({ files: [probe] }));
      } else {
        setCanShareFiles(true);
      }
    } catch {
      setCanShareFiles(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      renderShareCardToCanvas(canvas, { track, station, artworkImage });

      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw deep-link QR in bottom-right inside glass frame
        const deepLinkQr = generateClientQrMatrix(deepLinkUrl);
        drawQrTileOnCanvas(ctx, deepLinkQr, 816, 780, 148, 'Scan to Listen');

        // Badge pill in top-left inside glass frame
        const isFlac = station?.streams?.some((s) => s.codec === 'FLAC');
        const isMix = activeMixLayers.length > 0 || station?.providerId === 'soundscape';
        const badgeLabel = isMix
          ? '0 MB Offline · Lobby-Safe'
          : isFlac
            ? 'FLAC Lossless · 0 Ads'
            : blockedAdsCount > 0
              ? `Zero-Ad · Blocked ${blockedAdsCount} breaks`
              : 'Zero-Ad Pure Radio';

        ctx.save();
        ctx.fillStyle = 'rgba(59, 109, 246, 0.24)';
        ctx.beginPath();
        ctx.roundRect?.(108, 96, 360, 44, 22);
        if (!ctx.roundRect) ctx.rect(108, 96, 360, 44);
        ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '600 20px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(badgeLabel, 128, 125);
        ctx.restore();

        // Optional opt-in Host €50 Gift QR (default OFF!)
        if (includeHostGiftQr) {
          const giftCode = ambassadorCode || 'ez2listen';
          const giftQr = generateClientQrMatrix(`https://ez2stay.com/go/${giftCode}`);
          drawQrTileOnCanvas(ctx, giftQr, 116, 780, 148, 'Host €50 Gift');
        }
      }

      setDataUrl(canvas.toDataURL('image/png'));
    } catch {
      setDataUrl('');
    }
  }, [
    open,
    track,
    station,
    artworkImage,
    deepLinkUrl,
    activeMixLayers.length,
    blockedAdsCount,
    includeHostGiftQr,
    ambassadorCode,
  ]);

  if (!open) return null;

  const handleCopyPng = async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (
      canvas &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof ClipboardItem !== 'undefined'
    ) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((result) => resolve(result), 'image/png'),
        );
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          setCopyStatus('copied-png');
          window.setTimeout(() => setCopyStatus('idle'), 2000);
          return;
        }
      } catch {
        // Fall through to text clipboard
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopyStatus('copied-text');
        window.setTimeout(() => setCopyStatus('idle'), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  };

  const handleDownloadPng = (): void => {
    if (!dataUrl) return;
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = 'ez2listen-now-playing.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleNativeShareImage = async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (!canvas || typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((result) => resolve(result), 'image/png'),
      );
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], 'ez2listen-now-playing.png', { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: station?.name ?? 'EZ2Listen',
            text: shareText,
          });
          return;
        }
      }
      await navigator.share({
        title: station?.name ?? 'EZ2Listen',
        text: shareText,
        url: deepLinkUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const shareButtons = [
    { label: 'X', href: socialLinks.x },
    { label: 'WhatsApp', href: socialLinks.whatsapp },
    { label: 'Telegram', href: socialLinks.telegram },
    { label: 'Facebook', href: socialLinks.facebook },
    { label: 'Reddit', href: socialLinks.reddit },
  ].filter((item) => item.href.startsWith('https://'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 p-4 backdrop-blur-sm dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={dict.shareModal.dialogAria}
    >
      <div className="apple-glass max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {dict.shareModal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.shareModal.closeAria}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1080}
            className="h-64 w-64 rounded-2xl border border-slate-900/10 bg-slate-900 shadow-lg dark:border-white/10"
          />
        </div>

        <p className="mt-3 rounded-2xl border border-slate-900/10 bg-white/75 px-3 py-2 text-xs text-slate-700 dark:border-white/10 dark:bg-slate-900/65 dark:text-slate-200">
          {shareText}
        </p>

        {/* Opt-in (default OFF) Host €50 Gift QR toggle */}
        <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/65 px-3.5 py-2.5 text-xs text-slate-700 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <Gift className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>
              {isRo
                ? 'Adaugă QR Cadou €50 pentru gazde (10% comision)'
                : 'Add Host €50 Gift QR'}
            </span>
          </span>
          <input
            type="checkbox"
            checked={includeHostGiftQr}
            onChange={(event) => setIncludeHostGiftQr(event.target.checked)}
            className="h-4 w-4 accent-[#3b6df6]"
          />
        </label>

        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <QrCode className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
          <span className="truncate">{deepLinkUrl}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              void handleCopyPng();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2b5ce6]"
          >
            {copyStatus !== 'idle' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copyStatus === 'copied-png'
                ? dict.shareModal.pngCopied
                : copyStatus === 'copied-text'
                  ? dict.shareModal.textCopied
                  : dict.shareModal.copyPng}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!dataUrl}
            className="apple-glass-pill inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white disabled:opacity-40 dark:text-slate-100 dark:hover:bg-slate-800/80"
          >
            <Download className="h-4 w-4" />
            <span>{dict.shareModal.downloadPng}</span>
          </button>
        </div>

        {canShareFiles ? (
          <button
            type="button"
            onClick={() => {
              void handleNativeShareImage();
            }}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#3b6df6]/25 bg-blue-50/75 px-4 py-2 text-xs font-semibold text-[#2563eb] transition hover:bg-blue-100/75 dark:border-sky-400/25 dark:bg-sky-950/40 dark:text-sky-300"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{isRo ? 'Trimite Cardul PNG Direct' : 'Share Image Card'}</span>
          </button>
        ) : null}

        <div className="mt-4 border-t border-slate-900/10 pt-4 dark:border-white/10">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {dict.shareModal.shareDirectlyVia}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {shareButtons.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill rounded-full px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-sky-400"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
