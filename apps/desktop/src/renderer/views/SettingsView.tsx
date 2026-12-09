import { useEffect, useState } from 'react';
import { Keyboard, Shield, Speaker, Tv, Palette, Scale } from 'lucide-react';
import type { AdShieldMode, AppSettings } from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';

interface AudioOutputOption {
  deviceId: string;
  label: string;
}

export function SettingsView() {
  const settings = usePlayerStore((s) => s.settings);
  const updateSettings = usePlayerStore((s) => s.updateSettings);
  const blockedAdsTotal = usePlayerStore((s) => s.blockedAdsTotal);

  const [audioDevices, setAudioDevices] = useState<AudioOutputOption[]>([
    { deviceId: 'default', label: 'System Default Output' },
  ]);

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

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Settings</h1>
        <p className="mt-1 text-xs text-slate-400">
          Windows 11 Mica appearance, audio device routing, Stream Continuity Bridge, and OBS Studio integration.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Appearance */}
        <div className="mica-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">Appearance</h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Theme</span>
              <select
                value={settings.theme}
                onChange={(e) =>
                  void updateSettings({
                    theme: e.target.value as AppSettings['theme'],
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-blue-500"
              >
                <option value="system">System (Windows 11 Mica)</option>
                <option value="dark">Dark Mica</option>
                <option value="light">Light Fluent</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Dynamic Album Tint</span>
              <input
                type="checkbox"
                checked={settings.dynamicAlbumTint}
                onChange={(e) =>
                  void updateSettings({ dynamicAlbumTint: e.target.checked })
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>
          </div>
        </div>

        {/* Audio Output & Quality */}
        <div className="mica-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Speaker className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">Audio Output &amp; DSP</h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Output Device (setSinkId)</span>
              <select
                value={settings.preferredAudioOutputDeviceId}
                onChange={(e) =>
                  void updateSettings({
                    preferredAudioOutputDeviceId: e.target.value,
                  })
                }
                className="max-w-[220px] truncate rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-blue-500"
              >
                {audioDevices.map((dev) => (
                  <option key={dev.deviceId} value={dev.deviceId}>
                    {dev.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Radio Paradise Quality</span>
              <select
                value={settings.preferredRpQuality}
                onChange={(e) =>
                  void updateSettings({
                    preferredRpQuality: e.target.value as AppSettings['preferredRpQuality'],
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-blue-500"
              >
                <option value="FLAC">FLAC Lossless (16-bit)</option>
                <option value="AAC_320">AAC 320 kbps</option>
                <option value="AAC_128">AAC 128 kbps</option>
                <option value="MP3_192">MP3 192 kbps</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Smart Loudness Compressor</span>
              <input
                type="checkbox"
                checked={settings.smartLoudnessEnabled}
                onChange={(e) =>
                  void updateSettings({ smartLoudnessEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>
          </div>
        </div>

        {/* Stream Continuity & Break Music Bridge */}
        <div className="mica-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-slate-100">Stream Continuity &amp; Break Bridge</h2>
            </div>
            <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
              {blockedAdsTotal} breaks bridged
            </span>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Verified Zero-Ad Stations Only</span>
              <input
                type="checkbox"
                checked={settings.strictAdFreeOnly}
                onChange={(e) =>
                  void updateSettings({ strictAdFreeOnly: e.target.checked })
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">Community Stream Break Mode</span>
              <select
                value={settings.adShieldMode}
                onChange={(e) =>
                  void updateSettings({
                    adShieldMode: e.target.value as AdShieldMode,
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-blue-500"
              >
                <option value="music_bridge">Music Bridge (Crossfade to Soundscape)</option>
                <option value="auto_mute">Auto-Mute Stream Breaks</option>
                <option value="off">Off</option>
              </select>
            </label>
          </div>
        </div>

        {/* OBS Studio & Global Hotkeys */}
        <div className="mica-panel rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Tv className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              OBS Studio &amp; Global Hotkeys
            </h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="text-slate-200">OBS now-playing.txt Export</p>
                <p className="text-[11px] text-slate-400">
                  Writes live artist &amp; track title for OBS text overlays
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.obsExportEnabled}
                onChange={(e) =>
                  void updateSettings({ obsExportEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs">
              <div className="mb-2 flex items-center gap-1.5 font-medium text-blue-300">
                <Keyboard className="h-3.5 w-3.5" />
                Windows Global Hotkeys
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div className="flex justify-between">
                  <span>Like Current Track</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-blue-200">
                    {settings.globalHotkeyLike}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Play / Pause</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-blue-200">
                    {settings.globalHotkeyPlayPause}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Next Favorite Station</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-blue-200">
                    {settings.globalHotkeyNextFav}
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Command Palette / Ambient Fullscreen</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-blue-200">
                    Ctrl+K / F11
                  </kbd>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Footer (Privacy compliant — zero physical address) */}
      <footer className="mica-panel rounded-2xl p-5">
        <div className="mb-2 flex items-center gap-2">
          <Scale className="h-4 w-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-100">Legal &amp; Publisher</h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">
          EZ2Listen Desktop is published by{' '}
          <span className="font-medium text-slate-200">ECHIPA DE TOCILARI S.R.L.</span> · CUI{' '}
          <span className="font-mono text-slate-300">47591744</span> · Reg. Com.{' '}
          <span className="font-mono text-slate-300">J40/2298/2023</span> · Contact:{' '}
          <span className="text-blue-300">contact@ez2listen.com</span>.
        </p>
      </footer>
    </section>
  );
}
