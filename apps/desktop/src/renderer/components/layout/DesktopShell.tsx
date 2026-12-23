import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { isSafeExternalUrl, type ArtistDiscoveryMatch, type Station } from '@ez2listen/core';
import {
  ArrowLeft,
  ArrowUpCircle,
  ChevronDown,
  CloudMoon,
  Command,
  Compass,
  Disc3,
  Download,
  ExternalLink,
  Globe,
  Globe2,
  Headphones,
  Heart,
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
  Sliders,
  Sparkles,
  Square,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import '../../styles/globals.css';
import { usePlayerStore, type DesktopView } from '../../store/use-player-store';
import {
  ALL_CATEGORIES,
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
import { BrandLogo } from '../BrandLogo';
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
import { TravelPacksView } from '../../views/TravelPacksView';

const PRIMARY_SIDEBAR_ITEMS: ReadonlyArray<{
  id: DesktopView;
  label: string;
  icon: typeof Radio;
}> = [
  { id: 'discover', label: 'Radio', icon: Radio },
  { id: 'directory', label: 'Directory', icon: Globe2 },
  { id: 'sources', label: 'Sources', icon: Layers },
  { id: 'offline', label: 'Offline', icon: Plane },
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

interface CachedRemoteDiscovery {
  stations: Station[];
  artistMatch: ArtistDiscoveryMatch | null;
}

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
                      <span>
                        Search live stations &amp; bands for &ldquo;{filterText.trim()}&rdquo;
                      </span>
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
                          isSelected ? 'ring-2 ring-[#3b6df6] dark:ring-sky-400' : ''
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

interface DiscoverHomeViewProps {
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
}

function DiscoverHomeView({
  selectedCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchQueryChange,
}: DiscoverHomeViewProps) {
  const stations = usePlayerStore((s) => s.stations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const previewingUrl = usePlayerStore((s) => s.previewingUrl);
  const playStation = usePlayerStore((s) => s.playStation);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const pinStation = usePlayerStore((s) => s.pinStation);
  const unpinStation = usePlayerStore((s) => s.unpinStation);
  const playPreview = usePlayerStore((s) => s.playPreview);
  const stopPreview = usePlayerStore((s) => s.stopPreview);

  const [remoteStations, setRemoteStations] = useState<Station[]>([]);
  const [artistMatch, setArtistMatch] = useState<ArtistDiscoveryMatch | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const remoteCacheRef = useRef<Map<string, CachedRemoteDiscovery>>(new Map());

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

  // Live remote discovery via IPC searchStations + searchArtist when opening a More Genre or typing in search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    const catDef = getCategoryById(selectedCategoryId);
    const bridge = typeof window !== 'undefined' ? window.ez2listen : undefined;

    let cacheKey: string | null = null;
    let queryTerm = '';
    let searchOpts: { tag?: string; discoverRemote?: boolean } | null = null;
    let shouldSearchArtist = false;
    let debounceMs = 0;

    if (trimmed.length >= 2) {
      cacheKey = `q:${trimmed.toLowerCase()}`;
      queryTerm = trimmed;
      searchOpts = { discoverRemote: true };
      shouldSearchArtist = true;
      debounceMs = 280;
    } else if (!trimmed && catDef?.radioBrowserTag) {
      cacheKey = `tag:${catDef.radioBrowserTag}`;
      queryTerm = catDef.radioBrowserTag;
      searchOpts = { tag: catDef.radioBrowserTag, discoverRemote: true };
      shouldSearchArtist = false;
      debounceMs = 0;
    }

    if (!cacheKey || !searchOpts || !bridge?.searchStations) {
      setRemoteStations([]);
      setArtistMatch(null);
      setLoadingRemote(false);
      return;
    }

    const cached = remoteCacheRef.current.get(cacheKey);
    if (cached) {
      setRemoteStations(cached.stations);
      setArtistMatch(cached.artistMatch);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setRemoteStations([]);
    setArtistMatch(null);
    setLoadingRemote(true);

    const timerId = window.setTimeout(() => {
      const stationsPromise = bridge
        .searchStations(queryTerm, searchOpts)
        .then((list) => (Array.isArray(list) ? list : []))
        .catch(() => [] as Station[]);

      const artistPromise =
        shouldSearchArtist && typeof bridge.searchArtist === 'function'
          ? bridge.searchArtist(queryTerm).catch(() => null)
          : Promise.resolve<ArtistDiscoveryMatch | null>(null);

      void Promise.all([stationsPromise, artistPromise])
        .then(([safeList, artist]) => {
          if (safeList.length > 0 || artist !== null) {
            remoteCacheRef.current.set(cacheKey, {
              stations: safeList,
              artistMatch: artist,
            });
          }
          if (!cancelled) {
            setRemoteStations(safeList);
            setArtistMatch(artist);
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

  const searchHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const station of stations) {
      map.set(
        station.id,
        [
          station.name,
          station.brandName ?? '',
          station.description ?? '',
          station.providerId,
          ...station.tags,
        ]
          .join(' ')
          .toLowerCase(),
      );
    }
    return map;
  }, [stations]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matched = stations.filter((station) =>
      (searchHaystacks.get(station.id) ?? '').includes(q),
    );
    return dedupeAndSortStations(matched, remoteStations, pinnedIds, searchQuery);
  }, [stations, searchHaystacks, remoteStations, searchQuery, pinnedIds]);

  const artistCategory = useMemo(() => {
    const tag = artistMatch?.mappedTag?.trim().toLowerCase();
    if (!tag) return null;
    const direct = ALL_CATEGORIES.find(
      (cat) => cat.radioBrowserTag?.toLowerCase() === tag || cat.id.toLowerCase() === tag
    );
    if (direct) return direct;
    const fallbackId: Partial<Record<string, CategoryId>> = {
      world: 'world-pop',
      pop: 'world-pop',
      rock: 'indie-rock',
      alternative: 'indie-rock',
      electronic: 'electronic-synth',
      jazz: 'jazz-lounge',
      classical: 'classical-piano',
      chill: 'chill-lofi',
    };
    const mappedId = fallbackId[tag];
    return mappedId ? getCategoryById(mappedId) : null;
  }, [artistMatch]);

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
    onSelectCategory(categoryId);
    if (categoryId !== null) {
      onSearchQueryChange('');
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
    <section className="mx-auto w-full max-w-5xl space-y-7 px-4 py-6 pb-6 sm:px-6">
      {/* Refined 1-Line Apple Radio Header */}
      <div className="px-1">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Radio
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Zero-ad world stations &amp; offline sleep soundscapes — free for everyone.
        </p>
      </div>

      {/* Category-First Home View */}
      {!isSearchMode && !hasOpenCategory ? (
        <div className="space-y-8">
          {/* Your Favorite / Pinned Stations */}
          {pinnedStations.length > 0 ? (
            <div aria-label="Your Favorite Stations">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Favorite Stations
                </h2>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  {pinnedStations.length} saved
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pinnedStations.map(({ station }) => {
                  const isActive = activeStation?.id === station.id;
                  const isLivePlaying = isActive && isPlaying;
                  return (
                    <article
                      key={station.id}
                      className={`apple-glass-card group flex items-center justify-between gap-2.5 rounded-3xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                        isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleStationClick(station)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                      >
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
                            {isLivePlaying ? 'Playing now' : formatStationSubtitle(station)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePin(station)}
                        aria-label={`Unpin ${station.name}`}
                        title="Remove from favorites"
                        className="shrink-0 rounded-xl bg-[#3b6df6]/12 p-2 text-[#3b6df6] transition hover:bg-rose-500/12 hover:text-rose-500 dark:bg-sky-400/15 dark:text-sky-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                      >
                        <Pin className="h-4 w-4 fill-current" />
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Featured Live Strip */}
          {featuredStations.length > 0 ? (
            <div>
              <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Featured Live
              </h2>
              <div className="grid gap-3.5 sm:grid-cols-3">
                {featuredStations.map((station) => {
                  const isActive = activeStation?.id === station.id;
                  const isLivePlaying = isActive && isPlaying;
                  const isPinned = pinnedIds.has(station.id);
                  return (
                    <div
                      key={station.id}
                      className={`apple-glass-card group flex items-center justify-between gap-2 rounded-3xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                        isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleStationClick(station)}
                        className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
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

                      <button
                        type="button"
                        onClick={() => handleTogglePin(station)}
                        aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                        title={isPinned ? 'Remove from favorites' : 'Save to favorites'}
                        className={`shrink-0 rounded-xl p-2 transition ${
                          isPinned
                            ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                            : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200'
                        }`}
                      >
                        <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Browse by Category + More Genres Modal */}
          <div>
            <div className="mb-3.5 flex items-center justify-between gap-3 px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Browse by Category
              </h2>
              <MoreGenresPicker
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={(id) => handleSelectCategory(id)}
                onSearchBandOrStation={(q) => {
                  onSelectCategory(null);
                  onSearchQueryChange(q);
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
                        <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                          {category.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                          {catStations.length}{' '}
                          {catStations.length === 1 ? 'station' : 'stations'}
                        </p>
                      </div>

                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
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
                  onSelectCategory(null);
                  onSearchQueryChange('');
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
                  onSelectCategory(null);
                  onSearchQueryChange(q);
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

          {/* Band / Artist Discovery Match Card in Search Mode */}
          {isSearchMode && artistMatch ? (
            <div
              aria-label={`Band match: ${artistMatch.name}`}
              className="apple-glass-card rounded-3xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  {artistMatch.artworkUrl ? (
                    <img
                      src={artistMatch.artworkUrl}
                      alt={artistMatch.name}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
                    />
                  ) : (
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                      style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
                    >
                      <Music2 className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                        {artistMatch.name}
                      </h3>
                      <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                        {artistMatch.genre}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {displayedStations.length > 0
                        ? `Direct artist radio & ${artistMatch.genre} stations`
                        : `Artist match · ${artistMatch.genre}`}
                    </p>
                  </div>
                </div>

                {artistCategory ? (
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(artistCategory.id)}
                    className="apple-glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/90"
                  >
                    <Music2 className="h-3.5 w-3.5" />
                    <span>Browse {artistCategory.title}</span>
                  </button>
                ) : null}
              </div>

              {artistMatch.tracks.some((t) => Boolean(t.previewUrl)) ? (
                <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-900/8 pt-3 dark:border-white/10">
                  {artistMatch.tracks
                    .filter((track) => Boolean(track.previewUrl))
                    .slice(0, 4)
                    .map((track) => {
                      const isPreviewActive = Boolean(
                        track.previewUrl && previewingUrl === track.previewUrl
                      );
                      return (
                        <button
                          key={track.canonicalKey}
                          type="button"
                          onClick={() => {
                            if (isPreviewActive) {
                              stopPreview();
                              return;
                            }
                            if (track.previewUrl) {
                              void playPreview(track.previewUrl);
                            }
                          }}
                          aria-label={
                            isPreviewActive
                              ? `Stop preview ${track.title}`
                              : `Preview ${track.title}`
                          }
                          className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                            isPreviewActive
                              ? 'bg-[#3b6df6] text-white shadow-sm'
                              : 'apple-glass-pill text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white'
                          }`}
                        >
                          {isPreviewActive ? (
                            <Square className="h-3 w-3 shrink-0 fill-current" />
                          ) : (
                            <Play className="h-3 w-3 shrink-0 fill-current" />
                          )}
                          <span className="truncate">{track.title}</span>
                        </button>
                      );
                    })}
                </div>
              ) : null}

              {artistMatch.albums && artistMatch.albums.length > 0 ? (
                <div className="mt-3.5 border-t border-slate-900/8 pt-3 dark:border-white/10">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <Disc3 className="h-3.5 w-3.5" />
                      <span>Albums</span>
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      Apple Music
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {artistMatch.albums.map((album) => {
                      const safeUrl =
                        album.appleMusicUrl && isSafeExternalUrl(album.appleMusicUrl)
                          ? album.appleMusicUrl
                          : null;
                      const metaParts = [
                        album.releaseYear !== undefined ? String(album.releaseYear) : null,
                        album.trackCount !== undefined
                          ? `${album.trackCount} ${album.trackCount === 1 ? 'track' : 'tracks'}`
                          : null,
                      ].filter(Boolean);
                      const subtitleText = metaParts.join(' · ') || album.artist;
                      const cardContent = (
                        <>
                          {album.artworkUrl ? (
                            <img
                              src={album.artworkUrl}
                              alt={album.title}
                              className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
                            />
                          ) : (
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                              style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
                            >
                              <Disc3 className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {album.title}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {subtitleText}
                            </p>
                          </div>
                          {safeUrl ? (
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-[#3b6df6] dark:text-slate-500 dark:group-hover:text-sky-300" />
                          ) : null}
                        </>
                      );

                      if (safeUrl) {
                        return (
                          <button
                            key={album.id}
                            type="button"
                            onClick={() => void window.ez2listen?.openExternalUrl(safeUrl)}
                            aria-label={`Open album ${album.title}`}
                            className="apple-glass-pill group flex items-center gap-2.5 rounded-2xl p-2 text-left transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:hover:bg-slate-800/90"
                          >
                            {cardContent}
                          </button>
                        );
                      }

                      return (
                        <div
                          key={album.id}
                          className="apple-glass-pill flex items-center gap-2.5 rounded-2xl p-2 text-left"
                        >
                          {cardContent}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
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
                Try another station, genre, or band name, or return to all categories.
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
                      <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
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
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const settings = usePlayerStore((s) => s.settings);
  const updateSettings = usePlayerStore((s) => s.updateSettings);
  const isFullscreen = usePlayerStore((s) => s.isFullscreen);
  const toastMessage = usePlayerStore((s) => s.toastMessage);
  const updateInfo = usePlayerStore((s) => s.updateInfo);
  const updateBannerDismissed = usePlayerStore((s) => s.updateBannerDismissed);
  const dismissUpdateBanner = usePlayerStore((s) => s.dismissUpdateBanner);
  const openUpdateDownload = usePlayerStore((s) => s.openUpdateDownload);
  const eqPanelOpen = usePlayerStore((s) => s.eqPanelOpen);
  const toggleEqPanel = usePlayerStore((s) => s.toggleEqPanel);
  const toggleCommandPalette = usePlayerStore((s) => s.toggleCommandPalette);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const openMiniPlayer = usePlayerStore((s) => s.openMiniPlayer);
  const closeShareModal = usePlayerStore((s) => s.closeShareModal);
  const stations = usePlayerStore((s) => s.stations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const playStation = usePlayerStore((s) => s.playStation);
  const showToast = usePlayerStore((s) => s.showToast);
  const brokenUndoToast = usePlayerStore((s) => s.brokenUndoToast);
  const streamErrorPrompt = usePlayerStore((s) => s.streamErrorPrompt);
  const feedbackErrorToast = usePlayerStore((s) => s.feedbackErrorToast);
  const reportStationBroken = usePlayerStore((s) => s.reportStationBroken);
  const undoReportStationBroken = usePlayerStore((s) => s.undoReportStationBroken);
  const dismissStreamErrorPrompt = usePlayerStore((s) => s.dismissStreamErrorPrompt);
  const dismissBrokenUndoToast = usePlayerStore((s) => s.dismissBrokenUndoToast);
  const dismissFeedbackErrorToast = usePlayerStore((s) => s.dismissFeedbackErrorToast);

  useEffect(() => {
    if (!brokenUndoToast) return;
    const delay = Math.max(500, brokenUndoToast.expiresAtMs - Date.now());
    const timer = window.setTimeout(() => dismissBrokenUndoToast(), delay);
    return () => window.clearTimeout(timer);
  }, [brokenUndoToast, dismissBrokenUndoToast]);

  useEffect(() => {
    if (!feedbackErrorToast) return;
    const timer = window.setTimeout(() => dismissFeedbackErrorToast(), 4500);
    return () => window.clearTimeout(timer);
  }, [feedbackErrorToast, dismissFeedbackErrorToast]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeepLinkTarget, setPendingDeepLinkTarget] = useState<string | null>(null);

  useEffect(() => {
    const handleDeepLink = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          action?: string;
          stationId?: string | null;
          soundscapeId?: string | null;
        }>
      ).detail;
      if (!detail || typeof detail !== 'object') return;
      if (detail.action === 'station' && detail.stationId) {
        setPendingDeepLinkTarget(detail.stationId.trim());
      } else if (detail.action === 'soundscape' && detail.soundscapeId) {
        setPendingDeepLinkTarget(`soundscape:${detail.soundscapeId.trim()}`);
      } else if (detail.stationId) {
        setPendingDeepLinkTarget(detail.stationId.trim());
      }
    };

    window.addEventListener('ez2listen:deep-link', handleDeepLink);
    return () => window.removeEventListener('ez2listen:deep-link', handleDeepLink);
  }, []);

  useEffect(() => {
    if (!pendingDeepLinkTarget || stations.length === 0) return;
    const targetLower = pendingDeepLinkTarget.toLowerCase();
    const matched = stations.find(
      (s) =>
        s.id.toLowerCase() === targetLower ||
        (s.slug !== undefined && s.slug.toLowerCase() === targetLower) ||
        s.remoteId.toLowerCase() === targetLower ||
        (!targetLower.includes(':') && s.id.toLowerCase() === `soundscape:${targetLower}`),
    );
    if (!matched) return;
    setPendingDeepLinkTarget(null);
    void playStation(matched);
    showToast(`Listening together: ${matched.name}`);
  }, [pendingDeepLinkTarget, stations, playStation, showToast]);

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
      : false;
  const isDarkTheme = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
  const isLightTheme = !isDarkTheme;
  const hasUpdate = updateInfo?.status === 'update-available' && Boolean(updateInfo.latestVersion);

  const handleToggleTheme = () => {
    void updateSettings({ theme: isLightTheme ? 'dark' : 'light' });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0 && activeView !== 'discover') {
      setView('discover');
    }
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
      {/* Native-feeling Full-Width Titlebar with Windows Caption Controls */}
      <header className="titlebar-drag flex h-12 w-full shrink-0 items-center gap-3 border-b border-white/70 bg-white/70 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/80">
        {/* Left: Brand button aligned with Sidebar width */}
        <div className="flex h-full w-[68px] shrink-0 items-center justify-center lg:w-60 lg:justify-start lg:px-3">
          <button
            type="button"
            onClick={() => {
              setView('discover');
              setSelectedCategoryId(null);
              setSearchQuery('');
            }}
            aria-label="EZ2Listen Home"
            title="EZ2Listen"
            className="titlebar-no-drag flex items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-slate-900/5 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:hover:bg-white/10"
          >
            <BrandLogo
              size="sm"
              showWordmark
              wordmarkClassName="hidden text-sm font-bold tracking-tight text-slate-900 dark:text-white lg:inline"
            />
          </button>
        </div>

        {/* Center: Search */}
        <div className="flex min-w-0 flex-1 items-center justify-center px-2">
          <div className="titlebar-no-drag relative w-full max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search stations, genres, or bands..."
              aria-label="Search stations, genres, or bands"
              className="apple-glass-pill h-9 w-full rounded-full pl-10 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100 dark:placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                title="Clear search"
                className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Right: Update pill, Theme toggle, Mini-player, flush Windows Caption Controls */}
        <div className="titlebar-no-drag flex h-full shrink-0 items-center">
          <div className="flex items-center gap-1.5 pr-2">
            {hasUpdate ? (
              <button
                type="button"
                onClick={() => void openUpdateDownload()}
                title={`Download update v${updateInfo?.latestVersion}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <ArrowUpCircle className="h-4 w-4" />
                <span className="hidden lg:inline">v{updateInfo?.latestVersion}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
              title={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
              className="apple-glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
            >
              {isLightTheme ? (
                <Moon className="h-4 w-4 text-[#3b6df6]" />
              ) : (
                <Sun className="h-4 w-4 text-sky-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void openMiniPlayer()}
              title="Open Mini-Player (380×136)"
              aria-label="Open Mini-Player"
              className="apple-glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-white hover:text-[#3b6df6] focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-sky-300"
            >
              <PictureInPicture2 className="h-4 w-4" />
            </button>
          </div>

          {/* Windows 11 Flush Caption Buttons */}
          <div className="flex h-full items-center">
            <button
              type="button"
              onClick={handleMinimize}
              aria-label="Minimize Window"
              title="Minimize"
              className="flex h-12 w-12 items-center justify-center rounded-none text-slate-700 transition-colors hover:bg-slate-900/8 hover:text-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleMaximize}
              aria-label="Maximize Window"
              title="Maximize"
              className="flex h-12 w-12 items-center justify-center rounded-none text-slate-700 transition-colors hover:bg-slate-900/8 hover:text-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Square className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Window"
              title="Close"
              className="flex h-12 w-12 items-center justify-center rounded-none text-slate-700 transition-colors hover:bg-[#e81123] hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#e81123] dark:text-slate-300 dark:hover:bg-[#e81123] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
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

      {/* Sidebar + Scrollable Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="flex w-[68px] shrink-0 flex-col border-r border-white/60 bg-white/50 px-2.5 py-3 backdrop-blur-xl transition-[width] duration-200 dark:border-white/10 dark:bg-[#0d1426]/60 lg:w-60 lg:px-3">
          <nav
            aria-label="Primary Navigation"
            className="flex min-h-0 flex-1 flex-col justify-between gap-4"
          >
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
              <div className="flex flex-col gap-1">
                {PRIMARY_SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      aria-label={item.label}
                      aria-current={active ? 'page' : undefined}
                      title={item.label}
                      className={`relative flex h-10 w-full shrink-0 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] lg:justify-start ${
                        active
                          ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                          : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="hidden truncate lg:inline">{item.label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setView('liked')}
                  aria-label="Liked Songs"
                  aria-current={activeView === 'liked' ? 'page' : undefined}
                  title={
                    likedSongs.length > 0 ? `Liked Songs (${likedSongs.length})` : 'Liked Songs'
                  }
                  className={`relative flex h-10 w-full shrink-0 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] lg:justify-start ${
                    activeView === 'liked'
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Heart
                    className={`h-[18px] w-[18px] shrink-0 ${
                      activeView === 'liked' ? 'text-current' : 'text-rose-500'
                    }`}
                  />
                  <span className="hidden truncate lg:inline">Liked Songs</span>
                  <span
                    className={`ml-auto hidden rounded-full px-2 py-0.5 text-[11px] font-semibold lg:inline-flex ${
                      activeView === 'liked'
                        ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                        : 'bg-slate-900/8 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {likedSongs.length}
                  </span>
                  {likedSongs.length > 0 ? (
                    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white lg:hidden">
                      {likedSongs.length > 99 ? '99+' : likedSongs.length}
                    </span>
                  ) : null}
                </button>
              </div>

              {/* Tools Group */}
              <div
                role="group"
                aria-label="Tools"
                className="border-t border-slate-900/8 pt-3 dark:border-white/10"
              >
                <p className="mb-1.5 hidden px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 lg:block">
                  Tools
                </p>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={toggleEqPanel}
                    aria-label="10-Band Equalizer"
                    aria-pressed={eqPanelOpen}
                    title="10-Band Equalizer"
                    className={`relative flex h-10 w-full shrink-0 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] lg:justify-start ${
                      eqPanelOpen
                        ? 'bg-[#3b6df6]/12 text-[#3b6df6] ring-1 ring-[#3b6df6]/25 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/30'
                        : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                    }`}
                  >
                    <Sliders className="h-[18px] w-[18px] shrink-0" />
                    <span className="hidden truncate lg:inline">Equalizer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCommandPalette(true)}
                    aria-label="Command Palette"
                    title="Command Palette (Ctrl+K)"
                    className="relative flex h-10 w-full shrink-0 items-center justify-center gap-2.5 rounded-xl px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-900/6 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white lg:justify-start"
                  >
                    <Command className="h-[18px] w-[18px] shrink-0" />
                    <span className="hidden whitespace-nowrap lg:inline">Command Palette</span>
                    <kbd className="ml-auto hidden shrink-0 rounded-md border border-slate-900/10 bg-white/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 lg:inline-flex">
                      Ctrl+K
                    </kbd>
                  </button>
                </div>
              </div>
            </div>

            {/* Settings Pinned to Bottom */}
            <div className="border-t border-slate-900/8 pt-2.5 dark:border-white/10">
              <button
                type="button"
                onClick={() => setView('settings')}
                aria-label="Settings"
                aria-current={activeView === 'settings' ? 'page' : undefined}
                title={hasUpdate ? 'Settings (Update available)' : 'Settings'}
                className={`relative flex h-10 w-full shrink-0 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] lg:justify-start ${
                  activeView === 'settings'
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <Settings className="h-[18px] w-[18px] shrink-0" />
                <span className="hidden truncate lg:inline">Settings</span>
                {hasUpdate ? (
                  <span
                    aria-hidden="true"
                    className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full lg:static lg:ml-auto ${
                      activeView === 'settings'
                        ? 'bg-sky-300 dark:bg-slate-950'
                        : 'bg-[#3b6df6] dark:bg-sky-400'
                    }`}
                  />
                ) : null}
              </button>
            </div>
          </nav>
        </aside>

        {/* Scrollable Main Workspace */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          {activeView === 'discover' && (
            <DiscoverHomeView
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
            />
          )}
          {activeView === 'directory' && (
            <div className="mx-auto h-full max-w-5xl">
              <WorldDirectoryView />
            </div>
          )}
          {activeView === 'sources' && (
            <div className="mx-auto h-full max-w-5xl">
              <MultiSourcesView />
            </div>
          )}
          {activeView === 'offline' && (
            <div className="mx-auto h-full max-w-5xl">
              <TravelPacksView />
            </div>
          )}
          {activeView === 'liked' && (
            <div className="mx-auto h-full max-w-5xl">
              <LikedSongsView />
            </div>
          )}
          {activeView === 'settings' && (
            <div className="mx-auto h-full max-w-5xl">
              <SettingsView />
            </div>
          )}
        </main>
      </div>

      {/* Docked Player Bar & Drawers/Modals */}
      <PlayerBar />
      <EqPanel />
      <ShareModal />
      <CommandPalette />

      {/* Stream Error Auto-Prompt, Broken Undo Toast & Daily Cap Notice */}
      {streamErrorPrompt && (
        <div
          role="status"
          className="apple-glass-dock fixed bottom-[8.5rem] left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl border border-amber-500/30 bg-slate-900/95 px-4 py-2 text-xs text-amber-200 shadow-lg"
        >
          <span>&ldquo;{streamErrorPrompt.stationName}&rdquo; appears offline. Mark as broken?</span>
          <button
            type="button"
            onClick={() => {
              const target =
                stations.find((s) => s.id === streamErrorPrompt.stationId) ?? activeStation;
              if (target) {
                void reportStationBroken(target, 'no_audio');
              } else {
                dismissStreamErrorPrompt();
              }
            }}
            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
          >
            Mark broken
          </button>
          <button
            type="button"
            onClick={dismissStreamErrorPrompt}
            className="rounded-lg px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      )}

      {brokenUndoToast && (
        <div
          role="status"
          className="apple-glass-dock fixed bottom-[6.25rem] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-slate-900/95 px-4 py-2 text-xs text-slate-100 shadow-lg"
        >
          <span>Hidden &ldquo;{brokenUndoToast.stationName}&rdquo; (not working).</span>
          <button
            type="button"
            onClick={() => void undoReportStationBroken(brokenUndoToast.stationId)}
            className="rounded-full bg-[#3b6df6] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#2b5ce6]"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={dismissBrokenUndoToast}
            aria-label="Dismiss"
            className="rounded-full p-0.5 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {feedbackErrorToast === 'daily_cap' && (
        <div
          role="status"
          className="apple-glass-dock fixed bottom-[6.25rem] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-rose-500/30 bg-slate-900/95 px-4 py-2 text-xs text-rose-200 shadow-lg"
        >
          <span>Daily broken-report limit reached (10/day).</span>
          <button
            type="button"
            onClick={dismissFeedbackErrorToast}
            aria-label="Dismiss"
            className="rounded-full p-0.5 text-rose-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="apple-glass-dock fixed bottom-[6.25rem] left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium text-slate-900 dark:text-sky-100"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
