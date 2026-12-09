'use client';

import React, { useState } from 'react';
import { Building2, Check, Copy, Terminal } from 'lucide-react';

const WINGET_CMD = 'winget install EchipaDeTocilari.EZ2Listen';
const SCOOP_CMD =
  'scoop install https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/ez2listen.json';
const LOBBY_DEEP_LINK = 'ez2listen://lobby?stay=Reception';

export function WingetInstallCard(): React.ReactElement {
  const [copiedId, setCopiedId] = useState<'winget' | 'scoop' | 'lobby' | null>(null);

  const handleCopy = async (id: 'winget' | 'scoop' | 'lobby', text: string): Promise<void> => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
      }
    } catch {
      // Clipboard write may be blocked in non-HTTPS/sandboxed preview
    }
  };

  return (
    <section
      aria-label="Windows Package Managers and Reception Kiosk"
      className="mx-auto max-w-5xl px-4 pb-8 sm:px-6"
    >
      <div className="apple-glass-card rounded-3xl p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                <Terminal className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Install via Winget or Scoop
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Deploy EZ2Listen Desktop on Windows 11 in one command via Windows Package Manager (Winget) or the official Scoop portable manifest.
            </p>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-900/10 bg-white/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-900/70">
                <code className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-sky-300">
                  {WINGET_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy('winget', WINGET_CMD)}
                  aria-label="Copy Winget install command"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
                >
                  {copiedId === 'winget' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === 'winget' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-900/10 bg-white/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-900/70">
                <code className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {SCOOP_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy('scoop', SCOOP_CMD)}
                  aria-label="Copy Scoop install command"
                  className="apple-glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {copiedId === 'scoop' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === 'scoop' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#3b6df6]/20 bg-[#3b6df6]/5 p-5 dark:border-sky-400/20 dark:bg-sky-500/10">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Windows Reception Kiosk Mode
                  </h3>
                  <span className="text-[11px] font-medium text-[#3b6df6] dark:text-sky-300">
                    PRO-Free Procedural Soundscapes · ez2listen://lobby
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Running a hotel lobby, hostel reception PC, or waiting room TV? Launch EZ2Listen Desktop with the{' '}
                <code className="font-mono font-semibold text-slate-900 dark:text-sky-200">
                  ez2listen://lobby
                </code>{' '}
                protocol handler to lock playback strictly to 100% procedural, royalty-free Web Audio soundscapes with optional guest QR overlay.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 dark:border-white/10 dark:bg-slate-900/75">
              <code className="truncate font-mono text-xs text-slate-800 dark:text-sky-200">
                {LOBBY_DEEP_LINK}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy('lobby', LOBBY_DEEP_LINK)}
                aria-label="Copy ez2listen lobby deep-link"
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#3b6df6] hover:underline dark:text-sky-300"
              >
                {copiedId === 'lobby' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedId === 'lobby' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
