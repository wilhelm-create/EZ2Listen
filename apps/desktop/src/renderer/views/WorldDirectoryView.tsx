import { useMemo, useState } from 'react';
import { Disc3, Pin, Play, Radio, Search, Sparkles, Waves } from 'lucide-react';
import { PROVIDER_METADATA, sortStationsByCommunityRating, type ProviderId } from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';
import { StationFeedbackBar } from '../components/StationFeedbackBar';

type DirectoryCategory =
  | 'all'
  | 'flac'
  | 'soundscapes'
  | 'somafm'
  | 'public'
  | 'indie'
  | 'radiobrowser'
  | 'custom';

const CATEGORIES: ReadonlyArray<{ id: DirectoryCategory; label: string }> = [
  { id: 'all', label: 'All World Stations' },
  { id: 'flac', label: 'FLAC Lossless' },
  { id: 'soundscapes', label: 'Travel & Sleep Soundscapes' },
  { id: 'somafm', label: 'SomaFM' },
  { id: 'public', label: 'Public & Curated (FIP · France Musique · Concertzender · Public)' },
  { id: 'indie', label: 'Indie & Community (NTS · Nightride · Indie)' },
  { id: 'radiobrowser', label: 'Radio Browser RO/Global' },
  { id: 'custom', label: 'Custom URLs' },
];

const FLAC_PROVIDERS: readonly ProviderId[] = ['radioparadise', 'flacradio', 'rondo'];
const PUBLIC_PROVIDERS: readonly ProviderId[] = [
  'fip',
  'francemusique',
  'swiss',
  'fluxfm',
  'kexp',
  'wqxr',
  'dublab',
  'concertzender',
  'publicradio',
];
const INDIE_PROVIDERS: readonly ProviderId[] = ['nts', 'nightride', 'indieradio'];

