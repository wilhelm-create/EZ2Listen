'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { SOUNDSCAPE_CONFIGS, type SoundscapeId } from '@ez2listen/core';
import { Check, Copy, Play, Share2, Sliders, Sparkles, Square, Volume2, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL } from '../lib/i18n/locales';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import {
  BUILTIN_SOUNDSCAPE_MIX_PRESETS,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  serializeSoundscapeMix,
} from '../lib/web-store';

export interface MixBuilderModalProps {
  open: boolean;
  onClose: () => void;
  activeMixLayers: SoundscapeMixLayer[];
  activeMixName: string | null;
  isPlayingMix: boolean;
  lobbySafeLocked?: boolean;
  onPlayMix: (layers: readonly SoundscapeMixLayer[], name?: string | null) => Promise<void> | void;
  onUpdateLayerVolumes: (layers: readonly SoundscapeMixLayer[]) => void;
  onStopMix: () => void;
  onOpenShareModal?: () => void;
}

export function MixBuilderModal({
  open,
  onClose,
  activeMixLayers,
  activeMixName,
  isPlayingMix,
  lobbySafeLocked = false,
  onPlayMix,
  onUpdateLayerVolumes,
  onStopMix,
  onOpenShareModal,
}: MixBuilderModalProps): React.ReactElement | null {
  const { locale } = useI18n();
  const isRo = locale === 'ro';

  const [draftLayers, setDraftLayers] = useState<SoundscapeMixLayer[]>(() =>
    activeMixLayers.length > 0
      ? activeMixLayers
      : [...(BUILTIN_SOUNDSCAPE_MIX_PRESETS[0]?.layers ?? [{ id: 'brown-noise', gain: 80 }])],
  );
  const [mixLabel, setMixLabel] = useState<string>(
    activeMixName || BUILTIN_SOUNDSCAPE_MIX_PRESETS[0]?.name || 'Custom Soundscape Mix',
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (activeMixLayers.length > 0) {
      setDraftLayers(activeMixLayers);
      if (activeMixName) setMixLabel(activeMixName);
    }
  }, [open, activeMixLayers, activeMixName]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const serializedMix = useMemo(() => serializeSoundscapeMix(draftLayers), [draftLayers]);
  const shareUrl = useMemo(() => {
    if (!serializedMix) return SITE_BASE_URL;
    const baseQuery = `mix=${serializedMix}`;
    return lobbySafeLocked
      ? `${SITE_BASE_URL}/?${baseQuery}&preset=lobby-safe`
      : `${SITE_BASE_URL}/?${baseQuery}`;
  }, [serializedMix, lobbySafeLocked]);

  if (!open) return null;

  const activeLayerIds = new Set(draftLayers.map((l) => l.id));
  const runningLayerIdsKey = activeMixLayers.map((l) => l.id).join(',');
  const draftLayerIdsKey = draftLayers.map((l) => l.id).join(',');

  const handleApplyPreset = (presetId: string): void => {
    const preset = BUILTIN_SOUNDSCAPE_MIX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextLayers = preset.layers.map((l) => ({ ...l }));
    setDraftLayers(nextLayers);
    setMixLabel(preset.name);
    void onPlayMix(nextLayers, preset.name);
  };

  const handleToggleLayer = (id: SoundscapeId): void => {
    let nextLayers: SoundscapeMixLayer[];
    if (activeLayerIds.has(id)) {
      if (draftLayers.length <= 1) return;
      nextLayers = draftLayers.filter((l) => l.id !== id);
    } else {
      if (draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS) return;
      nextLayers = [...draftLayers, { id, gain: 60 }];
    }
    setDraftLayers(nextLayers);
    setMixLabel(isRo ? 'Mix Ambiental Personalizat' : 'Custom Soundscape Mix');
    if (isPlayingMix) {
      void onPlayMix(nextLayers, 'Custom Soundscape Mix');
    }
  };

  const handleGainChange = (id: SoundscapeId, nextGain: number): void => {
    const clamped = Math.min(100, Math.max(1, Math.round(nextGain)));
    const nextLayers = draftLayers.map((l) => (l.id === id ? { ...l, gain: clamped } : l));
    setDraftLayers(nextLayers);
    if (isPlayingMix && runningLayerIdsKey === draftLayerIdsKey) {
      onUpdateLayerVolumes(nextLayers);
    }
  };

  const handleCopyShareUrl = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm dark:bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={isRo ? 'Mixer peisaje sonore multi-strat' : 'Multi-layer soundscape mixer'}
    >
      <div className="apple-glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
            >
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {isRo ? 'Mixer Ambiental Multi-Strat (0 MB)' : 'Multi-Layer Soundscape Mixer (0 MB)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isRo
                  ? `Combină până la ${MAX_SOUNDSCAPE_MIX_LAYERS} straturi Web Audio offline · 100% fără taxe PRO / UCMR-ADA`
                  : `Blend up to ${MAX_SOUNDSCAPE_MIX_LAYERS} offline Web Audio layers · 100% royalty-free & lobby-safe`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isRo ? 'Închide mixerul' : 'Close mixer'}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Built-in Presets */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isRo ? 'Rețete rapide (1 tap)' : 'Built-in Mix Presets (1-Tap)'}
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {BUILTIN_SOUNDSCAPE_MIX_PRESETS.map((preset) => {
              const presetSerialized = serializeSoundscapeMix(preset.layers);
              const isSelected = serializedMix === presetSerialized;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-[#3b6df6]/40 bg-blue-50/80 dark:border-sky-400/40 dark:bg-sky-950/40'
                      : 'border-slate-900/10 bg-white/70 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {preset.name}
                    </span>
                    <Sparkles className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer Picker (up to 4) grouped by category */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {isRo
                ? `Straturi active (${draftLayers.length}/${MAX_SOUNDSCAPE_MIX_LAYERS})`
                : `Active Layers (${draftLayers.length}/${MAX_SOUNDSCAPE_MIX_LAYERS})`}
            </p>
            <span className="rounded-full bg-[#3b6df6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              100% Lobby-Safe
            </span>
          </div>

          <div className="mt-3 space-y-3">
            {[
              {
                key: 'music',
                title: isRo ? 'Muzică Generativă 0-MB' : '0-MB Generative Music',
                items: SOUNDSCAPE_CONFIGS.filter((cfg) => cfg.category === 'music'),
              },
              {
                key: 'nature-travel',
                title: isRo ? 'Natură & Călătorie' : 'Nature & Travel',
                items: SOUNDSCAPE_CONFIGS.filter(
                  (cfg) => cfg.category === 'nature' || cfg.category === 'travel',
                ),
              },
              {
                key: 'noise-focus',
                title: isRo ? 'Zgomot & Concentrare' : 'Noise & Focus',
                items: SOUNDSCAPE_CONFIGS.filter(
                  (cfg) =>
                    cfg.category === 'noise' ||
                    cfg.category === 'focus' ||
                    !cfg.category,
                ),
              },
            ].map((group) => (
              <div key={group.key}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {group.title}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((cfg) => {
                    const selected = activeLayerIds.has(cfg.id);
                    const disabledAdd =
                      !selected && draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS;
                    return (
                      <button
                        key={cfg.id}
                        type="button"
                        disabled={disabledAdd}
                        onClick={() => handleToggleLayer(cfg.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          selected
                            ? 'bg-[#3b6df6] text-white shadow-sm'
                            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        {cfg.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Individual Volume Sliders */}
        <div className="mt-4 space-y-2.5">
          {draftLayers.map((layer) => {
            const meta = SOUNDSCAPE_CONFIGS.find((c) => c.id === layer.id);
            return (
              <div
                key={layer.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/75 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-900/65"
              >
                <Volume2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <span className="w-36 truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {meta?.name ?? layer.id}
                </span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={layer.gain}
                  aria-label={`${meta?.name ?? layer.id} volume`}
                  onChange={(event) => handleGainChange(layer.id, Number(event.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[#3b6df6]"
                />
                <span className="w-10 text-right font-mono text-xs font-semibold text-[#3b6df6] dark:text-sky-300">
                  {layer.gain}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Deep-link Share URL */}
        <div className="mt-5 rounded-2xl border border-slate-900/10 bg-white/75 p-3.5 dark:border-white/10 dark:bg-slate-900/65">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isRo ? 'Link direct partajabil (?mix=)' : 'Shareable Mix Deep-Link (?mix=)'}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-xl bg-slate-900/5 px-2.5 py-1.5 text-xs text-slate-800 dark:bg-white/5 dark:text-slate-200">
              {shareUrl}
            </code>
            <button
              type="button"
              onClick={() => {
                void handleCopyShareUrl();
              }}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[#3b6df6]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? (isRo ? 'Copiat' : 'Copied') : (isRo ? 'Copiază link' : 'Copy Link')}</span>
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void onPlayMix(draftLayers, mixLabel);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isRo ? 'Redă Mixul Acum' : 'Play Mix Now'}</span>
            </button>

            {isPlayingMix ? (
              <button
                type="button"
                onClick={onStopMix}
                className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80"
              >
                <Square className="h-3.5 w-3.5" />
                <span>{isRo ? 'Oprește' : 'Stop'}</span>
              </button>
            ) : null}
          </div>

          {onOpenShareModal ? (
            <button
              type="button"
              onClick={() => {
                void onPlayMix(draftLayers, mixLabel);
                onClose();
                onOpenShareModal();
              }}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              <Share2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{isRo ? 'Generează Card Viral + QR' : 'Share Card + QR'}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
