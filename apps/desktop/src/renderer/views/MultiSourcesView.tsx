import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, Pin, Play, Plus, Radio, ShieldCheck, Upload, Waves } from 'lucide-react';
import {
  PROVIDER_METADATA,
  exportStationsToM3u,
  parseM3uPlaylist,
  parseOpmlPlaylist,
  sortStationsByCommunityRating,
  type ProviderId,
} from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';
import { StationFeedbackBar } from '../components/StationFeedbackBar';

type SourceTab =
  | 'all'
  | 'flac'
  | 'somafm'
  | 'curated'
  | 'indie'
  | 'romania'
  | 'soundscape'
  | 'custom';

const TABS: ReadonlyArray<{ id: SourceTab; label: string }> = [
  { id: 'all', label: 'All Zero-Ad' },
  { id: 'flac', label: 'FLAC Lossless (RP · FLAC Showcase · Rondo)' },
  { id: 'somafm', label: 'SomaFM' },
  { id: 'curated', label: 'Public & Curated (FIP · France Musique · Concertzender · Public)' },
  { id: 'indie', label: 'Indie & Community (NTS · Nightride · Indie)' },
  { id: 'romania', label: 'Romania RO' },
  { id: 'soundscape', label: '0-MB Music & Soundscapes (21)' },
  { id: 'custom', label: 'Custom URL / M3U / OPML' },
];

