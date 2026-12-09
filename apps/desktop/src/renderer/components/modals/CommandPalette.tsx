import { useEffect, useMemo, useState } from 'react';
import type { Station } from '@ez2listen/core';
import {
  Heart,
  Loader2,
  Maximize2,
  Play,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  Sliders,
  X,
} from 'lucide-react';
import { usePlayerStore } from '../../store/use-player-store';

export function CommandPalette() {
  const open = usePlayerStore((s) => s.commandPaletteOpen);
  const toggleCommandPalette = usePlayerStore((s) => s.toggleCommandPalette);
  const stations = usePlayerStore((s) => s.stations);
  const playStation = usePlayerStore((s) => s.playStation);
  const setView = usePlayerStore((s) => s.setView);
  const toggleEqPanel = usePlayerStore((s) => s.toggleEqPanel);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);

  const [query, setQuery] = useState('');
  const [remoteStations, setRemoteStations] = useState<Station[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setRemoteStations([]);
      setLoadingRemote(false);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    const bridge = typeof window !== 'undefined' ? window.ez2listen : undefined;
    if (!open || trimmed.length < 2 || !bridge?.searchStations) {
      setRemoteStations([]);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);

    const timerId = window.setTimeout(() => {
      void bridge
        .searchStations(trimmed, { discoverRemote: true })
        .then((list) => {
          if (!cancelled) {
            setRemoteStations(Array.isArray(list) ? list : []);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setRemoteStations([]);
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLoadingRemote(false);
          }
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [open, query]);

  const allStations = useMemo(() => {
    const map = new Map<string, Station>();
    for (const s of stations) map.set(s.id, s);
    return Array.from(map.values());
  }, [stations]);

  const matchedStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allStations.slice(0, 6);

    const local = allStations.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.brandName ?? '').toLowerCase().includes(q) ||
        s.providerId.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    );

    const seen = new Set<string>();
    const combined: Station[] = [];
    for (const s of [...local, ...remoteStations]) {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        combined.push(s);
      }
    }
    return combined.slice(0, 10);
  }, [allStations, remoteStations, query]);

  if (!open) return null;

  const quickActions = [
    {
      id: 'skip-ad',
      label: 'Activate Stream Continuity Bridge (Soundscape)',
      icon: ShieldAlert,
      run: () => void triggerManualAdSkip(),
    },
    {
      id: 'like',
      label: 'Like Current Track',
      icon: Heart,
      run: () => void toggleLikeCurrent(),
    },
    {
      id: 'eq',
      label: 'Toggle 10-Band Equalizer',
      icon: Sliders,
      run: () => toggleEqPanel(),
    },
    {
      id: 'fullscreen',
      label: 'Toggle Ambient Fullscreen (F11)',
      icon: Maximize2,
      run: () => void toggleFullscreen(),
    },
    {
      id: 'settings',
      label: 'Open Settings & Audio Output',
      icon: Settings,
      run: () => setView('settings'),
    },
  ];

  const filteredActions = query.trim()
    ? quickActions.filter((a) =>
        a.label.toLowerCase().includes(query.trim().toLowerCase())
      )
    : quickActions;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/25 px-4 pt-20 backdrop-blur-md dark:bg-slate-950/70"
      onClick={() => toggleCommandPalette(false)}
    >
      <div
        className="apple-glass-dock w-full max-w-xl overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-900/10 px-4 py-3 dark:border-white/10">
          <Search className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stations, genres, bands, or actions..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-slate-100"
          />
          {loadingRemote ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#3b6df6] dark:text-sky-400" />
          ) : null}
          <button
            type="button"
            onClick={() => toggleCommandPalette(false)}
            aria-label="Close Command Palette"
            className="rounded-full p-1 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {matchedStations.length > 0 && (
            <div className="mb-3">
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Stations
              </p>
              <div className="space-y-1">
                {matchedStations.map((station) => (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => {
                      void playStation(station);
                      toggleCommandPalette(false);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left transition hover:bg-[#3b6df6]/10 dark:hover:bg-sky-500/15"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Radio className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                          {station.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {station.providerId} · {station.tags.slice(0, 3).join(', ')}
                        </p>
                      </div>
                    </div>
                    <Play className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Actions
              </p>
              <div className="space-y-1">
                {filteredActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => {
                        action.run();
                        toggleCommandPalette(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-xs text-slate-700 transition hover:bg-[#3b6df6]/10 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-sky-500/15 dark:hover:text-white"
                    >
                      <Icon className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                      {action.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
