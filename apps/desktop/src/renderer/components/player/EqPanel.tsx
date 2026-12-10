import { Sliders, X, Volume2, Headphones, Flame } from 'lucide-react';
import { usePlayerStore } from '../../store/use-player-store';

function formatFrequency(hz: number): string {
  return hz >= 1000 ? `${hz / 1000}k` : `${hz}`;
}

export function EqPanel() {
  const eqPanelOpen = usePlayerStore((s) => s.eqPanelOpen);
  const toggleEqPanel = usePlayerStore((s) => s.toggleEqPanel);
  const eqPresets = usePlayerStore((s) => s.eqPresets);
  const activeEqBands = usePlayerStore((s) => s.activeEqBands);
  const settings = usePlayerStore((s) => s.settings);
  const activeStation = usePlayerStore((s) => s.activeStation);
  const stationVolumeOffsets = usePlayerStore((s) => s.stationVolumeOffsets);
  const setEqPreset = usePlayerStore((s) => s.setEqPreset);
  const setEqBandGain = usePlayerStore((s) => s.setEqBandGain);
  const setStationVolumeOffset = usePlayerStore((s) => s.setStationVolumeOffset);
  const resetStationVolumeOffset = usePlayerStore((s) => s.resetStationVolumeOffset);
  const updateSettings = usePlayerStore((s) => s.updateSettings);

  if (!eqPanelOpen) return null;

  const activeStationGainDb = activeStation ? (stationVolumeOffsets[activeStation.id] ?? 0) : 0;

  return (
    <aside
      aria-label="10-Band Equalizer"
      className="mica-panel-elevated fixed bottom-24 right-5 z-40 w-[440px] max-w-[calc(100vw-2rem)] rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-400" />
          <h3 className="text-sm font-semibold tracking-tight text-slate-100">
            10-Band Studio EQ &amp; Loudness
          </h3>
        </div>
        <button
          type="button"
          onClick={toggleEqPanel}
          aria-label="Close Equalizer"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800/70 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Presets */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {eqPresets.map((preset) => {
          const active = settings.activeEqPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => void setEqPreset(preset.id)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/30'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/80 hover:text-white'
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      {/* 10 vertical band sliders */}
      <div className="grid grid-cols-10 gap-1.5 rounded-xl bg-slate-950/60 p-3">
        {activeEqBands.map((band) => (
          <div key={band.frequencyHz} className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-mono text-blue-300">
              {band.gainDb > 0 ? `+${band.gainDb.toFixed(0)}` : band.gainDb.toFixed(0)}
            </span>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={band.gainDb}
              aria-label={`${formatFrequency(band.frequencyHz)} Hz gain`}
              onChange={(e) => setEqBandGain(band.frequencyHz, Number(e.target.value))}
              className="h-24 w-4 cursor-pointer [writing-mode:vertical-lr] [direction:rtl]"
            />
            <span className="text-[10px] text-slate-400">
              {formatFrequency(band.frequencyHz)}
            </span>
          </div>
        ))}
      </div>

      {/* Smart Loudness DynamicsCompressor */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-blue-400" />
          <div>
            <p className="text-xs font-medium text-slate-100">Smart Loudness</p>
            <p className="text-[11px] text-slate-400">
              Dynamics compressor levels quiet &amp; loud stations
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.smartLoudnessEnabled}
          onClick={() =>
            void updateSettings({
              smartLoudnessEnabled: !settings.smartLoudnessEnabled,
            })
          }
          className={`relative h-6 w-11 rounded-full transition ${
            settings.smartLoudnessEnabled ? 'bg-blue-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white transition ${
              settings.smartLoudnessEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Headphone Crossfeed */}
      <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Headphones className="h-4 w-4 text-blue-400" />
          <div>
            <p className="text-xs font-medium text-slate-100">Headphone Crossfeed</p>
            <p className="text-[11px] text-slate-400">
              Bauer spatial blend eases headphone listening fatigue
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-label="Headphone Crossfeed"
          aria-checked={settings.headphoneCrossfeedEnabled}
          onClick={() =>
            void updateSettings({
              headphoneCrossfeedEnabled: !settings.headphoneCrossfeedEnabled,
            })
          }
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            settings.headphoneCrossfeedEnabled ? 'bg-blue-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white transition ${
              settings.headphoneCrossfeedEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Tube Warmth */}
      <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-amber-400" />
          <div>
            <p className="text-xs font-medium text-slate-100">Tube Warmth</p>
            <p className="text-[11px] text-slate-400">
              Gentle analog harmonic saturation (2x oversampled)
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-label="Tube Warmth"
          aria-checked={settings.tubeWarmthEnabled}
          onClick={() =>
            void updateSettings({
              tubeWarmthEnabled: !settings.tubeWarmthEnabled,
            })
          }
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            settings.tubeWarmthEnabled ? 'bg-blue-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white transition ${
              settings.tubeWarmthEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Per-Station Volume Trim */}
      <div className="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="desktop-station-gain-slider"
            className="text-xs font-medium text-slate-100"
          >
            Station Volume Trim
          </label>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-blue-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-300">
              {activeStationGainDb > 0
                ? `+${activeStationGainDb.toFixed(1)}`
                : activeStationGainDb.toFixed(1)}{' '}
              dB
            </span>
            <button
              type="button"
              disabled={!activeStation || activeStationGainDb === 0}
              onClick={() => {
                if (activeStation) {
                  resetStationVolumeOffset(activeStation.id);
                }
              }}
              className="rounded-lg border border-slate-700/80 bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Reset
            </button>
          </div>
        </div>
        {activeStation ? (
          <input
            id="desktop-station-gain-slider"
            type="range"
            min={-12}
            max={6}
            step={0.5}
            value={activeStationGainDb}
            aria-label="Per-station volume trim in decibels"
            onChange={(e) => setStationVolumeOffset(activeStation.id, Number(e.target.value))}
            className="mt-2 h-1.5 w-full cursor-pointer accent-blue-500"
          />
        ) : (
          <p className="mt-1.5 text-[11px] text-slate-400">
            Select a station to adjust its saved volume trim
          </p>
        )}
      </div>
    </aside>
  );
}
