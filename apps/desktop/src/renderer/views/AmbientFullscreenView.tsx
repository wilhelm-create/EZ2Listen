import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Aperture,
  AudioLines,
  Box,
  Building2,
  Disc3,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Heart,
  Lock,
  LockOpen,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  QrCode,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stars,
  Sun,
  Triangle,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  VISUALIZER_MODES,
  type AudioReactiveMetrics,
  type Station,
  type VisualizerModeId,
  type VisualizerSceneId,
} from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';
import { MusicVisualizerCanvas } from '../components/player/MusicVisualizerCanvas';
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

const VISUALIZER_MODE_STORAGE_KEY = 'ez2listen.desktop.visualizer.mode';
const VISUALIZER_INTENSITY_STORAGE_KEY = 'ez2listen.desktop.visualizer.intensity';
const TOOLBAR_IDLE_HIDE_MS = 3500;

const VISUALIZER_MODE_ICONS: Record<VisualizerModeId, LucideIcon> = {
  mix: Sparkles,
  kaleidoscope: Aperture,
  aurora: Waves,
  prism: Triangle,
  nebula: Orbit,
  synthwave: Sun,
  fluid: Droplets,
  wave: Activity,
  vortex: Disc3,
  fireflies: Stars,
  cyberpulse: AudioLines,
  lightning: Zap,
  hypercube: Box,
  supernova: Flame,
};

export type VisualizerIntensityId = 'calm' | 'balanced' | 'vivid';

const INTENSITY_PRESETS: ReadonlyArray<{
  id: VisualizerIntensityId;
  label: string;
  value: number;
}> = [
  { id: 'calm', label: 'Calm', value: 0.65 },
  { id: 'balanced', label: 'Balanced', value: 1.0 },
  { id: 'vivid', label: 'Vivid', value: 1.35 },
];

