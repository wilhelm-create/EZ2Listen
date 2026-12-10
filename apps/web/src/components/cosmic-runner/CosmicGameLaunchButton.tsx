'use client';

import React from 'react';
import { Gamepad2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n/context';
import { getCosmicRunnerCopy } from '../../lib/game/cosmic-runner-copy';

/** Query-string values that open Cosmic Beat Runner directly (e.g. `?game=1`). */
export function isCosmicGameDeepLink(search: string): boolean {
  try {
    const value = new URLSearchParams(search).get('game')?.trim().toLowerCase();
    return value === '1' || value === 'true' || value === 'cosmic' || value === 'cosmic-runner';
  } catch {
    return false;
  }
}

export interface CosmicGameLaunchButtonProps {
  onClick: () => void;
}

export function CosmicGameLaunchButton({ onClick }: CosmicGameLaunchButtonProps): React.ReactElement {
  const { locale } = useI18n();
  const copy = getCosmicRunnerCopy(locale);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={copy.launchButtonAria}
      title={copy.launchButtonAria}
      data-testid="player-open-cosmic-game-button"
      className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/10 to-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-violet-700 shadow-[0_0_12px_rgba(34,211,238,0.25)] transition hover:from-violet-500/25 hover:to-cyan-500/25 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-cyan-200"
    >
      <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden sm:inline">{copy.launchButtonLabel}</span>
    </button>
  );
}
