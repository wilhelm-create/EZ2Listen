import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Heart,
  Lock,
  LockOpen,
  Minimize2,
  Pause,
  Play,
  QrCode,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Station } from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';
import { SpectrumVisualizer } from '../components/player/SpectrumVisualizer';

interface DeepLinkEventPayload {
  action?: string;
  lobbySafeOnly?: boolean;
  stayLabel?: string | null;
  soundscapeId?: string | null;
}

const QR_VERSIONS_ECC_L: ReadonlyArray<{
  version: number;
  size: number;
  dataCodewords: number;
  eccCodewords: number;
  maxBytes: number;
  alignCoord: number | null;
}> = [
  { version: 1, size: 21, dataCodewords: 19, eccCodewords: 7, maxBytes: 17, alignCoord: null },
  { version: 2, size: 25, dataCodewords: 34, eccCodewords: 10, maxBytes: 32, alignCoord: 18 },
  { version: 3, size: 29, dataCodewords: 55, eccCodewords: 15, maxBytes: 53, alignCoord: 22 },
  { version: 4, size: 33, dataCodewords: 80, eccCodewords: 20, maxBytes: 78, alignCoord: 26 },
  { version: 5, size: 37, dataCodewords: 108, eccCodewords: 26, maxBytes: 106, alignCoord: 30 },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function computeRsEcc(data: Uint8Array, eccLen: number): Uint8Array {
  let gen = [1];
  for (let i = 0; i < eccLen; i += 1) {
    const next = new Array<number>(gen.length + 1).fill(0);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < gen.length; j += 1) {
      next[j] = (next[j]! ^ gen[j]!) >>> 0;
      next[j + 1] = (next[j + 1]! ^ gfMul(gen[j]!, factor)) >>> 0;
    }
    gen = next;
  }

  const ecc = new Uint8Array(eccLen);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i]! ^ ecc[0]!;
    ecc.copyWithin(0, 1);
    ecc[eccLen - 1] = 0;
    for (let j = 0; j < eccLen; j += 1) {
      ecc[j] = ecc[j]! ^ gfMul(gen[j + 1]!, factor);
    }
  }
  return ecc;
}

function formatBitsEccL(maskId: number): number {
  const data = (0b01 << 3) | (maskId & 0x07);
  let d = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i -= 1) {
    if ((d >> i) & 1) {
      d ^= poly << (i - 10);
    }
  }
  return ((data << 10) | d) ^ 0x5412;
}

/**
 * Pure client-side ISO/IEC 18004 QR Code encoder (Byte mode, ECC-L, Versions 1-5).
 * Zero network requests, deterministic output.
 */
