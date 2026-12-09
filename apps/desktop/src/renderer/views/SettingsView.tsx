import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  Check,
  Copy,
  Download,
  Keyboard,
  Palette,
  Radio,
  RefreshCw,
  Scale,
  Shield,
  Speaker,
  Tv,
} from 'lucide-react';
import { SOUNDSCAPE_CONFIGS, type AdShieldMode, type AppSettings } from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';

interface AudioOutputOption {
  deviceId: string;
  label: string;
}

const OBS_RADIO_COMMAND =
  '!radio Now playing zero-ad radio & soundscapes on EZ2Listen — free at https://ez2listen.com';

function resolveObsOverlayUrl(
  localProxyUrl?: string,
  hlsProxyBaseUrl?: string,
): { url: string; portDetected: boolean } {
  const candidates = [localProxyUrl, hlsProxyBaseUrl];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (parsed.port) {
        return {
          url: `http://127.0.0.1:${parsed.port}/obs-overlay`,
          portDetected: true,
        };
      }
    } catch {
      // Ignore malformed telemetry URL
    }
  }

  if (typeof window !== 'undefined') {
    const winPort = (window as Window & { __EZ2LISTEN_PROXY_PORT__?: unknown })
      .__EZ2LISTEN_PROXY_PORT__;
    if (typeof winPort === 'number' && Number.isInteger(winPort) && winPort > 0) {
      return {
        url: `http://127.0.0.1:${winPort}/obs-overlay`,
        portDetected: true,
      };
    }
  }

  return {
    url: 'http://127.0.0.1:<port>/obs-overlay',
    portDetected: false,
  };
}

