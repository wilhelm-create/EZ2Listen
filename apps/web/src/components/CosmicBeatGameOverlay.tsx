'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { VisualizerPalette } from '@ez2listen/core';
import { Play, RotateCcw } from 'lucide-react';
import {
  fetchCosmicLeaderboard,
  startCosmicRun,
  submitCosmicScore,
  type CosmicRunnerBoard,
  type StartCosmicRunResult,
} from '../lib/cosmic-runner-api-client';
import { BeatAnalyzer, type AudioFeatureSource } from '../lib/game/beat-analyzer';
import { getCosmicRunnerCopy } from '../lib/game/cosmic-runner-copy';
import {
  CosmicRunnerEngine,
  getCosmicDailyChallenge,
  getUtcDateKey,
  loadCosmicProgress,
  themeForGenre,
  type CosmicProgress,
  type CosmicRunnerMode,
  type CosmicRunnerSnapshot,
  type CosmicThemeId,
} from '../lib/game/cosmic-runner-engine';
import { useI18n } from '../lib/i18n/context';
import { getWebAudioFrequencyData } from '../lib/web-store';
import { CosmicEndScreen, type CosmicSubmitState } from './cosmic-runner/CosmicEndScreen';
import { CosmicHangarPanel } from './cosmic-runner/CosmicHangarPanel';
import { CosmicHud, type CosmicOverlayPhase } from './cosmic-runner/CosmicHud';
import { CosmicLeaderboardPanel } from './cosmic-runner/CosmicLeaderboardPanel';
import {
  CosmicModeSelect,
  type DailyLeaderboardPreview,
} from './cosmic-runner/CosmicModeSelect';

export interface CosmicBeatGameOverlayProps {
  open: boolean;
  onClose: () => void;
  palette: VisualizerPalette;
  isPlaying: boolean;
  onTogglePlayPause: () => void;
  trackTitle?: string | null;
  trackSubtitle?: string | null;
  stationGenre?: string | null;
}

type ActivePanel = 'hangar' | 'leaderboard' | null;

interface ActiveRunContext {
  runSeq: number;
  mode: CosmicRunnerMode;
  tokenPromise: Promise<StartCosmicRunResult>;
}

const COUNTDOWN_TOTAL_SEC = 1.95; // 3 (0.55s) -> 2 (0.55s) -> 1 (0.55s) -> GO! (0.3s)
const HUD_THROTTLE_MS = 100; // <= 10 React HUD state updates/s

function formatCountdownLabel(remainingSec: number, goLabel: string): string {
  if (remainingSec > 1.4) return '3';
  if (remainingSec > 0.85) return '2';
  if (remainingSec > 0.3) return '1';
  return goLabel;
}

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const hasTouchPoints =
    typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;
  const hasTouchEvent = 'ontouchstart' in window;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return hasTouchPoints || hasTouchEvent || coarsePointer;
}