const FLAC_PROVIDER_IDS: readonly ProviderId[] = ['radioparadise', 'flacradio', 'rondo'];
const PUBLIC_CURATED_PROVIDER_IDS: readonly ProviderId[] = [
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
const INDIE_COMMUNITY_PROVIDER_IDS: readonly ProviderId[] = ['nts', 'nightride', 'indieradio'];

export function MultiSourcesView() {
  const stations = usePlayerStore((s) => s.stations);
  const customStations = usePlayerStore((s) => s.customStations);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const pinnedStations = usePlayerStore((s) => s.pinnedStations);
  const playStation = usePlayerStore((s) => s.playStation);
  const pinStation = usePlayerStore((s) => s.pinStation);
  const unpinStation = usePlayerStore((s) => s.unpinStation);
  const addCustomStation = usePlayerStore((s) => s.addCustomStation);
  const showToast = usePlayerStore((s) => s.showToast);
  const stationFeedback = usePlayerStore((s) => s.stationFeedback);
  const locallyHiddenStationIds = usePlayerStore((s) => s.locallyHiddenStationIds);
  const voteStation = usePlayerStore((s) => s.voteStation);
  const reportStationBroken = usePlayerStore((s) => s.reportStationBroken);

  const [tab, setTab] = useState<SourceTab>('all');
  const [sortByRating, setSortByRating] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customTags, setCustomTags] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [importingPlaylist, setImportingPlaylist] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pinnedIds = useMemo(
    () => new Set(pinnedStations.map((p) => p.station.id)),
    [pinnedStations]
  );

  const hiddenSet = useMemo(() => new Set(locallyHiddenStationIds), [locallyHiddenStationIds]);

  const combinedStations = useMemo(() => {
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
    const base = combinedStations.filter((station) => {
      if (tab === 'all') return true;
      if (tab === 'flac') {
        return (
          FLAC_PROVIDER_IDS.includes(station.providerId) ||
          station.streams.some((s) => s.codec === 'FLAC')
        );
      }
      if (tab === 'somafm') return station.providerId === 'somafm';
      if (tab === 'curated') {
        return PUBLIC_CURATED_PROVIDER_IDS.includes(station.providerId);
      }
      if (tab === 'indie') {
        return INDIE_COMMUNITY_PROVIDER_IDS.includes(station.providerId);
      }
      if (tab === 'romania') {
        return (
          station.countryCode?.toUpperCase() === 'RO' ||
          station.providerId === 'radiobrowser'
        );
      }
      if (tab === 'soundscape') return station.providerId === 'soundscape';
      if (tab === 'custom') return station.providerId === 'custom';
      return true;
    });
    return sortByRating ? sortStationsByCommunityRating(base, stationFeedback) : base;
  }, [combinedStations, tab, sortByRating, stationFeedback]);

  const handleAddCustom = async (e: FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    setSubmitting(true);
    try {
      const tags = customTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const created = await addCustomStation({
        name: customName.trim() || 'Custom Stream',
        url: customUrl.trim(),
        tags,
      });
      if (created) {
        setCustomName('');
        setCustomUrl('');
        setCustomTags('');
        setTab('custom');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportPlaylistFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportingPlaylist(true);
    try {
      const content = await file.text();
      const lowerName = file.name.toLowerCase();
      const parsed =
        lowerName.endsWith('.opml') || lowerName.endsWith('.xml') || content.trimStart().startsWith('<')
          ? parseOpmlPlaylist(content)
          : parseM3uPlaylist(content);

      if (parsed.length === 0) {
        showToast('No valid http/https radio streams found in playlist.');
        return;
      }

      let importedCount = 0;
      for (const item of parsed.slice(0, 50)) {
        const streamUrl = item.streams[0]?.url;
        if (!streamUrl) continue;
        const created = await addCustomStation({
          name: item.name,
          url: streamUrl,
          tags: item.tags,
          description: item.description,
        });
        if (created) importedCount += 1;
      }
      showToast(`Imported ${importedCount} station${importedCount === 1 ? '' : 's'} from ${file.name}.`);
      setTab('custom');
    } finally {
      setImportingPlaylist(false);
    }
  };

  const handleExportM3u = () => {
    const targets = customStations.length > 0 ? customStations : pinnedStations.map((p) => p.station);
    if (targets.length === 0) {
      showToast('Add custom or pinned stations first to export an M3U playlist.');
      return;
    }
    const m3uContent = exportStationsToM3u(targets);
    const blob = new Blob([m3uContent], { type: 'audio/x-mpegurl;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ez2listen-stations.m3u';
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${targets.length} stations to ez2listen-stations.m3u.`);
  };

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header>
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
          <ShieldCheck className="h-3 w-3" />
          Verified Zero-Ad &amp; Lobby-Safe Sources
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Multi-Source Radio &amp; Soundscapes
          </h1>
          <button
            type="button"
            onClick={() => setSortByRating((v) => !v)}
            aria-pressed={sortByRating}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              sortByRating
                ? 'bg-[#3b6df6] text-white'
                : 'apple-glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            👍 {sortByRating ? 'Top Rated' : 'Default'}
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Radio Paradise, Lossless FLAC Showcase &amp; Rondo Classic FLAC, France Musique,
          Concertzender, World Public Radio, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR,
          Dublab, NTS, Nightride FM, Independent &amp; Community, 21 0-MB Soundscapes, and M3U/OPML imports.
        </p>
      </header>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Custom Stream Form */}
      {tab === 'custom' && (
        <form
          onSubmit={(e) => void handleAddCustom(e)}
          className="apple-glass-card grid gap-3 rounded-3xl p-4 md:grid-cols-4"
        >
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Station name (e.g. Studio Jazz)"
            className="rounded-xl border border-slate-900/10 bg-white/75 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#3b6df6] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:border-sky-400"
          />
          <input
            type="url"
            required
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://stream.example.com/live.mp3 or .m3u/.pls"
            className="rounded-xl border border-slate-900/10 bg-white/75 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#3b6df6] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:border-sky-400 md:col-span-2"
          />
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2b5ce6] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Adding...' : 'Add Stream'}
          </button>
          <input
            type="text"
            value={customTags}
            onChange={(e) => setCustomTags(e.target.value)}
            placeholder="Optional tags (comma-separated: jazz, chill, hi-fi)"
            className="rounded-xl border border-slate-900/10 bg-white/75 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#3b6df6] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:border-sky-400 md:col-span-2"
          />
          <div className="flex flex-wrap items-center justify-end gap-2 md:col-span-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".m3u,.m3u8,.opml,.xml"
              onChange={(e) => void handleImportPlaylistFile(e)}
              className="hidden"
              aria-label="Import M3U or OPML playlist file"
            />
            <button
              type="button"
              disabled={importingPlaylist}
              onClick={() => fileInputRef.current?.click()}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-[#3b6df6] disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              <Upload className="h-3.5 w-3.5" />
              {importingPlaylist ? 'Importing...' : 'Import M3U / OPML'}
            </button>
            <button
              type="button"
              onClick={handleExportM3u}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              <Download className="h-3.5 w-3.5" />
              Export M3U
            </button>
          </div>
        </form>
      )}

      {/* Station Grid */}
      {filtered.length === 0 ? (
        <div className="apple-glass-card rounded-3xl p-8 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">No stations in this source yet.</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add a custom .m3u, .pls, or direct stream URL above, or switch to another provider tab.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((station) => {
            const isActive = activeStation?.id === station.id;
            const isPinned = pinnedIds.has(station.id);
            const meta = PROVIDER_METADATA[station.providerId];
            return (
              <div
                key={station.id}
                className={`apple-glass-card flex flex-col justify-between rounded-3xl p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isActive ? 'ring-2 ring-[#3b6df6]/55 dark:ring-sky-400/55' : ''
                }`}
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/10 px-2 py-0.5 text-[10px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                      {station.providerId === 'soundscape' ? (
                        <Waves className="h-3 w-3" />
                      ) : (
                        <Radio className="h-3 w-3" />
                      )}
                      {meta?.name ?? station.providerId}
                    </span>
                    {station.lobbySafe && (
                      <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium text-[#3b6df6] dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300">
                        Lobby Safe
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{station.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {station.description || meta?.description}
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
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void playStation(station)}
                      className="flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {isActive ? 'Playing' : 'Play'}
                    </button>
                    {station.streams[0]?.codec && (
                      <span className="rounded-lg bg-slate-900/5 px-2 py-1 font-mono text-[10px] text-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                        {station.streams[0].codec}
                      </span>
                    )}
                  </div>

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