export function generateClientQrMatrix(rawText: string): boolean[][] {
  const encoder = new TextEncoder();
  let bytes = encoder.encode(rawText);
  const spec =
    QR_VERSIONS_ECC_L.find((v) => bytes.length <= v.maxBytes) ??
    QR_VERSIONS_ECC_L[QR_VERSIONS_ECC_L.length - 1]!;
  if (bytes.length > spec.maxBytes) {
    bytes = bytes.slice(0, spec.maxBytes);
  }

  const bits: number[] = [];
  const pushBits = (value: number, len: number): void => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((value >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) {
    pushBits(b, 8);
  }
  const capacityBits = spec.dataCodewords * 8;
  const terminatorLen = Math.min(4, capacityBits - bits.length);
  pushBits(0, terminatorLen);
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const dataCw = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let byte = 0;
    for (let b = 0; b < 8; b += 1) {
      byte = (byte << 1) | bits[i * 8 + b]!;
    }
    dataCw[i] = byte;
  }
  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < spec.dataCodewords; i += 1, p += 1) {
    dataCw[i] = padBytes[p % 2]!;
  }

  const eccCw = computeRsEcc(dataCw, spec.eccCodewords);
  const allBits: number[] = [];
  for (const b of dataCw) {
    for (let i = 7; i >= 0; i -= 1) allBits.push((b >> i) & 1);
  }
  for (const b of eccCw) {
    for (let i = 7; i >= 0; i -= 1) allBits.push((b >> i) & 1);
  }

  const size = spec.size;
  const grid: Array<Array<boolean | null>> = Array.from({ length: size }, () =>
    Array<boolean | null>(size).fill(null),
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );

  const setFixed = (r: number, c: number, dark: boolean): void => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r]![c] = dark;
      reserved[r]![c] = true;
    }
  };

  const placeFinder = (top: number, left: number): void => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const isDark =
          !inBorder &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFixed(r, c, isDark);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  if (spec.alignCoord !== null) {
    const centers = [6, spec.alignCoord];
    for (const cr of centers) {
      for (const cc of centers) {
        if ((cr === 6 && cc === 6) || (cr === 6 && cc !== 6) || (cr !== 6 && cc === 6)) {
          continue;
        }
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const isDark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFixed(cr + dr, cc + dc, isDark);
          }
        }
      }
    }
  }

  for (let i = 8; i < size - 8; i += 1) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format info strips
  setFixed(size - 8, 8, true);
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      reserved[8]![i] = true;
      reserved[i]![8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8]![size - 1 - i] = true;
    if (i < 7) {
      reserved[size - 1 - i]![8] = true;
    }
  }

  // Place data + ECC bits in zigzag order
  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!reserved[row]![c]) {
          grid[row]![c] = bitIdx < allBits.length ? allBits[bitIdx] === 1 : false;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate mask 0..7 using horizontal/vertical run penalty
  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask += 1) {
    let score = 0;
    for (let r = 0; r < size; r += 1) {
      let runLen = 1;
      let prev = Boolean(grid[r]![0]) !== (!reserved[r]![0] && isMaskDark(mask, r, 0));
      for (let c = 1; c < size; c += 1) {
        const val = Boolean(grid[r]![c]) !== (!reserved[r]![c] && isMaskDark(mask, r, c));
        if (val === prev) {
          runLen += 1;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          prev = val;
          runLen = 1;
        }
      }
    }
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
    }
  }

  const finalGrid: boolean[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const base = Boolean(grid[r]![c]);
      return reserved[r]![c] ? base : base !== isMaskDark(bestMask, r, c);
    }),
  );

  // Write 15-bit format information
  const fmt = formatBitsEccL(bestMask);
  const fmtCoordsA: ReadonlyArray<[number, number]> = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  const fmtCoordsB: ReadonlyArray<[number, number]> = [
    [size - 1, 8],
    [size - 2, 8],
    [size - 3, 8],
    [size - 4, 8],
    [size - 5, 8],
    [size - 6, 8],
    [size - 7, 8],
    [8, size - 8],
    [8, size - 7],
    [8, size - 6],
    [8, size - 5],
    [8, size - 4],
    [8, size - 3],
    [8, size - 2],
    [8, size - 1],
  ];
  for (let i = 0; i < 15; i += 1) {
    const bit = ((fmt >> (14 - i)) & 1) === 1;
    const [ar, ac] = fmtCoordsA[i]!;
    const [br, bc] = fmtCoordsB[i]!;
    finalGrid[ar]![ac] = bit;
    finalGrid[br]![bc] = bit;
  }

  return finalGrid;
}