export function WorldDirectoryView() {
  const stations = usePlayerStore((s) => s.stations);
  const customStations = usePlayerStore((s) => s.customStations);
  const loadingStations = usePlayerStore((s) => s.loadingStations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const playStation = usePlayerStore((s) => s.playStation);
  const pinStation = usePlayerStore((s) => s.pinStation);
  const unpinStation = usePlayerStore((s) => s.unpinStation);
  const stationFeedback = usePlayerStore((s) => s.stationFeedback);
  const locallyHiddenStationIds = usePlayerStore((s) => s.locallyHiddenStationIds);
  const voteStation = usePlayerStore((s) => s.voteStation);
  const reportStationBroken = usePlayerStore((s) => s.reportStationBroken);

  const [category, setCategory] = useState<DirectoryCategory>('all');
  const [query, setQuery] = useState('');
  const [sortByRating, setSortByRating] = useState(false);

  const hiddenSet = useMemo(() => new Set(locallyHiddenStationIds), [locallyHiddenStationIds]);

  const catalog = useMemo(() => {
    const map = new Map<string, (typeof stations)[number]>();
    for (const s of stations) {
      if (!hiddenSet.has(s.id) && !stationFeedback[s.id]?.permanentlyHidden) {
        map.set(s.id, s);
      }
    }
    for (const s of customStations) {
      if (!hiddenSet.has(s.id) && !stationFeedback[s.id]?.permanentlyHidden) {
        map.set(s.id, s);
      }
    }
    return Array.from(map.values());
  }, [stations, customStations, hiddenSet, stationFeedback]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = catalog.filter((station) => {
      if (category === 'flac') {
        const isFlac =
          FLAC_PROVIDERS.includes(station.providerId) ||
          station.streams.some((s) => s.codec === 'FLAC');
        if (!isFlac) return false;
      } else if (category === 'soundscapes') {
        if (station.providerId !== 'soundscape') return false;
      } else if (category === 'somafm') {
        if (station.providerId !== 'somafm') return false;
      } else if (category === 'public') {
        if (!PUBLIC_PROVIDERS.includes(station.providerId)) return false;
      } else if (category === 'indie') {
        if (!INDIE_PROVIDERS.includes(station.providerId)) return false;
      } else if (category === 'radiobrowser') {
        if (station.providerId !== 'radiobrowser') return false;
      } else if (category === 'custom') {
        if (station.providerId !== 'custom') return false;
      }

      if (!q) return true;
      return (
        station.name.toLowerCase().includes(q) ||
        (station.brandName?.toLowerCase().includes(q) ?? false) ||
        (station.description?.toLowerCase().includes(q) ?? false) ||
        station.providerId.toLowerCase().includes(q) ||
        (station.countryCode?.toLowerCase().includes(q) ?? false) ||
        station.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    return sortByRating ? sortStationsByCommunityRating(base, stationFeedback) : base;
  }, [catalog, category, query, sortByRating, stationFeedback]);

  const pinnedIds = useMemo(
    () => new Set(pinnedStations.map((p) => p.station.id)),
    [pinnedStations]
  );

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
            <Sparkles className="h-3 w-3" />
            Verified Zero-Ad · Direct-Origin Hi-Fi &amp; Offline Soundscapes
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Hi-Res FLAC &amp; World Directory
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Radio Paradise, Lossless FLAC Showcase &amp; Rondo Classic FLAC, France Musique,
            Concertzender, World Public Radio, FluxFM 320k, 21 0-MB Soundscapes, SomaFM, FIP,
            Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, Indie &amp; Community, and Custom URLs.
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FLAC, KEXP, jazz, sleep, RO..."
            aria-label="Search Hi-Res FLAC and World Directory"
            className="apple-glass-pill w-full rounded-full py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100"
          />
        </div>
      </header>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setSortByRating((v) => !v)}
          aria-pressed={sortByRating}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            sortByRating
              ? 'bg-[#3b6df6] text-white shadow-sm'
              : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
          }`}
        >
          👍 {sortByRating ? 'Top Rated' : 'Default'}
        </button>
      </div>

      {loadingStations ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Disc3 className="h-5 w-5 animate-spin text-[#3b6df6] dark:text-sky-400" />
          Loading World Directory...
        </div>
      ) : filtered.length === 0 ? (
        <div className="apple-glass-card rounded-3xl p-8 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No stations match &ldquo;{query}&rdquo; in this category.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try switching to &ldquo;All World Stations&rdquo; or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.slice(0, 250).map((station) => {
            const isActive = activeStation?.id === station.id;
            const isPinned = pinnedIds.has(station.id);
            const meta = PROVIDER_METADATA[station.providerId];
            const primaryCodec = station.streams[0]?.codec;
            return (
              <div
                key={station.id}
                className={`apple-glass-card group flex flex-col justify-between rounded-3xl p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isActive ? 'ring-2 ring-[#3b6df6]/55 dark:ring-sky-400/55' : ''
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/10 px-2 py-0.5 text-[10px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                      {station.providerId === 'soundscape' ? (
                        <Waves className="h-3 w-3" />
                      ) : (
                        <Radio className="h-3 w-3" />
                      )}
                      {meta?.name ?? station.providerId}
                    </span>
                    {primaryCodec && (
                      <span className="shrink-0 rounded-full bg-slate-900/5 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-sky-500/20 dark:text-sky-200">
                        {primaryCodec}
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {station.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {station.description || station.tags.slice(0, 4).join(' · ')}
                  </p>
                  <StationFeedbackBar
                    station={station}
                    summary={stationFeedback[station.id]}
                    onVote={(id, vote, reason) => {
                      void voteStation(id, vote, reason);
                    }}
                    onReportBroken={(s, reason) => {
                      void reportStationBroken(s, reason);
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void playStation(station)}
                    className="flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {isActive ? 'Playing' : 'Play'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void (isPinned ? unpinStation(station.id) : pinStation(station))
                    }
                    aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                    className={`rounded-xl p-1.5 transition ${
                      isPinned
                        ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                        : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