export function SettingsView() {
  const settings = usePlayerStore((s) => s.settings);
  const telemetry = usePlayerStore((s) => s.telemetry);
  const updateSettings = usePlayerStore((s) => s.updateSettings);
  const showToast = usePlayerStore((s) => s.showToast);
  const blockedAdsTotal = usePlayerStore((s) => s.blockedAdsTotal);
  const updateInfo = usePlayerStore((s) => s.updateInfo);
  const checkingUpdates = usePlayerStore((s) => s.checkingUpdates);
  const checkForUpdates = usePlayerStore((s) => s.checkForUpdates);
  const openUpdateDownload = usePlayerStore((s) => s.openUpdateDownload);

  const [copiedObsBundle, setCopiedObsBundle] = useState(false);
  const [audioDevices, setAudioDevices] = useState<AudioOutputOption[]>([
    { deviceId: 'default', label: 'System Default Output' },
  ]);

  const obsOverlay = useMemo(
    () => resolveObsOverlayUrl(telemetry.localProxyUrl, telemetry.hlsProxyBaseUrl),
    [telemetry.localProxyUrl, telemetry.hlsProxyBaseUrl],
  );

  const copyToClipboard = async (text: string, toastText: string): Promise<boolean> => {
    let ok = false;
    if (typeof window !== 'undefined' && window.ez2listen?.copyText) {
      ok = await window.ez2listen.copyText(text);
    } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
    if (ok) {
      showToast(toastText);
    }
    return ok;
  };

  const handleCopyObsBundle = async () => {
    const bundle = `OBS Browser Source URL: ${obsOverlay.url}\nChat Command: ${OBS_RADIO_COMMAND}`;
    const ok = await copyToClipboard(
      bundle,
      'Copied OBS Browser Source URL & !radio command to clipboard.',
    );
    if (ok) {
      setCopiedObsBundle(true);
      setTimeout(() => setCopiedObsBundle(false), 2200);
    }
  };

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.enumerateDevices !== 'function'
    ) {
      return;
    }

    let cancelled = false;
    void navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        if (cancelled) return;
        const outputs = devices
          .filter((d) => d.kind === 'audiooutput')
          .map((d, idx) => ({
            deviceId: d.deviceId || `output-${idx}`,
            label: d.label || `Audio Output ${idx + 1}`,
          }));
        if (outputs.length > 0) {
          setAudioDevices(outputs);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const currentVersion = updateInfo?.currentVersion ?? '1.2.0';
  const hasUpdate = updateInfo?.status === 'update-available' && Boolean(updateInfo.latestVersion);

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Apple Liquid-Glass appearance, audio device routing, software updates, and OBS Studio integration.
        </p>
      </header>

      {/* Software Updates */}
      <div className="apple-glass-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
              <ArrowUpCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Software Updates
                </h2>
                <span className="rounded-full bg-slate-900/5 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
                  v{currentVersion}
                </span>
                {hasUpdate ? (
                  <span className="rounded-full bg-[#3b6df6] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Update available: v{updateInfo?.latestVersion}
                  </span>
                ) : updateInfo?.status === 'up-to-date' ? (
                  <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                    Up to date
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {hasUpdate
                  ? `A newer EZ2Listen Desktop build (v${updateInfo?.latestVersion}) is ready on GitHub Releases.`
                  : updateInfo?.status === 'error'
                    ? `Last check failed (${updateInfo.errorMessage ?? 'offline'}).`
                    : 'Automatically checks GitHub Releases for new EZ2Listen versions.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={checkingUpdates}
              onClick={() => void checkForUpdates()}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white disabled:opacity-50 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingUpdates ? 'animate-spin' : ''}`} />
              <span>{checkingUpdates ? 'Checking...' : 'Check for Updates'}</span>
            </button>

            {hasUpdate ? (
              <button
                type="button"
                onClick={() => void openUpdateDownload()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download v{updateInfo?.latestVersion}</span>
              </button>
            ) : null}
          </div>
        </div>

        {hasUpdate && updateInfo?.releaseNotes ? (
          <div className="mt-3 rounded-2xl border border-slate-900/10 bg-white/65 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Release Notes
            </p>
            <p className="line-clamp-4 whitespace-pre-line">{updateInfo.releaseNotes}</p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Appearance */}
        <div className="apple-glass-card rounded-3xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">Theme</span>
              <select
                value={settings.theme}
                onChange={(e) =>
                  void updateSettings({
                    theme: e.target.value as AppSettings['theme'],
                  })
                }
                className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="system">System (Windows 11)</option>
                <option value="dark">Dark Nocturnal Glass</option>
                <option value="light">Light Pastel Glass</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">Dynamic Album Tint</span>
              <input
                type="checkbox"
                checked={settings.dynamicAlbumTint}
                onChange={(e) =>
                  void updateSettings({ dynamicAlbumTint: e.target.checked })
                }
                className="h-4 w-4 accent-[#3b6df6]"
              />
            </label>
          </div>
        </div>

        {/* Audio Output & Quality */}
        <div className="apple-glass-card rounded-3xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Speaker className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Audio Output &amp; DSP
            </h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">Output Device (setSinkId)</span>
              <select
                value={settings.preferredAudioOutputDeviceId}
                onChange={(e) =>
                  void updateSettings({
                    preferredAudioOutputDeviceId: e.target.value,
                  })
                }
                className="max-w-[220px] truncate rounded-xl border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
              >
                {audioDevices.map((dev) => (
                  <option key={dev.deviceId} value={dev.deviceId}>
                    {dev.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">Radio Paradise Quality</span>
              <select
                value={settings.preferredRpQuality}
                onChange={(e) =>
                  void updateSettings({
                    preferredRpQuality: e.target.value as AppSettings['preferredRpQuality'],
                  })
                }
                className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="FLAC">FLAC Lossless (16-bit)</option>
                <option value="AAC_320">AAC 320 kbps</option>
                <option value="AAC_128">AAC 128 kbps</option>
                <option value="MP3_192">MP3 192 kbps</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">Smart Loudness Compressor</span>
              <input
                type="checkbox"
                checked={settings.smartLoudnessEnabled}
                onChange={(e) =>
                  void updateSettings({ smartLoudnessEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#3b6df6]"
              />
            </label>
          </div>
        </div>

        {/* Stream Continuity & Break Music Bridge */}
        <div className="apple-glass-card rounded-3xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Stream Continuity &amp; Break Bridge
              </h2>
            </div>
            <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              {blockedAdsTotal} breaks bridged
            </span>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">
                Verified Zero-Ad Stations Only
              </span>
              <input
                type="checkbox"
                checked={settings.strictAdFreeOnly}
                onChange={(e) =>
                  void updateSettings({ strictAdFreeOnly: e.target.checked })
                }
                className="h-4 w-4 accent-[#3b6df6]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-700 dark:text-slate-300">
                Community Stream Break Mode
              </span>
              <select
                value={settings.adShieldMode}
                onChange={(e) =>
                  void updateSettings({
                    adShieldMode: e.target.value as AdShieldMode,
                  })
                }
                className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="music_bridge">Music Bridge (Crossfade to Soundscape)</option>
                <option value="auto_mute">Auto-Mute Stream Breaks</option>
                <option value="off">Off</option>
              </select>
            </label>
          </div>
        </div>

        {/* OBS Studio & Global Hotkeys */}
        <div className="apple-glass-card rounded-3xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Tv className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              OBS Studio &amp; Global Hotkeys
            </h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="text-slate-800 dark:text-slate-200">OBS now-playing.txt Export</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Writes live artist &amp; track title for OBS text overlays
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.obsExportEnabled}
                onChange={(e) =>
                  void updateSettings({ obsExportEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#3b6df6]"
              />
            </label>

            {/* Localhost OBS Browser Source Overlay & !radio command */}
            <div className="rounded-2xl border border-[#3b6df6]/20 bg-[#3b6df6]/5 p-3.5 text-xs dark:border-sky-400/20 dark:bg-sky-500/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-[#3b6df6] dark:text-sky-300">
                  <Radio className="h-3.5 w-3.5" />
                  <span>OBS Browser Source Overlay</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyObsBundle()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                >
                  {copiedObsBundle ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedObsBundle ? 'Copied OBS URL & !radio' : 'Copy OBS Overlay URL & !radio command'}
                  </span>
                </button>
              </div>

              <div className="mt-2.5 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-white/80 px-2.5 py-1.5 font-mono text-slate-800 dark:border-white/10 dark:bg-slate-900/75 dark:text-sky-200">
                  <span className="truncate">{obsOverlay.url}</span>
                  <button
                    type="button"
                    onClick={() =>
                      void copyToClipboard(obsOverlay.url, 'OBS Overlay URL copied.')
                    }
                    className="shrink-0 text-[10px] font-sans font-semibold text-[#3b6df6] hover:underline dark:text-sky-300"
                  >
                    Copy URL
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-white/80 px-2.5 py-1.5 font-mono text-slate-800 dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-200">
                  <span className="truncate">{OBS_RADIO_COMMAND}</span>
                  <button
                    type="button"
                    onClick={() =>
                      void copyToClipboard(OBS_RADIO_COMMAND, '!radio chat command copied.')
                    }
                    className="shrink-0 text-[10px] font-sans font-semibold text-[#3b6df6] hover:underline dark:text-sky-300"
                  >
                    Copy !radio
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2 rounded-xl border border-slate-900/10 bg-white/70 p-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300">
                <p>
                  <strong className="text-slate-900 dark:text-white">DMCA-Safe VOD Tip:</strong>{' '}
                  For Twitch/YouTube VODs without copyright mutes, pair{' '}
                  <span className="font-semibold text-[#3b6df6] dark:text-sky-300">
                    Music Bridge
                  </span>{' '}
                  with a procedural <code className="font-mono">lobbySafe</code> soundscape preset
                  (100% Web Audio, zero third-party recordings).
                </p>
                <label className="flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Break-Bridge Preset (lobbySafe)
                  </span>
                  <select
                    value={settings.adBridgeFallbackStationId ?? 'soundscape:brown-noise'}
                    onChange={(e) =>
                      void updateSettings({ adBridgeFallbackStationId: e.target.value })
                    }
                    className="rounded-lg border border-slate-900/10 bg-white px-2 py-1 text-[11px] text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {SOUNDSCAPE_CONFIGS.map((sc) => (
                      <option key={sc.id} value={`soundscape:${sc.id}`}>
                        {sc.name} (lobbySafe)
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/65 p-3 text-xs dark:border-white/10 dark:bg-slate-900/60">
              <div className="mb-2 flex items-center gap-1.5 font-medium text-[#3b6df6] dark:text-sky-300">
                <Keyboard className="h-3.5 w-3.5" />
                Windows Global Hotkeys
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>Like Current Track</span>
                  <kbd className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-sky-200">
                    {settings.globalHotkeyLike}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Play / Pause</span>
                  <kbd className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-sky-200">
                    {settings.globalHotkeyPlayPause}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Next Favorite Station</span>
                  <kbd className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-sky-200">
                    {settings.globalHotkeyNextFav}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Command Palette / Ambient Fullscreen</span>
                  <kbd className="rounded bg-slate-900/5 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-sky-200">
                    Ctrl+K / F11
                  </kbd>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Footer (Privacy compliant — zero physical address) */}
      <footer className="apple-glass-card rounded-3xl p-5">
        <div className="mb-2 flex items-center gap-2">
          <Scale className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Legal &amp; Publisher
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          EZ2Listen Desktop is published by{' '}
          <span className="font-medium text-slate-900 dark:text-slate-200">
            ECHIPA DE TOCILARI S.R.L.
          </span>{' '}
          · CUI <span className="font-mono text-slate-700 dark:text-slate-300">47591744</span> · Reg. Com.{' '}
          <span className="font-mono text-slate-700 dark:text-slate-300">J40/2298/2023</span> · Contact:{' '}
          <span className="text-[#3b6df6] dark:text-sky-300">contact@ez2listen.com</span>.
        </p>
      </footer>
    </section>
  );
}
