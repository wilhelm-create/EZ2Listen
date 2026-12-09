import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Station } from '@ez2listen/core';
import {
  ArrowLeft,
  ArrowUpCircle,
  ChevronDown,
  CloudMoon,
  Compass,
  Disc3,
  Download,
  Globe,
  Headphones,
  Layers,
  Loader2,
  Minus,
  Moon,
  Music2,
  Pause,
  PictureInPicture2,
  Pin,
  Plane,
  Play,
  Radio,
  Search,
  Settings,
  Sparkles,
  Square,
  Sun,
  Waves,
  Heart,
  X,
} from 'lucide-react';
import '../../styles/globals.css';
import { usePlayerStore, type DesktopView } from '../../store/use-player-store';
import {
  MORE_GENRE_CATEGORIES,
  MORE_GENRE_GROUPS,
  getCategoriesWithStations,
  getCategoryById,
  getFeaturedStations,
  getMatchingMoreGenres,
  getStationsForCategory,
  isMoreGenreCategory,
  type CategoryDef,
  type CategoryId,
  type MoreGenreGroup,
  type PrimaryCategoryId,
} from '../../lib/categories';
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

const CATEGORY_ICONS: Record<PrimaryCategoryId, typeof Headphones> = {
  'chill-lofi': Headphones,
  'sleep-rain': CloudMoon,
  'jazz-lounge': Music2,
  'classical-piano': Sparkles,
  'travel-flight': Plane,
  'indie-rock': Disc3,
  'electronic-synth': Waves,
  'world-pop': Globe,
  romania: Compass,
};

function formatStationSubtitle(station: Station): string {
  const brand = station.brandName || station.providerId;
  const primary = station.streams[0];
  if (primary?.codec === 'FLAC') {
    return `${brand} · FLAC Lossless`;
  }
  if (primary?.codec === 'WEBAUDIO') {
    return 'Offline Soundscape · 0 MB';
  }
  if (station.providerId === 'swiss') {
    return `${brand} · 0% Talk`;
  }
  if (station.providerId === 'radiobrowser' && station.countryCode) {
    return `${station.countryCode} · ${primary?.label ?? 'Live Stream'}`;
  }
  return brand;
}

function getSearchRelevanceTier(station: Station, qLower: string): number {
  if (station.name.toLowerCase().includes(qLower)) return 3;
  if (
    (station.brandName ?? '').toLowerCase().includes(qLower) ||
    station.tags.some((t) => t.toLowerCase().includes(qLower)) ||
    (station.description ?? '').toLowerCase().includes(qLower)
  ) {
    return 2;
  }
  return 1;
}

function dedupeAndSortStations(
  localList: readonly Station[],
  remoteList: readonly Station[],
  pinnedSet: ReadonlySet<string>,
  searchQuery?: string
): Station[] {
  const seen = new Set<string>();
  const merged: Station[] = [];
  for (const s of localList) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      merged.push(s);
    }
  }
  for (const s of remoteList) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      merged.push(s);
    }
  }
  const qLower = searchQuery?.trim().toLowerCase() ?? '';
  return merged.sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    if (qLower) {
      const aTier = getSearchRelevanceTier(a, qLower);
      const bTier = getSearchRelevanceTier(b, qLower);
      if (aTier !== bTier) return bTier - aTier;
    }
    const aCurated = a.providerId !== 'radiobrowser' ? 1 : 0;
    const bCurated = b.providerId !== 'radiobrowser' ? 1 : 0;
    if (aCurated !== bCurated) return bCurated - aCurated;
    return a.name.localeCompare(b.name);
  });
}