function isMaskDark(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function isLobbySafeStation(station: Station | null): boolean {
  if (!station) return false;
  return station.lobbySafe === true || station.providerId === 'soundscape';
}

function readInitialDeepLinkState(): DeepLinkEventPayload | null {
  if (typeof window === 'undefined') return null;
  const raw = (window as Window & { __EZ2LISTEN_DEEP_LINK__?: unknown }).__EZ2LISTEN_DEEP_LINK__;
  if (raw && typeof raw === 'object') {
    return raw as DeepLinkEventPayload;
  }
  return null;
}

export function AmbientFullscreenView() {
  const stations = usePlayerStore((s) => s.stations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const activeOfflinePackId = usePlayerStore((s) => s.activeOfflinePackId);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const playStation = usePlayerStore((s) => s.playStation);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const showToast = usePlayerStore((s) => s.showToast);

  const initialDeepLink = useMemo(() => readInitialDeepLinkState(), []);
  const [lobbySafeOnly, setLobbySafeOnly] = useState<boolean>(() =>
    Boolean(initialDeepLink?.lobbySafeOnly),
  );
  const [stayLabel, setStayLabel] = useState<string | null>(
    () => initialDeepLink?.stayLabel ?? null,
  );
  const [preferredSoundscapeId, setPreferredSoundscapeId] = useState<string | null>(
    () => initialDeepLink?.soundscapeId ?? null,
  );
  const [showQrPill, setShowQrPill] = useState<boolean>(() =>
    Boolean(initialDeepLink?.lobbySafeOnly || initialDeepLink?.stayLabel),
  );

  const lobbySafeStations = useMemo(
    () => stations.filter((station) => isLobbySafeStation(station)),
    [stations],
  );

  useEffect(() => {
    const handleDeepLink = (event: Event) => {
      const customEvent = event as CustomEvent<DeepLinkEventPayload>;
      const detail = customEvent.detail;
      if (!detail || typeof detail !== 'object') return;
      if (detail.lobbySafeOnly) {
        setLobbySafeOnly(true);
        setShowQrPill(true);
      }
      if (detail.stayLabel) {
        setStayLabel(detail.stayLabel);
      }
      if (detail.soundscapeId) {
        setPreferredSoundscapeId(detail.soundscapeId);
      }
    };

    window.addEventListener('ez2listen:deep-link', handleDeepLink);
    return () => {
      window.removeEventListener('ez2listen:deep-link', handleDeepLink);
    };
  }, []);

  // Enforce strictly procedural soundscapes whenever Lobby-Safe Only lock is active
  useEffect(() => {
    if (!lobbySafeOnly) return;
    if (lobbySafeStations.length === 0) return;

    const currentIsSafe = isLobbySafeStation(activeStation) && !activeOfflinePackId;
    if (!currentIsSafe) {
      const target =
        (preferredSoundscapeId
          ? lobbySafeStations.find(
              (s) => s.remoteId === preferredSoundscapeId || s.id === `soundscape:${preferredSoundscapeId}`,
            )
          : undefined) ?? lobbySafeStations[0];
      if (target) {
        void playStation(target);
        if (activeStation) {
          showToast('Lobby-Safe Only (PRO-Free) active — switched to procedural soundscape.');
        }
      }
    }
  }, [
    lobbySafeOnly,
    lobbySafeStations,
    activeStation,
    activeOfflinePackId,
    preferredSoundscapeId,
    playStation,
    showToast,
  ]);

  const qrTargetUrl = useMemo(() => {
    const url = new URL('https://ez2listen.com/');
    if (lobbySafeOnly) {
      url.searchParams.set('preset', 'lobby-safe');
    } else if (activeStation) {
      if (activeStation.providerId === 'soundscape') {
        url.searchParams.set('soundscape', activeStation.remoteId);
      } else {
        url.searchParams.set('station', activeStation.slug || activeStation.id);
      }
    }
    if (stayLabel) {
      url.searchParams.set('stay', stayLabel);
    }
    return url.toString();
  }, [lobbySafeOnly, activeStation, stayLabel]);

  const qrMatrix = useMemo(
    () => (showQrPill ? generateClientQrMatrix(qrTargetUrl) : null),
    [showQrPill, qrTargetUrl],
  );

  const handleToggleLobbySafe = () => {
    const next = !lobbySafeOnly;
    setLobbySafeOnly(next);
    if (next) {
      showToast('Lobby-Safe Only (PRO-Free) locked to procedural soundscapes.');
    } else {
      showToast('Lobby-Safe Only lock released.');
    }
  };

  const artworkUrl = nowPlaying?.artworkUrl || activeStation?.artworkUrl;
  const title = nowPlaying?.title || activeStation?.name || 'EZ2Listen Ambient Mode';
  const artist =
    nowPlaying?.artist ||
    activeStation?.brandName ||
    (lobbySafeOnly ? '100% Procedural · Royalty-Free & PRO-Free' : 'Zero-Ad Radio & Soundscapes');
  const lyricsText = nowPlaying?.syncedLyrics || nowPlaying?.plainLyrics;

  const currentKey = nowPlaying?.canonicalKey ?? (activeStation ? `${activeStation.id}::live` : '');
  const isLiked = currentKey
    ? likedSongs.some((s) => s.canonicalKey === currentKey)
    : false;

  return (
    <div
      data-ambient-fullscreen="true"
      className="relative flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-slate-950 p-10 text-slate-100"
    >
      {/* Blurred Artwork Ambient Backdrop */}
      {artworkUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-3xl"
          style={{ backgroundImage: `url(${artworkUrl})` }}
        />
      )}
      <div
        aria-hidden="true"
        className="mica-backdrop pointer-events-none absolute inset-0 opacity-85"
      />

      {/* Top Bar */}
      <div className="relative z-10 flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-200">
            {activeStation?.name ?? 'EZ2Listen Ambient'}
          </span>

          {stayLabel ? (
            <span
              data-testid="lobby-stay-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{stayLabel}</span>
            </span>
          ) : null}

          {lobbySafeOnly ? (
            <span
              data-testid="lobby-safe-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>PRO-Free Procedural Only</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={lobbySafeOnly}
            onClick={handleToggleLobbySafe}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              lobbySafeOnly
                ? 'border-blue-400/60 bg-blue-500/25 text-blue-100 hover:bg-blue-500/35'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-blue-400/50 hover:text-white'
            }`}
          >
            {lobbySafeOnly ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
            <span>Lobby-Safe Only (PRO-Free)</span>
          </button>

          <button
            type="button"
            aria-pressed={showQrPill}
            onClick={() => setShowQrPill((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              showQrPill
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-blue-400/50 hover:text-white'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{showQrPill ? 'Hide ez2listen.com QR' : 'Show ez2listen.com QR'}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen(false)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 transition hover:border-blue-400/50 hover:text-white"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Fullscreen (F11 / Esc)
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex h-64 w-64 items-center justify-center overflow-hidden rounded-3xl border border-blue-400/30 bg-slate-900/80 shadow-2xl shadow-blue-950/60">
            {artworkUrl ? (
              <img src={artworkUrl} alt={title} className="h-full w-full object-cover" />
            ) : lobbySafeOnly ? (
              <Sparkles className="h-16 w-16 text-blue-400" />
            ) : (
              <Radio className="h-16 w-16 text-blue-400" />
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-base text-blue-200/85">{artist}</p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void toggleLikeCurrent()}
              aria-label="Like track"
              className={`rounded-full p-3 transition ${
                isLiked
                  ? 'bg-rose-500/25 text-rose-300'
                  : 'border border-slate-700 bg-slate-900/70 text-slate-200 hover:border-rose-400/50'
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => void togglePlayPause()}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500 text-white shadow-xl shadow-blue-500/40 transition hover:bg-blue-400"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              )}
            </button>

            {!lobbySafeOnly ? (
              <button
                type="button"
                onClick={() => void triggerManualAdSkip()}
                aria-label="Skip Ad"
                className="rounded-full border border-slate-700 bg-slate-900/70 p-3 text-slate-200 transition hover:border-blue-400/50 hover:text-blue-200"
              >
                <ShieldAlert className="h-5 w-5" />
              </button>
            ) : null}
          </div>

          {lobbySafeOnly && lobbySafeStations.length > 0 ? (
            <div
              aria-label="Lobby-Safe procedural soundscapes"
              className="mt-5 flex max-w-md flex-wrap justify-center gap-1.5"
            >
              {lobbySafeStations.map((sc) => {
                const selected = activeStation?.id === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setPreferredSoundscapeId(sc.remoteId);
                      void playStation(sc);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-blue-400/50 hover:text-white'
                    }`}
                  >
                    {sc.name}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Lyrics / Reception Info Panel */}
        <div className="mica-panel flex h-80 flex-col rounded-3xl p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
            {lobbySafeOnly ? 'Reception Kiosk · PRO-Free Audio' : 'Lyrics & Live Context'}
          </p>
          <div className="flex-1 overflow-y-auto pr-2 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
            {lobbySafeOnly
              ? `Lobby-Safe Only mode is locked${stayLabel ? ` for ${stayLabel}` : ''}.\n\nPlayback is strictly restricted to 100% procedural Web Audio soundscapes generated locally in real time — zero third-party recordings and zero public performance licensing (PRO) exposure.`
              : lyricsText ||
                'Instrumental stream or lyrics not yet available for this track.\n\nEnjoy uninterrupted zero-ad radio with real-time 60fps spectrum visualization.'}
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Visualizer */}
      <div className="relative z-10 w-full max-w-4xl">
        <SpectrumVisualizer
          isPlaying={isPlaying}
          width={860}
          height={72}
          barCount={48}
          className="w-full"
        />
      </div>

      {/* Optional Minimal Corner Pill + Client-Side QR */}
      {showQrPill && qrMatrix ? (
        <aside
          aria-label="ez2listen.com QR Corner Pill"
          className="fixed right-6 bottom-6 z-20 flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-900/80 p-2.5 pr-3.5 shadow-2xl backdrop-blur-xl"
        >
          <div className="rounded-xl bg-white p-1.5">
            <svg
              role="img"
              aria-label={`QR code for ${qrTargetUrl}`}
              width={64}
              height={64}
              viewBox={`0 0 ${qrMatrix.length + 2} ${qrMatrix.length + 2}`}
              shapeRendering="crispEdges"
            >
              <rect width={qrMatrix.length + 2} height={qrMatrix.length + 2} fill="#ffffff" />
              {qrMatrix.map((row, r) =>
                row.map((dark, c) =>
                  dark ? (
                    <rect key={`${r}-${c}`} x={c + 1} y={r + 1} width={1} height={1} fill="#0f172a" />
                  ) : null,
                ),
              )}
            </svg>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold tracking-tight text-white">ez2listen.com</p>
            <p className="mt-0.5 text-[11px] text-blue-200/85">
              {stayLabel ? `Listen in your room · ${stayLabel}` : 'Scan for Zero-Ad Radio'}
            </p>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
