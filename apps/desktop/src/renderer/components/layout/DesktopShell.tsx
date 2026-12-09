import { useEffect, useMemo } from 'react';
import {
  Compass,
  Heart,
  Layers,
  Minus,
  PictureInPicture2,
  Pin,
  Play,
  Radio,
  Search,
  Settings,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import '../../styles/globals.css';
import { usePlayerStore, type DesktopView } from '../../store/use-player-store';
import { PlayerBar } from '../player/PlayerBar';
import { EqPanel } from '../player/EqPanel';
import { ShareModal } from '../modals/ShareModal';
import { CommandPalette } from '../modals/CommandPalette';
import { WorldDirectoryView } from '../../views/WorldDirectoryView';
import { MultiSourcesView } from '../../views/MultiSourcesView';
import { LikedSongsView } from '../../views/LikedSongsView';
import { MiniPlayerView } from '../../views/MiniPlayerView';
import { AmbientFullscreenView } from '../../views/AmbientFullscreenView';
import { SettingsView } from '../../views/SettingsView';

const NAV_ITEMS: ReadonlyArray<{
  id: DesktopView;
  label: string;
  icon: typeof Compass;
}> = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'directory', label: 'Hi-Res & World', icon: Sparkles },
  { id: 'sources', label: 'Zero-Ad Sources', icon: Layers },
  { id: 'liked', label: 'Liked Songs', icon: Heart },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function DiscoverHomeView() {
  const stations = usePlayerStore((s) => s.stations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const blockedAdsTotal = usePlayerStore((s) => s.blockedAdsTotal);
  const playStation = usePlayerStore((s) => s.playStation);
  const pinStation = usePlayerStore((s) => s.pinStation);
  const unpinStation = usePlayerStore((s) => s.unpinStation);
  const setView = usePlayerStore((s) => s.setView);

  const pinnedIds = useMemo(
    () => new Set(pinnedStations.map((p) => p.station.id)),
    [pinnedStations]
  );

  const soundscapes = useMemo(
    () => stations.filter((s) => s.providerId === 'soundscape'),
    [stations]
  );

  const featuredRadio = useMemo(
    () => stations.filter((s) => s.providerId !== 'soundscape').slice(0, 8),
    [stations]
  );

  return (
    <section className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      {/* Hero Banner */}
      <div className="mica-panel relative overflow-hidden rounded-3xl p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-[11px] font-semibold text-blue-200">
              EZ2Listen Desktop · Windows 11 Mica Edition
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              Zero-Ad Internet Radio &amp; Procedural Soundscapes
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Radio Paradise &amp; Mother Earth Hi-Res FLAC lossless, JB Radio-2, SomaFM, FIP,
              Radio Swiss, KEXP, WQXR, Dublab, and 8 procedural 0-MB Travel &amp; Sleep Soundscapes
              — with Stream Continuity &amp; Break Music Bridge for community streams.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setView('directory')}
              className="rounded-xl bg-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/30 transition hover:bg-blue-400"
            >
              Hi-Res FLAC &amp; World Directory
            </button>
            <button
              type="button"
              onClick={() => setView('sources')}
              className="rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-white"
            >
              All Zero-Ad Sources
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 text-[11px] text-slate-300">
          <span className="mica-pill rounded-full px-3 py-1">
            {stations.length} Active Channels
          </span>
          <span className="mica-pill rounded-full px-3 py-1">
            {blockedAdsTotal} Stream Breaks Bridged
          </span>
          <span className="mica-pill rounded-full px-3 py-1">
            10-Band EQ · 30s Pre-Roll Recorder
          </span>
        </div>
      </div>

      {/* Featured Radio */}
      {featuredRadio.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-100">
            Featured Zero-Ad Radio
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRadio.map((station) => {
              const isActive = activeStation?.id === station.id;
              const isPinned = pinnedIds.has(station.id);
              return (
                <div
                  key={station.id}
                  className={`mica-panel flex flex-col justify-between rounded-2xl p-4 transition ${
                    isActive
                      ? 'border-blue-400/70 bg-blue-500/15'
                      : 'hover:border-blue-400/35 hover:bg-slate-900/80'
                  }`}
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                      {station.providerId}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-slate-100">
                      {station.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {station.description || station.tags.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => void playStation(station)}
                      className="flex items-center gap-1.5 rounded-xl bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-400"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {isActive ? 'Playing' : 'Listen'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void (isPinned ? unpinStation(station.id) : pinStation(station))
                      }
                      aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                      className={`rounded-lg p-1.5 transition ${
                        isPinned
                          ? 'bg-blue-500/25 text-blue-300'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Procedural Soundscapes */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-100">
          Sleep &amp; Focus Procedural Soundscapes (0 MB Bandwidth · Lobby Safe)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {soundscapes.map((station) => {
            const isActive = activeStation?.id === station.id;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => void playStation(station)}
                className={`mica-panel flex flex-col items-start rounded-2xl p-4 text-left transition ${
                  isActive
                    ? 'border-blue-400/70 bg-blue-500/20'
                    : 'hover:border-blue-400/40 hover:bg-slate-900/80'
                }`}
              >
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-medium text-blue-300">
                  Web Audio · 0 MB
                </span>
                <p className="mt-2 text-sm font-semibold text-slate-100">{station.name}</p>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                  {station.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DesktopAppRoot() {
  const initStore = usePlayerStore((s) => s.initStore);
  const activeView = usePlayerStore((s) => s.activeView);
  const setView = usePlayerStore((s) => s.setView);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const isFullscreen = usePlayerStore((s) => s.isFullscreen);
  const toastMessage = usePlayerStore((s) => s.toastMessage);
  const playStation = usePlayerStore((s) => s.playStation);
  const toggleCommandPalette = usePlayerStore((s) => s.toggleCommandPalette);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const openMiniPlayer = usePlayerStore((s) => s.openMiniPlayer);
  const closeShareModal = usePlayerStore((s) => s.closeShareModal);

  const isMiniMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'mini';
  }, []);

  useEffect(() => {
    void initStore();
  }, [initStore]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      } else if (e.key === 'F11') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === 'Escape') {
        toggleCommandPalette(false);
        closeShareModal();
        if (usePlayerStore.getState().isFullscreen) {
          void toggleFullscreen(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCommandPalette, toggleFullscreen, closeShareModal]);

  if (isMiniMode) {
    return <MiniPlayerView />;
  }

  if (isFullscreen) {
    return <AmbientFullscreenView />;
  }

  const handleMinimize = () => {
    void window.ez2listen?.minimizeWindow?.();
  };
  const handleMaximize = () => {
    void window.ez2listen?.maximizeWindow?.();
  };
  const handleClose = () => {
    void window.ez2listen?.closeWindow?.();
  };

  return (
    <div className="mica-backdrop flex h-screen w-screen flex-col overflow-hidden text-slate-100">
      {/* Custom Windows 11 Mica Titlebar */}
      <header className="titlebar-drag flex h-10 shrink-0 items-center justify-between border-b border-slate-800/70 bg-slate-950/60 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
            <Radio className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold tracking-tight text-slate-100">
            EZ2Listen
          </span>
          <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-medium text-blue-300">
            Win11 Desktop
          </span>
        </div>

        {/* Search launcher */}
        <button
          type="button"
          onClick={() => toggleCommandPalette(true)}
          className="titlebar-no-drag hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-400 transition hover:border-blue-400/40 hover:text-slate-200 sm:flex"
        >
          <Search className="h-3 w-3 text-blue-400" />
          <span>Quick Search &amp; Actions</span>
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            Ctrl+K
          </kbd>
        </button>

        {/* Window Controls */}
        <div className="titlebar-no-drag flex items-center gap-1">
          <button
            type="button"
            onClick={() => void openMiniPlayer()}
            title="Open Mini-Player (380×136)"
            aria-label="Open Mini-Player"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800/80 hover:text-blue-300"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize Window"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800/80 hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleMaximize}
            aria-label="Maximize Window"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800/80 hover:text-white"
          >
            <Square className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Window"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-500/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Workspace: Sidebar + Content */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="mica-panel flex w-60 shrink-0 flex-col border-r border-slate-800/70 p-3">
          <nav aria-label="Primary Navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-400/35'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.id === 'liked' && likedSongs.length > 0 && (
                    <span className="rounded-full bg-blue-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200">
                      {likedSongs.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Pinned Stations */}
          <div className="mt-6 flex min-h-0 flex-1 flex-col">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Pinned Stations ({pinnedStations.length})
            </p>
            <div className="flex-1 space-y-1 overflow-y-auto pr-1">
              {pinnedStations.length === 0 ? (
                <p className="px-3 text-[11px] text-slate-500">
                  Pin your favorite stations for instant access.
                </p>
              ) : (
                pinnedStations.map((pin) => {
                  const isActive = activeStation?.id === pin.station.id;
                  return (
                    <button
                      key={pin.station.id}
                      type="button"
                      onClick={() => void playStation(pin.station)}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-left text-xs transition ${
                        isActive
                          ? 'bg-blue-500/20 text-blue-200'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Pin className="h-3 w-3 shrink-0 text-blue-400" />
                      <span className="truncate">{pin.station.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-hidden">
          {activeView === 'discover' && <DiscoverHomeView />}
          {activeView === 'directory' && <WorldDirectoryView />}
          {activeView === 'sources' && <MultiSourcesView />}
          {activeView === 'liked' && <LikedSongsView />}
          {activeView === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Persistent Player Bar & Floating Drawers/Modals */}
      <PlayerBar />
      <EqPanel />
      <ShareModal />
      <CommandPalette />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="mica-panel-elevated fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border-blue-400/40 px-4 py-2 text-xs font-medium text-blue-100"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