function readStoredMode(): VisualizerModeId {
  try {
    const stored = window.localStorage.getItem(VISUALIZER_MODE_STORAGE_KEY);
    if (stored && VISUALIZER_MODES.some((m) => m.id === stored)) {
      return stored as VisualizerModeId;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'mix';
}

function readStoredIntensity(): VisualizerIntensityId {
  try {
    const stored = window.localStorage.getItem(VISUALIZER_INTENSITY_STORAGE_KEY);
    if (stored === 'calm' || stored === 'balanced' || stored === 'vivid') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'balanced';
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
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

  const containerRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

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

  const [visualizerMode, setVisualizerMode] = useState<VisualizerModeId>(() => readStoredMode());
  const [activeMixScene, setActiveMixScene] = useState<VisualizerSceneId>('kaleidoscope');
  const [intensityId, setIntensityId] = useState<VisualizerIntensityId>(() => readStoredIntensity());
  const [pureVisuals, setPureVisuals] = useState<boolean>(false);
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [isLiveAudioSync, setIsLiveAudioSync] = useState<boolean>(false);

  const activeMixSceneMeta = useMemo(
    () => VISUALIZER_MODES.find((m) => m.id === activeMixScene),
    [activeMixScene],
  );
  const activeMixSceneName = activeMixSceneMeta?.name ?? activeMixScene;
  const ActiveMixSceneIcon = VISUALIZER_MODE_ICONS[activeMixScene] ?? Sparkles;

  const activeIntensity = useMemo(
    () => INTENSITY_PRESETS.find((p) => p.id === intensityId) ?? INTENSITY_PRESETS[1]!,
    [intensityId],
  );

  const lobbySafeStations = useMemo(
    () => stations.filter((station) => isLobbySafeStation(station)),
    [stations],
  );

  const selectVisualizerMode = useCallback((mode: VisualizerModeId) => {
    setVisualizerMode(mode);
    try {
      window.localStorage.setItem(VISUALIZER_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const selectIntensity = useCallback((nextId: VisualizerIntensityId) => {
    setIntensityId(nextId);
    try {
      window.localStorage.setItem(VISUALIZER_INTENSITY_STORAGE_KEY, nextId);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const cycleVisualizerMode = useCallback((direction: 1 | -1 = 1) => {
    setVisualizerMode((prev) => {
      const idx = VISUALIZER_MODES.findIndex((m) => m.id === prev);
      const safeIdx = idx >= 0 ? idx : 0;
      const next =
        VISUALIZER_MODES[(safeIdx + direction + VISUALIZER_MODES.length) % VISUALIZER_MODES.length]
          ?.id ?? 'mix';
      try {
        window.localStorage.setItem(VISUALIZER_MODE_STORAGE_KEY, next);
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  const handleToggleNativeFullscreen = useCallback(() => {
    const bridge = typeof window !== 'undefined' ? window.ez2listen : undefined;
    if (bridge && typeof bridge.toggleFullscreen === 'function') {
      void bridge.toggleFullscreen().catch(() => {});
      return;
    }

    if (typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement) {
        if (typeof document.exitFullscreen === 'function') {
          void Promise.resolve(document.exitFullscreen()).catch(() => {});
        }
      } else {
        const el = containerRef.current ?? document.documentElement;
        if (el && typeof el.requestFullscreen === 'function') {
          void Promise.resolve(el.requestFullscreen()).catch(() => {});
        }
      }
    } catch {
      // Ignore fullscreen permission errors in headless/test environments
    }
  }, []);

  const handleMetrics = useCallback((metrics: AudioReactiveMetrics) => {
    setIsLiveAudioSync(metrics.isLiveFft);
  }, []);

  const handleActiveMixSceneChange = useCallback((scene: VisualizerSceneId) => {
    setActiveMixScene(scene);
  }, []);

  const scheduleIdleHide = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (pureVisuals || isPlaying) {
      idleTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, TOOLBAR_IDLE_HIDE_MS);
    }
  }, [pureVisuals, isPlaying]);

  const wakeControls = useCallback(() => {
    setControlsVisible(true);
    scheduleIdleHide();
  }, [scheduleIdleHide]);

  // Auto-hide visualizer toolbar on mouse idle; wake immediately on pointer or keyboard activity
  useEffect(() => {
    if (!pureVisuals && !isPlaying) {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      setControlsVisible(true);
      return;
    }

    scheduleIdleHide();

    const handleActivity = () => {
      wakeControls();
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('pointermove', handleActivity);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('pointermove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [pureVisuals, isPlaying, scheduleIdleHide, wakeControls]);

  // Keyboard shortcuts: F native fullscreen, M / Shift+M cycle mode, 1-9 & 0 select mode 1..10, H pure visuals (HUD) toggle
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      wakeControls();

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableElement(event.target)) return;

      const key = event.key.toLowerCase();
      if (key === 'm') {
        event.preventDefault();
        cycleVisualizerMode(event.shiftKey ? -1 : 1);
      } else if (key === 'h') {
        event.preventDefault();
        setPureVisuals((prev) => !prev);
      } else if (key === 'f') {
        event.preventDefault();
        handleToggleNativeFullscreen();
      } else if (!event.shiftKey && key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        const targetMode = VISUALIZER_MODES[idx];
        if (targetMode) {
          event.preventDefault();
          selectVisualizerMode(targetMode.id);
        }
      } else if (!event.shiftKey && key === '0') {
        const targetMode = VISUALIZER_MODES[9];
        if (targetMode) {
          event.preventDefault();
          selectVisualizerMode(targetMode.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cycleVisualizerMode, handleToggleNativeFullscreen, selectVisualizerMode, wakeControls]);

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

  const hideTopBar = pureVisuals && !controlsVisible;
  const hideToolbar = !controlsVisible;

  return (
    <div
      ref={containerRef}
      data-ambient-fullscreen="true"
      data-pure-visuals={pureVisuals ? 'true' : 'false'}
      data-controls-visible={controlsVisible ? 'true' : 'false'}
      onMouseMove={wakeControls}
      className={`relative flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-[#050814] p-6 text-slate-100 select-none sm:p-10 ${
        hideTopBar ? 'cursor-none' : ''
      }`}
    >
      {/* Live 60fps Music-Reactive Fullscreen Canvas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <MusicVisualizerCanvas
          isPlaying={isPlaying}
          mode={visualizerMode}
          intensity={activeIntensity.value}
          accentPrimary={activeStation?.accentPrimary}
          accentSecondary={activeStation?.accentSecondary}
          onMetrics={handleMetrics}
          onActiveMixSceneChange={handleActiveMixSceneChange}
        />
      </div>

      {/* Subtle legibility veil in overlay mode; completely clear in Pure Visuals mode */}
      {!pureVisuals ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(5,8,20,0.18)_0%,rgba(5,8,20,0.52)_100%)] transition-opacity duration-500"
        />
      ) : null}

      {/* Top Bar */}
      <div
        className={`relative z-10 flex w-full flex-wrap items-center justify-between gap-3 transition-opacity duration-500 ${
          hideTopBar ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-slate-950/60 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5 text-sky-300" />
            <span>{activeStation?.name ?? 'EZ2Listen Ambient'}</span>
          </span>

          {isPlaying ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-slate-950/55 px-2.5 py-1 text-[11px] font-medium text-sky-200 backdrop-blur-xl">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              <span>{isLiveAudioSync ? 'Live Audio Sync' : 'Harmonic Motion'}</span>
            </span>
          ) : null}

          {visualizerMode === 'mix' ? (
            <span
              data-testid="active-mix-scene-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-100 backdrop-blur-xl"
            >
              <ActiveMixSceneIcon className="h-3 w-3 text-sky-300" aria-hidden="true" />
              <span>Auto Mix · {activeMixSceneName}</span>
            </span>
          ) : null}

          {stayLabel ? (
            <span
              data-testid="lobby-stay-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200 backdrop-blur-xl"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{stayLabel}</span>
            </span>
          ) : null}

          {lobbySafeOnly ? (
            <span
              data-testid="lobby-safe-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-xl"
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
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-xl transition ${
              lobbySafeOnly
                ? 'border-blue-400/60 bg-blue-500/25 text-blue-100 hover:bg-blue-500/35'
                : 'border-white/15 bg-slate-950/60 text-slate-200 hover:border-blue-400/50 hover:text-white'
            }`}
          >
            {lobbySafeOnly ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
            <span>Lobby-Safe Only (PRO-Free)</span>
          </button>

          <button
            type="button"
            aria-pressed={showQrPill}
            onClick={() => setShowQrPill((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition ${
              showQrPill
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                : 'border-white/15 bg-slate-950/60 text-slate-200 hover:border-blue-400/50 hover:text-white'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{showQrPill ? 'Hide ez2listen.com QR' : 'Show ez2listen.com QR'}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen(false)}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-xl transition hover:border-blue-400/50 hover:text-white"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Fullscreen (F11 / Esc)
          </button>
        </div>
      </div>

      {/* Center Stage (hidden cleanly in Pure Visuals Zen Mode) */}
      {!pureVisuals ? (
        <div
          data-testid="ambient-station-overlay"
          className="relative z-10 grid w-full max-w-5xl items-center gap-8 md:grid-cols-2 md:gap-10"
        >
          <div className="flex flex-col items-center rounded-3xl border border-white/15 bg-slate-950/45 p-6 text-center shadow-2xl shadow-black/40 backdrop-blur-2xl">
            <div className="mb-5 flex h-56 w-56 items-center justify-center overflow-hidden rounded-3xl border border-blue-400/30 bg-slate-900/80 shadow-2xl shadow-blue-950/60 sm:h-60 sm:w-60">
              {artworkUrl ? (
                <img src={artworkUrl} alt={title} className="h-full w-full object-cover" />
              ) : lobbySafeOnly ? (
                <Sparkles className="h-16 w-16 text-blue-400" />
              ) : (
                <Radio className="h-16 w-16 text-blue-400" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm text-blue-200/90 sm:text-base">{artist}</p>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => void toggleLikeCurrent()}
                aria-label="Like track"
                className={`rounded-full p-3 transition ${
                  isLiked
                    ? 'bg-rose-500/25 text-rose-300'
                    : 'border border-white/15 bg-slate-900/70 text-slate-200 hover:border-rose-400/50'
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
                  className="rounded-full border border-white/15 bg-slate-900/70 p-3 text-slate-200 transition hover:border-blue-400/50 hover:text-blue-200"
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
                          : 'border border-white/15 bg-slate-900/70 text-slate-300 hover:border-blue-400/50 hover:text-white'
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
          <div className="flex h-80 flex-col rounded-3xl border border-white/15 bg-slate-950/45 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-sky-300">
              {lobbySafeOnly ? 'Reception Kiosk · PRO-Free Audio' : 'Lyrics & Live Context'}
            </p>
            <div className="flex-1 overflow-y-auto pr-2 text-sm leading-relaxed text-slate-100/90 whitespace-pre-line">
              {lobbySafeOnly
                ? `Lobby-Safe Only mode is locked${stayLabel ? ` for ${stayLabel}` : ''}.\n\nPlayback is strictly restricted to 100% procedural Web Audio soundscapes generated locally in real time — zero third-party recordings and zero public performance licensing (PRO) exposure.`
                : lyricsText ||
                  'Instrumental stream or lyrics not yet available for this track.\n\nEnjoy uninterrupted zero-ad radio with real-time 60fps music-reactive kaleidoscope & aurora visuals.'}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Bottom Area: Spectrum (in overlay mode) + Glassmorphic Visualizer Toolbar */}
      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center gap-3">
        {!pureVisuals ? (
          <div className="w-full max-w-4xl">
            <SpectrumVisualizer
              isPlaying={isPlaying}
              width={860}
              height={56}
              barCount={48}
              className="w-full opacity-90"
            />
          </div>
        ) : null}

        {/* Glassmorphic Visualizer Controls Toolbar */}
        <div
          data-testid="visualizer-toolbar"
          role="toolbar"
          aria-label="Visualizer controls"
          className={`flex w-full max-w-4xl flex-col items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 shadow-2xl shadow-black/50 backdrop-blur-2xl transition-all duration-500 ${
            hideToolbar
              ? 'pointer-events-none translate-y-2 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          {/* Mode Switcher (all 10 modes wrapped cleanly) */}
          <div
            role="group"
            aria-label="Visualizer mode"
            className="flex flex-wrap items-center justify-center gap-1"
          >
            {VISUALIZER_MODES.map((modeMeta, index) => {
              const selected = visualizerMode === modeMeta.id;
              const ModeIcon = VISUALIZER_MODE_ICONS[modeMeta.id] ?? Sparkles;
              const shortcutKey = index < 9 ? String(index + 1) : index === 9 ? '0' : null;
              const titleText = shortcutKey
                ? `${modeMeta.name} (${shortcutKey}) — ${modeMeta.description}`
                : `${modeMeta.name} — ${modeMeta.description}`;
              return (
                <button
                  key={modeMeta.id}
                  type="button"
                  data-mode-id={modeMeta.id}
                  aria-pressed={selected}
                  title={titleText}
                  onClick={() => selectVisualizerMode(modeMeta.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                    selected
                      ? 'bg-gradient-to-r from-indigo-500/90 to-sky-500/90 text-white shadow-md shadow-indigo-500/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ModeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{modeMeta.name}</span>
                </button>
              );
            })}
          </div>

          {/* Secondary Controls Row */}
          <div className="flex w-full flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-2">
            {/* Compact Playback Toggle when in Pure Visuals mode */}
            {pureVisuals ? (
              <>
                <button
                  type="button"
                  onClick={() => void togglePlayPause()}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-white shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  )}
                </button>
                <div className="h-5 w-px bg-white/15" aria-hidden="true" />
              </>
            ) : null}

            {/* Intensity Selector */}
            <div
              role="group"
              aria-label="Visualizer intensity"
              className="flex items-center gap-0.5 rounded-xl border border-white/10 bg-white/5 p-0.5"
            >
              <Gauge className="mx-1.5 h-3.5 w-3.5 text-sky-300/80" aria-hidden="true" />
              {INTENSITY_PRESETS.map((preset) => {
                const selected = intensityId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-intensity-id={preset.id}
                    aria-pressed={selected}
                    onClick={() => selectIntensity(preset.id)}
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition ${
                      selected
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden h-5 w-px bg-white/15 sm:block" aria-hidden="true" />

            {/* Pure Visuals (Zen) Toggle */}
            <button
              type="button"
              data-testid="pure-visuals-toggle"
              aria-pressed={pureVisuals}
              title="Toggle Pure Visuals Zen Mode (H)"
              onClick={() => setPureVisuals((prev) => !prev)}
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                pureVisuals
                  ? 'border-fuchsia-400/60 bg-fuchsia-500/25 text-fuchsia-100 shadow-sm shadow-fuchsia-500/25'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:border-sky-400/50 hover:text-white'
              }`}
            >
              {pureVisuals ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Pure Visuals</span>
            </button>

            {/* Native Fullscreen Toggle (F) */}
            <button
              type="button"
              aria-label="Toggle native fullscreen (F)"
              title="Toggle native fullscreen (F)"
              onClick={handleToggleNativeFullscreen}
              className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-200 transition hover:border-sky-400/50 hover:text-white"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>

            <span className="hidden pl-1 text-[10px] font-medium text-slate-400 lg:inline">
              1-9,0 · M/Shift+M Mode · H Pure · F Fullscreen
            </span>
          </div>
        </div>
      </div>

      {/* Optional Minimal Corner Pill + Client-Side QR (hidden in Pure Visuals Zen Mode) */}
      {!pureVisuals && showQrPill && qrMatrix ? (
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
