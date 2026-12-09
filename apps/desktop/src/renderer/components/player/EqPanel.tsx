import { Sliders, X, Volume2 } from 'lucide-react';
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
  const setEqPreset = usePlayerStore((s) => s.setEqPreset);
  const setEqBandGain = usePlayerStore((s) => s.setEqBandGain);
  const updateSettings = usePlayerStore((s) => s.updateSettings);

  if (!eqPanelOpen) return null;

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
    </aside>
  );
}