export function CosmicBeatGameOverlay({
  open,
  onClose,
  palette,
  isPlaying,
  onTogglePlayPause,
  trackTitle = null,
  trackSubtitle = null,
  stationGenre = null,
}: CosmicBeatGameOverlayProps): React.ReactElement | null {
  const { locale } = useI18n();
  const copy = useMemo(() => getCosmicRunnerCopy(locale), [locale]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CosmicRunnerEngine | null>(null);
  const analyzerRef = useRef<BeatAnalyzer<AudioFeatureSource> | null>(null);

  if (!engineRef.current) {
    engineRef.current = new CosmicRunnerEngine();
  }
  if (!analyzerRef.current) {
    analyzerRef.current = new BeatAnalyzer({ forceSynthetic: false });
  }

  const [uiPhase, setUiPhase] = useState<CosmicOverlayPhase>('start');
  const [selectedMode, setSelectedMode] = useState<CosmicRunnerMode>('classic');
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [leaderboardBoard, setLeaderboardBoard] = useState<CosmicRunnerBoard>('weekly');
  const [countdownText, setCountdownText] = useState<string>('3');
  const [signalSource, setSignalSource] = useState<AudioFeatureSource>('synthetic');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchDevice());
  const [beatPulse, setBeatPulse] = useState(false);
  const [utcDateKey, setUtcDateKey] = useState<string>(() => getUtcDateKey());
  const [progress, setProgress] = useState<CosmicProgress>(() => loadCosmicProgress());
  const [snapshot, setSnapshot] = useState<CosmicRunnerSnapshot>(() =>
    engineRef.current!.getSnapshot(),
  );
  const [perfectStreak, setPerfectStreak] = useState(0);
  const [perfectFlashVisible, setPerfectFlashVisible] = useState(false);
  const [bossOutcomeBanner, setBossOutcomeBanner] = useState<'defeated' | 'escaped' | null>(null);
  const [submitState, setSubmitState] = useState<CosmicSubmitState>({ status: 'idle' });
  const [notEnrolledFromApi, setNotEnrolledFromApi] = useState(false);
  const [dailyPreview, setDailyPreview] = useState<DailyLeaderboardPreview>({
    loading: false,
    topScore: null,
    myRank: null,
  });

  const stationThemeId = useMemo(() => themeForGenre(stationGenre), [stationGenre]);
  const dailyChallenge = useMemo(() => getCosmicDailyChallenge(utcDateKey), [utcDateKey]);
  const activeThemeId: CosmicThemeId =
    selectedMode === 'daily' ? dailyChallenge.profile : stationThemeId;

  const phaseRef = useRef<CosmicOverlayPhase>('start');
  const activePanelRef = useRef<ActivePanel>(null);
  const selectedModeRef = useRef<CosmicRunnerMode>('classic');
  const activeThemeRef = useRef<CosmicThemeId>(activeThemeId);
  const progressRef = useRef<CosmicProgress>(progress);
  const isPlayingRef = useRef(isPlaying);
  const paletteRef = useRef(palette);
  const reducedMotionRef = useRef(reducedMotion);
  const isTouchDeviceRef = useRef(isTouchDevice);
  const copyGoLabelRef = useRef(copy.goLabel);
  const containerHeightRef = useRef(600);

  // Input refs
  const keyThrustRef = useRef(false);
  const keyFireRef = useRef(false);
  const fireQueuedRef = useRef(false);
  const fireButtonHeldRef = useRef(false);
  const thrustPointerIdsRef = useRef<Set<number>>(new Set());
  const firePointerIdsRef = useRef<Set<number>>(new Set());

  // Timing & run tracking refs
  const countdownRemainingRef = useRef(0);
  const runSeqRef = useRef(0);
  const activeRunRef = useRef<ActiveRunContext | null>(null);
  const perfectStreakRef = useRef(0);
  const perfectFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bossBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (perfectFlashTimerRef.current) clearTimeout(perfectFlashTimerRef.current);
      if (bossBannerTimerRef.current) clearTimeout(bossBannerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    paletteRef.current = palette;
    engineRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    isTouchDeviceRef.current = isTouchDevice;
  }, [isTouchDevice]);

  useEffect(() => {
    copyGoLabelRef.current = copy.goLabel;
  }, [copy.goLabel]);

  useEffect(() => {
    activePanelRef.current = activePanel;
  }, [activePanel]);

  useEffect(() => {
    selectedModeRef.current = selectedMode;
  }, [selectedMode]);

  useEffect(() => {
    activeThemeRef.current = activeThemeId;
    engineRef.current?.setTheme(activeThemeId);
  }, [activeThemeId]);

  useEffect(() => {
    progressRef.current = progress;
    engineRef.current?.setCosmetics({
      shipId: progress.selectedShip,
      pilotId: progress.selectedPilot,
    });
  }, [progress]);

  const clearInputs = useCallback(() => {
    keyThrustRef.current = false;
    keyFireRef.current = false;
    fireQueuedRef.current = false;
    fireButtonHeldRef.current = false;
    thrustPointerIdsRef.current.clear();
    firePointerIdsRef.current.clear();
  }, []);

  const setPhase = useCallback(
    (next: CosmicOverlayPhase) => {
      phaseRef.current = next;
      setUiPhase(next);
      if (next !== 'playing' && next !== 'countdown') {
        clearInputs();
      }
    },
    [clearInputs],
  );

  const triggerPerfectFlash = useCallback(() => {
    if (perfectFlashTimerRef.current) {
      clearTimeout(perfectFlashTimerRef.current);
    }
    setPerfectFlashVisible(true);
    perfectFlashTimerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setPerfectFlashVisible(false);
      }
    }, 650);
  }, []);

  const triggerBossBanner = useCallback((kind: 'defeated' | 'escaped') => {
    if (bossBannerTimerRef.current) {
      clearTimeout(bossBannerTimerRef.current);
    }
    setBossOutcomeBanner(kind);
    bossBannerTimerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setBossOutcomeBanner(null);
      }
    }, kind === 'defeated' ? 2600 : 2200);
  }, []);

  const configureModePreview = useCallback(
    (mode: CosmicRunnerMode, dateKeyOverride?: string) => {
      const engine = engineRef.current;
      const analyzer = analyzerRef.current;
      if (!engine || !analyzer) return;

      const dateKey = dateKeyOverride ?? getUtcDateKey();
      const daily = getCosmicDailyChallenge(dateKey);
      const themeId = mode === 'daily' ? daily.profile : stationThemeId;

      if (mode === 'daily') {
        analyzer.setSyntheticSource(
          {
            seed: daily.seed,
            bpm: daily.bpm,
            profile: daily.profile,
            source: 'daily',
          },
          true,
        );
        analyzer.reset();
        setSignalSource('daily');
      } else {
        analyzer.setSyntheticSource(null, false);
        analyzer.reset();
        setSignalSource(isPlayingRef.current ? 'live' : 'synthetic');
      }

      engine.configure({
        mode,
        themeId,
        dateKey,
        shipId: progressRef.current.selectedShip,
        pilotId: progressRef.current.selectedPilot,
      });
      setSnapshot(engine.getSnapshot());
    },
    [stationThemeId],
  );

  const handleSelectMode = useCallback(
    (mode: CosmicRunnerMode) => {
      selectedModeRef.current = mode;
      setSelectedMode(mode);
      if (phaseRef.current === 'start') {
        configureModePreview(mode);
      }
    },
    [configureModePreview],
  );

  const submitScoreForRun = useCallback(
    async (finalSnap: CosmicRunnerSnapshot, runCtx: ActiveRunContext | null) => {
      if (!finalSnap.leaderboardEligible) {
        setSubmitState({ status: 'idle' });
        return;
      }

      if (!runCtx) {
        setSubmitState({ status: 'offline' });
        return;
      }

      setSubmitState({ status: 'submitting' });

      const tokenRes = await runCtx.tokenPromise;
      if (!mountedRef.current || runSeqRef.current !== runCtx.runSeq) return;

      if (!tokenRes.ok) {
        setSubmitState({ status: 'offline', reason: tokenRes.reason });
        return;
      }

      if (!tokenRes.eligible) {
        if (tokenRes.reason === 'not_enrolled') {
          setNotEnrolledFromApi(true);
        }
        setSubmitState({ status: 'ineligible', reason: tokenRes.reason });
        return;
      }

      const submitRes = await submitCosmicScore(tokenRes.token, {
        score: finalSnap.score,
        distance: finalSnap.distance,
        elapsedSec: finalSnap.elapsedSec,
        orbs: finalSnap.orbs,
        maxCombo: finalSnap.maxCombo,
        bossesDefeated: finalSnap.bossesDefeated,
        perfectShots: finalSnap.perfectShots,
        ufosDestroyed: finalSnap.ufosDestroyed,
        shipId: finalSnap.shipId,
        pilotId: finalSnap.pilotId,
      });

      if (!mountedRef.current || runSeqRef.current !== runCtx.runSeq) return;

      if (submitRes.accepted) {
        setSubmitState({ status: 'accepted', boards: submitRes.boards });
      } else {
        if (submitRes.reason === 'not_enrolled') {
          setNotEnrolledFromApi(true);
        }
        if (submitRes.reason === 'network') {
          setSubmitState({ status: 'offline', reason: submitRes.reason });
        } else {
          setSubmitState({
            status: 'rejected',
            reason: submitRes.reason,
            error: submitRes.error,
          });
        }
      }
    },
    [],
  );

  const handleRunGameOver = useCallback(
    (finalSnap: CosmicRunnerSnapshot) => {
      const engine = engineRef.current;
      if (engine) {
        const updatedProgress = engine.finishRun();
        setProgress(updatedProgress);
      }
      setPhase('gameover');
      void submitScoreForRun(finalSnap, activeRunRef.current);
    },
    [setPhase, submitScoreForRun],
  );

  const handleExitZen = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const updatedProgress = engine.finishRun();
    setProgress(updatedProgress);
    setSnapshot(engine.getSnapshot());
    setSubmitState({ status: 'idle' });
    setPhase('zen_summary');
  }, [setPhase]);

  const handleOverlayClose = useCallback(() => {
    const engine = engineRef.current;
    const phase = phaseRef.current;
    if (
      engine &&
      engine.getSnapshot().zen &&
      (phase === 'playing' || phase === 'paused' || phase === 'countdown')
    ) {
      const updated = engine.finishRun();
      setProgress(updated);
    }
    onClose();
  }, [onClose]);

  const startMission = useCallback(
    (modeOverride?: CosmicRunnerMode) => {
      const engine = engineRef.current;
      const analyzer = analyzerRef.current;
      if (!engine || !analyzer) return;

      const modeToRun = modeOverride ?? selectedModeRef.current;
      setSelectedMode(modeToRun);
      setActivePanel(null);

      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      const dateKey = getUtcDateKey();
      setUtcDateKey(dateKey);
      const daily = modeToRun === 'daily' ? getCosmicDailyChallenge(dateKey) : null;
      const seed = daily ? daily.seed : (Date.now() >>> 0);
      const themeId = daily ? daily.profile : stationThemeId;

      if (daily) {
        analyzer.setSyntheticSource(
          {
            seed: daily.seed,
            bpm: daily.bpm,
            profile: daily.profile,
            source: 'daily',
          },
          true,
        );
        analyzer.reset();
        setSignalSource('daily');
      } else {
        analyzer.setSyntheticSource(null, false);
        analyzer.reset();
        setSignalSource(isPlayingRef.current ? 'live' : 'synthetic');
      }

      const currentProgress = progressRef.current;
      engine.reset(seed, {
        mode: modeToRun,
        shipId: currentProgress.selectedShip,
        pilotId: currentProgress.selectedPilot,
        themeId,
        dateKey,
      });
      engine.setPalette(paletteRef.current);
      engine.setReducedMotion(reducedMotionRef.current);

      const runSeq = ++runSeqRef.current;
      const tokenPromise = startCosmicRun(modeToRun);
      tokenPromise
        .then((res) => {
          if (mountedRef.current && runSeqRef.current === runSeq && res.ok && !res.eligible) {
            if (res.reason === 'not_enrolled') {
              setNotEnrolledFromApi(true);
            }
          }
        })
        .catch(() => {
          // Non-blocking: run continues as unranked
        });

      activeRunRef.current = {
        runSeq,
        mode: modeToRun,
        tokenPromise,
      };

      clearInputs();
      perfectStreakRef.current = 0;
      setPerfectStreak(0);
      setPerfectFlashVisible(false);
      setBossOutcomeBanner(null);
      setBeatPulse(false);
      setSubmitState({ status: 'idle' });

      countdownRemainingRef.current = COUNTDOWN_TOTAL_SEC;
      setCountdownText('3');
      setSnapshot(engine.getSnapshot());
      setPhase('countdown');
    },
    [clearInputs, setPhase, stationThemeId],
  );

  const returnToModeSelect = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      const dateKey = getUtcDateKey();
      setUtcDateKey(dateKey);
      const mode = selectedModeRef.current;
      const daily = mode === 'daily' ? getCosmicDailyChallenge(dateKey) : null;
      engine.reset(daily ? daily.seed : undefined, {
        mode,
        shipId: progressRef.current.selectedShip,
        pilotId: progressRef.current.selectedPilot,
        themeId: daily ? daily.profile : stationThemeId,
        dateKey,
      });
      configureModePreview(mode, dateKey);
    }
    setSubmitState({ status: 'idle' });
    setPerfectStreak(0);
    setBossOutcomeBanner(null);
    setPhase('start');
  }, [configureModePreview, setPhase, stationThemeId]);

  const togglePause = useCallback(() => {
    const current = phaseRef.current;
    if (current === 'playing' || current === 'countdown') {
      setPhase('paused');
    } else if (current === 'paused') {
      if (countdownRemainingRef.current > 0) {
        setPhase('countdown');
      } else {
        setPhase('playing');
      }
    }
  }, [setPhase]);

  // Reset to start screen and fetch daily leaderboard preview whenever overlay opens
  useEffect(() => {
    if (!open) return;

    const freshProgress = loadCosmicProgress();
    setProgress(freshProgress);
    progressRef.current = freshProgress;

    const today = getUtcDateKey();
    setUtcDateKey(today);
    setSelectedMode('classic');
    selectedModeRef.current = 'classic';
    setActivePanel(null);
    setSubmitState({ status: 'idle' });
    setPerfectStreak(0);
    perfectStreakRef.current = 0;
    setPerfectFlashVisible(false);
    setBossOutcomeBanner(null);
    setBeatPulse(false);
    countdownRemainingRef.current = 0;
    clearInputs();

    const engine = engineRef.current;
    const analyzer = analyzerRef.current;
    if (engine && analyzer) {
      analyzer.setSyntheticSource(null, false);
      analyzer.reset();
      engine.reset(undefined, {
        mode: 'classic',
        shipId: freshProgress.selectedShip,
        pilotId: freshProgress.selectedPilot,
        themeId: stationThemeId,
        dateKey: today,
      });
      engine.setPalette(paletteRef.current);
      engine.setReducedMotion(reducedMotionRef.current);
      setSnapshot(engine.getSnapshot());
    }
    setSignalSource(isPlayingRef.current ? 'live' : 'synthetic');
    setPhase('start');

    const controller = new AbortController();
    setDailyPreview((prev) => ({ ...prev, loading: true }));
    void fetchCosmicLeaderboard('daily', {
      limit: 1,
      date: today,
      signal: controller.signal,
    }).then((res) => {
      if (controller.signal.aborted || !mountedRef.current) return;
      if (res.ok && res.configured) {
        setDailyPreview({
          loading: false,
          topScore: res.entries[0]?.score ?? null,
          myRank: res.me?.rank ?? null,
        });
      } else {
        setDailyPreview({ loading: false, topScore: null, myRank: null });
      }
    });

    return () => {
      controller.abort();
    };
  }, [clearInputs, open, setPhase, stationThemeId]);

  // Update preview theme when stationGenre changes on start screen
  useEffect(() => {
    if (!open || uiPhase !== 'start') return;
    if (selectedMode !== 'daily') {
      engineRef.current?.setTheme(stationThemeId);
    }
  }, [open, uiPhase, selectedMode, stationThemeId]);

  // Track prefers-reduced-motion & coarse pointer
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = (): void => setReducedMotion(motionMq.matches);
    syncMotion();

    const pointerMq = window.matchMedia('(pointer: coarse)');
    const syncPointer = (): void => {
      setIsTouchDevice(detectTouchDevice());
    };
    syncPointer();

    if (typeof motionMq.addEventListener === 'function') {
      motionMq.addEventListener('change', syncMotion);
    }
    if (typeof pointerMq.addEventListener === 'function') {
      pointerMq.addEventListener('change', syncPointer);
    }
    return () => {
      if (typeof motionMq.removeEventListener === 'function') {
        motionMq.removeEventListener('change', syncMotion);
      }
      if (typeof pointerMq.removeEventListener === 'function') {
        pointerMq.removeEventListener('change', syncPointer);
      }
    };
  }, []);

  // Lock body scroll while open
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Keyboard controls (isolated from underlying visualizer)
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key;
      const lower = key.toLowerCase();
      const phase = phaseRef.current;

      if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (activePanelRef.current !== null) {
          setActivePanel(null);
          return;
        }
        if (phase === 'playing' || phase === 'countdown') {
          setPhase('paused');
        } else {
          handleOverlayClose();
        }
        return;
      }

      if (activePanelRef.current !== null) {
        return;
      }

      if (lower === 'p') {
        if (phase === 'playing' || phase === 'countdown' || phase === 'paused') {
          event.preventDefault();
          event.stopPropagation();
          togglePause();
        }
        return;
      }

      if (key === 'Enter') {
        if (event.target instanceof HTMLButtonElement) {
          event.stopPropagation();
          return;
        }
        if (phase === 'playing') {
          event.preventDefault();
          event.stopPropagation();
          keyFireRef.current = true;
          fireQueuedRef.current = true;
          return;
        }
        if (phase === 'start' || phase === 'gameover' || phase === 'zen_summary') {
          event.preventDefault();
          event.stopPropagation();
          startMission();
          return;
        }
        if (phase === 'paused') {
          event.preventDefault();
          event.stopPropagation();
          togglePause();
          return;
        }
      }

      if (lower === 'f' || lower === 'j' || lower === 'x') {
        event.preventDefault();
        event.stopPropagation();
        if (phase === 'playing') {
          keyFireRef.current = true;
          fireQueuedRef.current = true;
        }
        return;
      }

      const isThrustKey =
        key === ' ' || event.code === 'Space' || key === 'ArrowUp' || lower === 'w';
      if (isThrustKey) {
        event.preventDefault();
        event.stopPropagation();
        if (phase === 'playing' || phase === 'countdown') {
          keyThrustRef.current = true;
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      const key = event.key;
      const lower = key.toLowerCase();
      if (key === ' ' || event.code === 'Space' || key === 'ArrowUp' || lower === 'w') {
        keyThrustRef.current = false;
      } else if (lower === 'f' || lower === 'j' || lower === 'x' || key === 'Enter') {
        keyFireRef.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearInputs);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearInputs);
    };
  }, [clearInputs, handleOverlayClose, open, setPhase, startMission, togglePause]);

  // High-DPI Canvas sizing, visibility auto-pause, and rAF loop (runs only while open)
  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const engine = engineRef.current;
    const analyzer = analyzerRef.current;
    if (!canvas || !container || !engine || !analyzer) return;

    let cssWidth = Math.max(1, container.clientWidth || window.innerWidth || 1280);
    let cssHeight = Math.max(1, container.clientHeight || window.innerHeight || 720);
    containerHeightRef.current = cssHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncCanvasSize = (): void => {
      const rect = container.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
      cssHeight = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
      containerHeightRef.current = cssHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);

      const pixelWidth = Math.max(1, Math.floor(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.floor(cssHeight * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      engine.resize(cssWidth, cssHeight);
    };

    syncCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
      });
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', syncCanvasSize);

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    let rafId = 0;
    let disposed = false;
    let lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let elapsedSec = 0;
    let lastHudSyncAt = 0;
    let lastSnapshot = engine.getSnapshot();
    let lastSource: AudioFeatureSource | null = null;
    let lastCountdownLabel = '3';

    let prevShotsFired = lastSnapshot.shotsFired;
    let prevPerfectShots = lastSnapshot.perfectShots;
    let prevBossesDefeated = lastSnapshot.bossesDefeated;
    let prevLastEvent = lastSnapshot.lastEvent ?? null;

    let lastBeatSec = -10;
    let beatIntervalSec = 60 / 118;
    let nextPredictedBeatSec = Number.POSITIVE_INFINITY;
    let beatPulseUntilSec = -10;
    let lastBeatPulseState = false;

    const isHidden = (): boolean =>
      typeof document !== 'undefined' && Boolean(document.hidden);

    const handleVisibilityChange = (): void => {
      if (isHidden()) {
        clearInputs();
        if (phaseRef.current === 'playing' || phaseRef.current === 'countdown') {
          setPhase('paused');
        }
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!disposed && rafId === 0) {
        lastTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (timestamp: number): void => {
      rafId = 0;
      if (disposed || isHidden()) return;

      const rawDt = (timestamp - lastTimestamp) / 1000;
      const dtSec = Number.isFinite(rawDt) ? Math.min(1 / 20, Math.max(0.001, rawDt)) : 1 / 60;
      lastTimestamp = timestamp;
      elapsedSec += dtSec;

      const phase = phaseRef.current;

      const rawBins = isPlayingRef.current ? getWebAudioFrequencyData() : null;
      const features = analyzer.analyze(rawBins, dtSec);

      if (features.source !== lastSource) {
        lastSource = features.source;
        setSignalSource(features.source);
      }

      if (features.isBeat) {
        const diff = elapsedSec - lastBeatSec;
        if (lastBeatSec > 0 && diff >= 0.22 && diff <= 1.5) {
          beatIntervalSec = beatIntervalSec * 0.65 + diff * 0.35;
        }
        lastBeatSec = elapsedSec;
        nextPredictedBeatSec = elapsedSec + beatIntervalSec;
        beatPulseUntilSec = elapsedSec + 0.14;
      } else if (elapsedSec >= nextPredictedBeatSec - 0.05 && lastBeatSec > 0) {
        beatPulseUntilSec = elapsedSec + 0.14;
        nextPredictedBeatSec += beatIntervalSec;
      }

      const pulseNow =
        phase === 'playing' &&
        isTouchDeviceRef.current &&
        !reducedMotionRef.current &&
        elapsedSec <= beatPulseUntilSec;
      if (pulseNow !== lastBeatPulseState) {
        lastBeatPulseState = pulseNow;
        setBeatPulse(pulseNow);
      }

      if (phase === 'countdown') {
        countdownRemainingRef.current -= dtSec;
        const label = formatCountdownLabel(
          countdownRemainingRef.current,
          copyGoLabelRef.current,
        );
        if (label !== lastCountdownLabel) {
          lastCountdownLabel = label;
          setCountdownText(label);
        }
        engine.update(dtSec, { thrust: false, fire: false }, features);

        if (countdownRemainingRef.current <= 0) {
          engine.start();
          setPhase('playing');
          const startedSnap = engine.getSnapshot();
          lastSnapshot = startedSnap;
          prevShotsFired = startedSnap.shotsFired;
          prevPerfectShots = startedSnap.perfectShots;
          prevBossesDefeated = startedSnap.bossesDefeated;
          prevLastEvent = startedSnap.lastEvent ?? null;
          setSnapshot(startedSnap);
        }
      } else if (phase === 'playing') {
        const thrust = keyThrustRef.current || thrustPointerIdsRef.current.size > 0;
        const fire =
          fireQueuedRef.current ||
          keyFireRef.current ||
          firePointerIdsRef.current.size > 0 ||
          fireButtonHeldRef.current;
        fireQueuedRef.current = false;

        engine.update(dtSec, { thrust, fire }, features);
        const nextSnap = engine.getSnapshot();

        if (nextSnap.perfectShots > prevPerfectShots) {
          perfectStreakRef.current += nextSnap.perfectShots - prevPerfectShots;
          setPerfectStreak(perfectStreakRef.current);
          triggerPerfectFlash();
        } else if (nextSnap.shotsFired > prevShotsFired && !nextSnap.lastShotPerfect) {
          perfectStreakRef.current = 0;
          setPerfectStreak(0);
        }

        if (
          nextSnap.bossesDefeated > prevBossesDefeated ||
          (nextSnap.lastEvent === 'boss_defeated' && prevLastEvent !== 'boss_defeated')
        ) {
          triggerBossBanner('defeated');
        } else if (
          nextSnap.lastEvent === 'boss_escaped' &&
          prevLastEvent !== 'boss_escaped'
        ) {
          triggerBossBanner('escaped');
        }

        prevShotsFired = nextSnap.shotsFired;
        prevPerfectShots = nextSnap.perfectShots;
        prevBossesDefeated = nextSnap.bossesDefeated;
        prevLastEvent = nextSnap.lastEvent ?? null;

        const discreteChanged =
          nextSnap.state !== lastSnapshot.state ||
          nextSnap.lives !== lastSnapshot.lives ||
          nextSnap.combo !== lastSnapshot.combo ||
          nextSnap.orbs !== lastSnapshot.orbs ||
          nextSnap.shield !== lastSnapshot.shield ||
          nextSnap.slowmo !== lastSnapshot.slowmo ||
          nextSnap.hyperdrive !== lastSnapshot.hyperdrive ||
          nextSnap.bossIncoming !== lastSnapshot.bossIncoming ||
          Boolean(nextSnap.boss?.active) !== Boolean(lastSnapshot.boss?.active) ||
          nextSnap.boss?.phase !== lastSnapshot.boss?.phase ||
          nextSnap.bossesDefeated !== lastSnapshot.bossesDefeated ||
          nextSnap.perfectShots !== lastSnapshot.perfectShots;

        if (nextSnap.state === 'gameover') {
          lastSnapshot = nextSnap;
          setSnapshot(nextSnap);
          handleRunGameOver(nextSnap);
        } else if (discreteChanged || timestamp - lastHudSyncAt >= HUD_THROTTLE_MS) {
          lastHudSyncAt = timestamp;
          lastSnapshot = nextSnap;
          setSnapshot(nextSnap);
        }
      } else if (phase === 'start' || phase === 'gameover' || phase === 'zen_summary') {
        engine.update(dtSec, { thrust: false, fire: false }, features);
      }

      if (ctx) {
        if (typeof ctx.setTransform === 'function') {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        engine.render(ctx, cssWidth, cssHeight, elapsedSec, {
          palette: paletteRef.current,
          reducedMotion: reducedMotionRef.current,
          themeId: activeThemeRef.current,
          shipId: progressRef.current.selectedShip,
          pilotId: progressRef.current.selectedPilot,
        });
      }

      if (!disposed && !isHidden()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!isHidden()) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [clearInputs, handleRunGameOver, open, setPhase, triggerBossBanner, triggerPerfectFlash]);

  if (!open) return null;

  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>): void => {
    if (uiPhase !== 'playing' && uiPhase !== 'countdown') return;
    if (event.pointerType === 'touch') {
      setIsTouchDevice(true);
    }
    event.preventDefault();

    if (event.button === 2) {
      if (uiPhase === 'playing') {
        firePointerIdsRef.current.add(event.pointerId);
        fireQueuedRef.current = true;
      }
    } else if (thrustPointerIdsRef.current.size === 0) {
      thrustPointerIdsRef.current.add(event.pointerId);
    } else if (uiPhase === 'playing') {
      firePointerIdsRef.current.add(event.pointerId);
      fireQueuedRef.current = true;
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events in tests
    }
  };

  const handleCanvasPointerRelease = (event: React.PointerEvent<HTMLCanvasElement>): void => {
    thrustPointerIdsRef.current.delete(event.pointerId);
    firePointerIdsRef.current.delete(event.pointerId);
  };

  const handleFireButtonPointerDown = (event: React.PointerEvent<HTMLButtonElement>): void => {
    fireButtonHeldRef.current = true;
    fireQueuedRef.current = true;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events in tests
    }
  };

  const handleFireButtonPointerUp = (): void => {
    fireButtonHeldRef.current = false;
  };

  const shipYPercent =
    containerHeightRef.current > 0
      ? (snapshot.shipY / containerHeightRef.current) * 100
      : 50;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogAria}
      data-testid="cosmic-game-overlay"
      data-phase={uiPhase}
      data-mode={selectedMode}
      className="fixed inset-0 z-[60] overflow-hidden bg-[#040714] text-white select-none"
    >
      {/* Full-bleed Game Canvas */}
      <canvas
        ref={canvasRef}
        aria-label={copy.canvasAria}
        data-testid="cosmic-game-canvas"
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={handleCanvasPointerRelease}
        onPointerCancel={handleCanvasPointerRelease}
        onLostPointerCapture={handleCanvasPointerRelease}
        onContextMenu={(e) => {
          if (uiPhase === 'playing' || uiPhase === 'countdown') {
            e.preventDefault();
          }
        }}
        style={{ touchAction: 'none' }}
        className="block h-full w-full touch-none"
      />

      {/* Top HUD + Boss HUD + Perfect Flash + Touch Fire Button */}
      <CosmicHud
        copy={copy}
        uiPhase={uiPhase}
        snapshot={snapshot}
        signalSource={signalSource}
        isPlaying={isPlaying}
        reducedMotion={reducedMotion}
        trackTitle={trackTitle}
        trackSubtitle={trackSubtitle}
        perfectStreak={perfectStreak}
        perfectFlashVisible={perfectFlashVisible}
        shipYPercent={shipYPercent}
        bossOutcomeBanner={bossOutcomeBanner}
        showTouchFire={isTouchDevice}
        beatPulse={beatPulse}
        onTogglePause={togglePause}
        onExitZen={handleExitZen}
        onTogglePlayPause={onTogglePlayPause}
        onClose={handleOverlayClose}
        onFirePointerDown={handleFireButtonPointerDown}
        onFirePointerUp={handleFireButtonPointerUp}
      />

      {/* Start Screen */}
      {uiPhase === 'start' ? (
        <CosmicModeSelect
          copy={copy}
          selectedMode={selectedMode}
          onSelectMode={handleSelectMode}
          onStart={(mode) => startMission(mode)}
          onOpenHangar={() => setActivePanel('hangar')}
          onOpenLeaderboard={() => {
            setLeaderboardBoard(selectedMode === 'daily' ? 'daily' : 'weekly');
            setActivePanel('leaderboard');
          }}
          onClose={handleOverlayClose}
          onTogglePlayPause={onTogglePlayPause}
          isPlaying={isPlaying}
          signalSource={signalSource}
          activeThemeId={activeThemeId}
          dailyChallenge={dailyChallenge}
          dailyPreview={dailyPreview}
          progress={progress}
          bestScore={snapshot.best ?? 0}
        />
      ) : null}

      {/* Countdown */}
      {uiPhase === 'countdown' ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div
            data-testid="cosmic-game-countdown"
            className="rounded-3xl border border-cyan-400/30 bg-[#0a1024]/55 px-10 py-6 backdrop-blur-xl shadow-[0_0_40px_rgba(34,211,238,0.3)]"
          >
            <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-400 bg-clip-text text-6xl font-black tracking-wider text-transparent sm:text-7xl">
              {countdownText}
            </span>
          </div>
        </div>
      ) : null}

      {/* Paused Modal */}
      {uiPhase === 'paused' ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0a1024]/85 p-6 text-center backdrop-blur-2xl shadow-2xl sm:p-7">
            <h2 className="text-2xl font-extrabold text-white">{copy.pausedTitle}</h2>
            <p className="mt-2 text-sm text-slate-300/85">{copy.pausedHint}</p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{copy.resumeButton}</span>
              </button>

              <button
                type="button"
                onClick={() => startMission(selectedMode)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{copy.restartButton}</span>
              </button>

              {snapshot.zen ? (
                <button
                  type="button"
                  onClick={handleExitZen}
                  className="inline-flex items-center justify-center rounded-full border border-teal-400/40 bg-teal-500/20 px-5 py-2.5 text-sm font-bold text-teal-100 transition hover:bg-teal-500/35 focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  {copy.exitZenButton}
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleOverlayClose}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {copy.backToVisualsButton}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Game Over / Zen Summary */}
      {uiPhase === 'gameover' || uiPhase === 'zen_summary' ? (
        <CosmicEndScreen
          variant={uiPhase === 'zen_summary' ? 'zen_summary' : 'gameover'}
          copy={copy}
          snapshot={snapshot}
          progress={progress}
          submitState={submitState}
          reducedMotion={reducedMotion}
          onPlayAgain={() => startMission(selectedMode)}
          onBackToMenu={returnToModeSelect}
          onOpenLeaderboard={() => {
            setLeaderboardBoard(selectedMode === 'daily' ? 'daily' : 'weekly');
            setActivePanel('leaderboard');
          }}
          onOpenHangar={() => setActivePanel('hangar')}
          onClose={handleOverlayClose}
        />
      ) : null}

      {/* Hangar Panel */}
      <CosmicHangarPanel
        open={activePanel === 'hangar'}
        copy={copy}
        progress={progress}
        activeThemeId={activeThemeId}
        palette={palette}
        reducedMotion={reducedMotion}
        onProgressChange={(next) => {
          progressRef.current = next;
          setProgress(next);
          engineRef.current?.setCosmetics({
            shipId: next.selectedShip,
            pilotId: next.selectedPilot,
          });
        }}
        onClose={() => setActivePanel(null)}
      />

      {/* Global Leaderboard Panel */}
      <CosmicLeaderboardPanel
        open={activePanel === 'leaderboard'}
        initialBoard={leaderboardBoard}
        copy={copy}
        reducedMotion={reducedMotion}
        notEnrolled={notEnrolledFromApi}
        onClose={() => setActivePanel(null)}
      />
    </div>
  );
}
