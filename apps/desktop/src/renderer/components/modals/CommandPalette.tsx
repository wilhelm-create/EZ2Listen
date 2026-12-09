import { useEffect, useMemo, useState } from 'react';
import {
  Heart,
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

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const allStations = useMemo(() => {
    const map = new Map<string, (typeof stations)[number]>();
    for (const s of stations) map.set(s.id, s);
    return Array.from(map.values());
  }, [stations]);

  const matchedStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allStations.slice(0, 6);
    return allStations
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.providerId.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [allStations, query]);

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
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 px-4 pt-20 backdrop-blur-md"
      onClick={() => toggleCommandPalette(false)}
    >
      <div
        className="mica-panel-elevated w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-800/80 px-4 py-3">
          <Search className="h-4 w-4 text-blue-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stations, genres, or run an action..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={() => toggleCommandPalette(false)}
            aria-label="Close Command Palette"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {matchedStations.length > 0 && (
            <div className="mb-3">
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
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
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-blue-500/15"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Radio className="h-4 w-4 shrink-0 text-blue-400" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-100">
                          {station.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {station.providerId} · {station.tags.slice(0, 3).join(', ')}
                        </p>
                      </div>
                    </div>
                    <Play className="h-3.5 w-3.5 shrink-0 text-blue-300" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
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
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-blue-500/15 hover:text-white"
                    >
                      <Icon className="h-4 w-4 text-blue-400" />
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