function StationArtworkTile({
  station,
  isActive,
  isPlaying,
}: {
  station: Station;
  isActive: boolean;
  isPlaying: boolean;
}) {
  const primary = station.accentPrimary ?? '#60A5FA';
  const secondary = station.accentSecondary ?? '#818CF8';
  const tileGradient = `linear-gradient(135deg, ${primary}, ${secondary})`;

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
      style={{ background: tileGradient }}
    >
      {isActive && isPlaying ? (
        <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
          <span className="ez-eq-bar h-4 w-1 rounded-full bg-white" />
          <span className="ez-eq-bar ez-eq-bar-2 h-3 w-1 rounded-full bg-white/90" />
          <span className="ez-eq-bar ez-eq-bar-3 h-4 w-1 rounded-full bg-white" />
        </div>
      ) : station.providerId === 'soundscape' ? (
        <Sparkles className="h-5 w-5" />
      ) : (
        <Play className="h-5 w-5 translate-x-0.5 fill-current" />
      )}
    </div>
  );
}

function MoreGenresPicker({
  selectedCategoryId,
  onSelectCategory,
  onSearchBandOrStation,
}: {
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSearchBandOrStation?: (query: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [activeGroup, setActiveGroup] = useState<MoreGenreGroup | 'ALL'>('ALL');

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeMoreGenre = useMemo(
    () => (isMoreGenreCategory(selectedCategoryId) ? getCategoryById(selectedCategoryId) : null),
    [selectedCategoryId]
  );

  const visibleGenres = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return MORE_GENRE_CATEGORIES.filter((genre) => {
      if (q) {
        return (
          genre.title.toLowerCase().includes(q) ||
          genre.subtitle.toLowerCase().includes(q) ||
          (genre.radioBrowserTag?.toLowerCase().includes(q) ?? false) ||
          (genre.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
        );
      }
      if (activeGroup !== 'ALL' && genre.group !== activeGroup) {
        return false;
      }
      return true;
    });
  }, [filterText, activeGroup]);

  const handleClose = (): void => {
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
          activeMoreGenre
            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
        }`}
      >
        <span>{activeMoreGenre ? `More: ${activeMoreGenre.title}` : 'More Genres'}</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            activeMoreGenre
              ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
              : 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
          }`}
        >
          {MORE_GENRE_CATEGORIES.length}
        </span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More music genres"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-md dark:bg-slate-950/65"
        >
          <div className="apple-glass flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-900/8 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  More Genres
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {MORE_GENRE_CATEGORIES.length} global music genres · live radio directory
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close genres"
                className="apple-glass-pill rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Spotlight Search + Group Filter Pills */}
            <div className="space-y-3 border-b border-slate-900/8 px-5 py-3.5 dark:border-white/10">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={filterText}
                  onChange={(event) => setFilterText(event.target.value)}
                  placeholder="Search genres — Tango, Salsa, Blues, 80s..."
                  aria-label="Filter genres"
                  autoFocus
                  className="w-full rounded-2xl border border-slate-900/10 bg-white/85 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100 dark:focus:border-sky-400"
                />
                {filterText ? (
                  <button
                    type="button"
                    onClick={() => setFilterText('')}
                    aria-label="Clear genre filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {!filterText.trim() ? (
                <div
                  role="tablist"
                  aria-label="Genre groups"
                  className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeGroup === 'ALL'}
                    onClick={() => setActiveGroup('ALL')}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      activeGroup === 'ALL'
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  {MORE_GENRE_GROUPS.map((group) => {
                    const isSelected = activeGroup === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveGroup(group)}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                            : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                        }`}
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Rich Genre Card Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {visibleGenres.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No genre matches &ldquo;{filterText}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Search live radio stations &amp; bands worldwide instead.
                  </p>
                  {onSearchBandOrStation && filterText.trim().length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const q = filterText.trim();
                        onSearchBandOrStation(q);
                        setOpen(false);
                        setFilterText('');
                      }}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>Search live stations &amp; bands for &ldquo;{filterText.trim()}&rdquo;</span>
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {visibleGenres.map((genre) => {
                    const isSelected = selectedCategoryId === genre.id;
                    return (
                      <button
                        key={genre.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory(genre.id);
                          setOpen(false);
                          setFilterText('');
                        }}
                        className={`apple-glass-card group flex items-center gap-3 rounded-2xl p-3 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                          isSelected
                            ? 'ring-2 ring-[#3b6df6] dark:ring-sky-400'
                            : ''
                        }`}
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-150 group-hover:scale-105"
                          style={{ background: genre.iconBgCss }}
                        >
                          <Music2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {genre.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {genre.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function DiscoverHomeView() {
  const stations = usePlayerStore((s) => s.stations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const playStation = usePlayerStore((s) => s.playStation);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const pinStation = usePlayerStore((s) => s.pinStation);
  const unpinStation = usePlayerStore((s) => s.unpinStation);

  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [remoteStations, setRemoteStations] = useState<Station[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const remoteCacheRef = useRef<Map<string, Station[]>>(new Map());

  const pinnedIds = useMemo(
    () => new Set(pinnedStations.map((p) => p.station.id)),
    [pinnedStations]
  );

  const pinById = useMemo(
    () => new Map(pinnedStations.map((p) => [p.station.id, p])),
    [pinnedStations]
  );

  const categoriesWithStations = useMemo(
    () => getCategoriesWithStations(stations, pinnedIds),
    [stations, pinnedIds]
  );

  const featuredStations = useMemo(() => getFeaturedStations(stations), [stations]);

  const selectedCategoryDef = useMemo(
    () => getCategoryById(selectedCategoryId),
    [selectedCategoryId]
  );

  const selectedPrimaryEntry = useMemo(
    () =>
      selectedCategoryId
        ? categoriesWithStations.find((c) => c.category.id === selectedCategoryId) ?? null
        : null,
    [categoriesWithStations, selectedCategoryId]
  );

  const isSelectedMoreGenre = useMemo(
    () => isMoreGenreCategory(selectedCategoryId),
    [selectedCategoryId]
  );

  const hasOpenCategory = Boolean(
    selectedCategoryDef && (selectedPrimaryEntry || isSelectedMoreGenre)
  );

  // Live remote discovery via IPC searchStations when opening a More Genre or typing in search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    const catDef = getCategoryById(selectedCategoryId);
    const bridge = typeof window !== 'undefined' ? window.ez2listen : undefined;

    let cacheKey: string | null = null;
    let queryTerm = '';
    let searchOpts: { tag?: string; discoverRemote?: boolean } | null = null;
    let debounceMs = 0;

    if (trimmed.length >= 2) {
      cacheKey = `q:${trimmed.toLowerCase()}`;
      queryTerm = trimmed;
      searchOpts = { discoverRemote: true };
      debounceMs = 300;
    } else if (!trimmed && catDef?.radioBrowserTag) {
      cacheKey = `tag:${catDef.radioBrowserTag}`;
      queryTerm = catDef.radioBrowserTag;
      searchOpts = { tag: catDef.radioBrowserTag, discoverRemote: true };
      debounceMs = 0;
    }

    if (!cacheKey || !searchOpts || !bridge?.searchStations) {
      setRemoteStations([]);
      setLoadingRemote(false);
      return;
    }

    const cached = remoteCacheRef.current.get(cacheKey);
    if (cached) {
      setRemoteStations(cached);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);

    const timerId = window.setTimeout(() => {
      void bridge
        .searchStations(queryTerm, searchOpts)
        .then((list) => {
          const safeList = Array.isArray(list) ? list : [];
          remoteCacheRef.current.set(cacheKey, safeList);
          if (!cancelled) {
            setRemoteStations(safeList);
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
    }, debounceMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [selectedCategoryId, searchQuery]);

  const isSearchMode = searchQuery.trim().length > 0;

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matched = stations.filter((station) => {
      const haystack = [
        station.name,
        station.brandName ?? '',
        station.description ?? '',
        station.providerId,
        ...station.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    return dedupeAndSortStations(matched, remoteStations, pinnedIds, searchQuery);
  }, [stations, remoteStations, searchQuery, pinnedIds]);

  const matchingMoreGenres: CategoryDef[] = useMemo(
    () => getMatchingMoreGenres(searchQuery),
    [searchQuery]
  );

  const displayedStations = useMemo(() => {
    if (isSearchMode) return searchMatches;
    if (selectedCategoryId) {
      const localCat = getStationsForCategory(stations, selectedCategoryId, pinnedIds);
      return isMoreGenreCategory(selectedCategoryId)
        ? dedupeAndSortStations(localCat, remoteStations, pinnedIds)
        : localCat;
    }
    return [];
  }, [isSearchMode, searchMatches, selectedCategoryId, stations, remoteStations, pinnedIds]);

  const handleSelectCategory = (categoryId: CategoryId | null): void => {
    setSelectedCategoryId(categoryId);
    if (categoryId !== null) {
      setSearchQuery('');
    }
  };

  const handleStationClick = (station: Station): void => {
    if (activeStation?.id === station.id) {
      void togglePlayPause();
      return;
    }
    void playStation(station);
  };

  const handleTogglePin = (station: Station): void => {
    if (pinById.has(station.id)) {
      void unpinStation(station.id);
    } else {
      void pinStation(station);
    }
  };

  return (
    <section className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      {/* Clean 1-Line Radio Header + Inline Search */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Radio
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Zero-ad world stations &amp; offline sleep soundscapes — lossless FLAC &amp; instant Web Audio.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search stations, genres, or bands..."
            aria-label="Search stations, genres, or bands"
            className="apple-glass-pill w-full rounded-full py-2 pl-9 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Category-First Home View */}
      {!isSearchMode && !hasOpenCategory ? (
        <div className="space-y-7">
          {featuredStations.length > 0 ? (
            <div>
              <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Featured Live
              </h2>
              <div className="grid gap-3.5 sm:grid-cols-3">
                {featuredStations.map((station) => {
                  const isActive = activeStation?.id === station.id;
                  const isLivePlaying = isActive && isPlaying;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => handleStationClick(station)}
                      className={`apple-glass-card group flex items-center justify-between gap-3 rounded-3xl p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                        isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <StationArtworkTile
                          station={station}
                          isActive={isActive}
                          isPlaying={isPlaying}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {station.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {formatStationSubtitle(station)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isLivePlaying
                            ? 'bg-[#3b6df6] text-white'
                            : 'bg-slate-900/5 text-slate-700 group-hover:bg-[#3b6df6] group-hover:text-white dark:bg-white/10 dark:text-slate-200'
                        }`}
                      >
                        {isLivePlaying ? 'Live' : 'Listen'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <div className="mb-3.5 flex items-center justify-between gap-3 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Browse by Category
              </h2>
              <MoreGenresPicker
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={(id) => handleSelectCategory(id)}
                onSearchBandOrStation={(q) => {
                  setSelectedCategoryId(null);
                  setSearchQuery(q);
                }}
              />
            </div>

            <div
              role="list"
              aria-label="Radio categories"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {categoriesWithStations.map(({ category, stations: catStations }) => {
                const Icon = CATEGORY_ICONS[category.id as PrimaryCategoryId] ?? Music2;
                return (
                  <div key={category.id} role="listitem">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(category.id)}
                      style={
                        {
                          '--cat-bg-light': category.gradientCss,
                          '--cat-bg-dark': category.darkGradientCss,
                        } as CSSProperties
                      }
                      className="apple-glass ez-category-card group flex w-full items-center justify-between gap-4 rounded-3xl p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6]"
                    >
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                          {category.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                          {catStations.length}{' '}
                          {catStations.length === 1 ? 'station' : 'stations'}
                        </p>
                      </div>

                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
                        style={{ background: category.iconBgCss }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Opened Category OR Search Results View */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId(null);
                  setSearchQuery('');
                }}
                className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-100 dark:hover:bg-slate-800/90"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Categories</span>
              </button>

              {selectedCategoryDef && !isSearchMode ? (
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {selectedCategoryDef.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {loadingRemote && displayedStations.length === 0
                      ? `Discovering live ${selectedCategoryDef.title} stations...`
                      : `${displayedStations.length} ${
                          displayedStations.length === 1 ? 'live station' : 'live stations'
                        }`}
                  </p>
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Search Results
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {loadingRemote
                      ? `Searching global directory (${displayedStations.length} found)...`
                      : `${displayedStations.length} ${
                          displayedStations.length === 1 ? 'match' : 'matches'
                        }`}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {loadingRemote ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3b6df6] dark:text-sky-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Searching...</span>
                </span>
              ) : null}

              {displayedStations.length > 0 ? (
                <button
                  type="button"
                  onClick={() => void playStation(displayedStations[0]!)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play</span>
                </button>
              ) : null}
            </div>
          </div>

          {!isSearchMode ? (
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Categories"
                className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1"
              >
                {categoriesWithStations.map(({ category }) => {
                  const isSelected = selectedCategoryId === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleSelectCategory(category.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                          : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
                      }`}
                    >
                      {category.title}
                    </button>
                  );
                })}
              </div>
              <MoreGenresPicker
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={(id) => handleSelectCategory(id)}
                onSearchBandOrStation={(q) => {
                  setSelectedCategoryId(null);
                  setSearchQuery(q);
                }}
              />
            </div>
          ) : null}

          {isSearchMode && matchingMoreGenres.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Browse genre:
              </span>
              {matchingMoreGenres.slice(0, 6).map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleSelectCategory(genre.id)}
                  className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/90"
                >
                  <Music2 className="h-3 w-3" />
                  <span>{genre.title}</span>
                </button>
              ))}
            </div>
          ) : null}

          {loadingRemote && displayedStations.length === 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="apple-glass-card h-20 animate-pulse rounded-2xl p-3" />
              ))}
            </div>
          ) : displayedStations.length === 0 ? (
            <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <Radio className="h-8 w-8 text-slate-400 dark:text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                No live stations match.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try another keyword or return to all categories.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {displayedStations.map((station) => {
                const isActive = activeStation?.id === station.id;
                const isPinned = pinnedIds.has(station.id);

                return (
                  <article
                    key={station.id}
                    className={`apple-glass-card group flex items-center justify-between gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isActive ? 'ring-2 ring-[#3b6df6]/50 dark:ring-sky-400/50' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleStationClick(station)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                    >
                      <StationArtworkTile
                        station={station}
                        isActive={isActive}
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {station.name}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {formatStationSubtitle(station)}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTogglePin(station)}
                      aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                      title={isPinned ? 'Unpin station' : 'Pin station'}
                      className={`shrink-0 rounded-xl p-2 transition ${
                        isPinned
                          ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                          : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200'
                      }`}
                    >
                      {isActive && isPlaying ? (
                        <Pause className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                      ) : (
                        <Pin className="h-4 w-4" />
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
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
  const settings = usePlayerStore((s) => s.settings);
  const updateSettings = usePlayerStore((s) => s.updateSettings);
  const isFullscreen = usePlayerStore((s) => s.isFullscreen);
  const toastMessage = usePlayerStore((s) => s.toastMessage);
  const updateInfo = usePlayerStore((s) => s.updateInfo);
  const updateBannerDismissed = usePlayerStore((s) => s.updateBannerDismissed);
  const dismissUpdateBanner = usePlayerStore((s) => s.dismissUpdateBanner);
  const openUpdateDownload = usePlayerStore((s) => s.openUpdateDownload);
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

  const prefersDark =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true;
  const isDarkTheme = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
  const isLightTheme = !isDarkTheme;
  const hasUpdate = updateInfo?.status === 'update-available' && Boolean(updateInfo.latestVersion);

  const handleToggleTheme = () => {
    void updateSettings({ theme: isLightTheme ? 'dark' : 'light' });
  };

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
    <div className="ez-pastel-canvas flex h-screen w-screen flex-col overflow-hidden text-slate-900 dark:text-slate-100">
      {/* Custom Apple Pastel / Nocturnal Glass Titlebar */}
      <header className="titlebar-drag flex h-11 shrink-0 items-center justify-between border-b border-slate-900/10 bg-white/70 px-4 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/80">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-6 w-6 items-center justify-center rounded-lg text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
          >
            <Radio className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold tracking-tight text-slate-900 dark:text-white">
            EZ2Listen
          </span>
          <span className="rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[10px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
            Win11 Studio
          </span>
        </div>

        {/* Search launcher */}
        <button
          type="button"
          onClick={() => toggleCommandPalette(true)}
          className="titlebar-no-drag hidden items-center gap-2 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1 text-[11px] text-slate-600 transition hover:border-[#3b6df6]/40 hover:text-slate-900 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-sky-400/40 dark:hover:text-white sm:flex"
        >
          <Search className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
          <span>Quick Search &amp; Actions</span>
          <kbd className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Ctrl+K
          </kbd>
        </button>

        {/* Update badge + Theme Toggle + Window Controls */}
        <div className="titlebar-no-drag flex items-center gap-1">
          {hasUpdate ? (
            <button
              type="button"
              onClick={() => void openUpdateDownload()}
              title={`Download update v${updateInfo?.latestVersion}`}
              className="mr-1 inline-flex items-center gap-1 rounded-full bg-[#3b6df6] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
            >
              <ArrowUpCircle className="h-3 w-3" />
              <span>Update v{updateInfo?.latestVersion}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {isLightTheme ? (
              <Moon className="h-3.5 w-3.5 text-[#3b6df6]" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-sky-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void openMiniPlayer()}
            title="Open Mini-Player (380×136)"
            aria-label="Open Mini-Player"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize Window"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleMaximize}
            aria-label="Maximize Window"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Square className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Window"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-rose-500 hover:text-white dark:text-slate-300"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Update Available Banner */}
      {hasUpdate && !updateBannerDismissed ? (
        <div
          role="status"
          aria-label="Update available"
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#3b6df6]/25 bg-[#3b6df6]/10 px-4 py-2 text-xs text-slate-800 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-slate-100"
        >
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
            <span>
              <strong>New version available: v{updateInfo?.latestVersion}</strong>{' '}
              <span className="text-slate-600 dark:text-slate-300">
                (installed: v{updateInfo?.currentVersion})
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void openUpdateDownload()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
            >
              <Download className="h-3 w-3" />
              <span>Download Update</span>
            </button>
            <button
              type="button"
              onClick={() => setView('settings')}
              className="apple-glass-pill rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Details
            </button>
            <button
              type="button"
              onClick={dismissUpdateBanner}
              aria-label="Dismiss update notification"
              className="rounded-full p-1 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Workspace: Sidebar + Content */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="apple-glass flex w-60 shrink-0 flex-col border-y-0 border-l-0 border-r border-slate-900/10 p-3 dark:border-white/10">
          <nav aria-label="Primary Navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#3b6df6]/15 text-[#2563eb] ring-1 ring-[#3b6df6]/30 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/35'
                      : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        active
                          ? 'text-[#3b6df6] dark:text-sky-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.id === 'liked' && likedSongs.length > 0 && (
                    <span className="rounded-full bg-[#3b6df6]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300">
                      {likedSongs.length}
                    </span>
                  )}
                  {item.id === 'settings' && hasUpdate && (
                    <span className="h-2 w-2 rounded-full bg-[#3b6df6] dark:bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Pinned Stations */}
          <div className="mt-6 flex min-h-0 flex-1 flex-col">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pinned Stations ({pinnedStations.length})
            </p>
            <div className="flex-1 space-y-1 overflow-y-auto pr-1">
              {pinnedStations.length === 0 ? (
                <p className="px-3 text-[11px] text-slate-500 dark:text-slate-400">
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
                          ? 'bg-[#3b6df6]/15 font-semibold text-[#2563eb] dark:bg-sky-500/20 dark:text-sky-300'
                          : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                      }`}
                    >
                      <Pin className="h-3 w-3 shrink-0 text-[#3b6df6] dark:text-sky-400" />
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
          className="apple-glass-dock fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium text-slate-900 dark:text-sky-100"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
