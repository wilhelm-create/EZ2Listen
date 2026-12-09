import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileCheck2,
  HardDrive,
  Headphones,
  Keyboard,
  Laptop,
  Radio,
  Rewind,
  Shield,
  Sliders,
  Smartphone,
  Tv,
  WifiOff,
} from 'lucide-react';
import { DownloadPwaInstallTrigger } from '../../components/DownloadPwaInstallTrigger';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';

export const metadata: Metadata = {
  title: 'Download & Install EZ2Listen — iOS, Android, macOS PWA & Windows 11 Studio',
  description:
    'Install EZ2Listen as a 1-click offline PWA on iOS, Android, and macOS, or download the open-source Windows 11 Native Studio (EZ2Listen.exe) with FLAC world radio, 127.0.0.1 StreamProxy, universal 10-band EQ, 5-min Live DVR, and OBS export.',
};

const GITHUB_REPO_URL = 'https://github.com/wilhelm-create/EZ2Listen';
const WIN_SETUP_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.0.0-x64.exe';
const WIN_PORTABLE_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.0.0-x64.exe';
const WIN_SHA256_URL =
  'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/SHA256SUMS.txt';

interface DesktopFeature {
  title: string;
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DESKTOP_FEATURES: readonly DesktopFeature[] = [
  {
    title: 'Windows 11 Mica UI & Mini-Player',
    description:
      'Native frameless desktop glass aesthetic with dynamic album tint, floating always-on-top Mini-Player, and instant launch.',
    badge: 'Win11 Native',
    icon: Cpu,
  },
  {
    title: 'Local 127.0.0.1 StreamProxy',
    description:
      'Streams flow through a strictly local loopback proxy on your machine, unlocking CORS-free Web Audio DSP and byte-accurate ICY metadata demuxing.',
    badge: 'Loopback Only',
    icon: Shield,
  },
  {
    title: 'Hi-Res FLAC & World Zero-Ad Directory',
    description:
      'Lossless FLAC & AAC streams from Radio Paradise, Mother Earth Radio, JB Radio-2, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, plus Radio Browser & custom URLs.',
    badge: 'Lossless FLAC',
    icon: Radio,
  },
  {
    title: 'Universal 10-Band Parametric EQ',
    description:
      'Full 32 Hz – 16 kHz BiquadFilter equalizer with studio presets and Smart Loudness works on every stream, including Icecast and HLS.',
    badge: '10-Band DSP',
    icon: Sliders,
  },
  {
    title: '5-Minute Live DVR Rewind',
    description:
      'Continuous local ring buffer lets you scrub back up to 5 minutes on any live station without missing a beat.',
    badge: '300s Buffer',
    icon: Rewind,
  },
  {
    title: '30-Second Pre-Roll Clip Recorder',
    description:
      'Hear a great track? Hit Record and EZ2Listen saves the previous 30 seconds from the DVR ring buffer straight to Music/EZ2Listen Recordings.',
    badge: '30s Pre-Roll',
    icon: HardDrive,
  },
  {
    title: 'System Tray & Ctrl+Alt+L Global Hotkeys',
    description:
      'Close to tray for all-day listening. Press Ctrl+Alt+L from any game or app to Like the current song with a non-intrusive Windows Toast.',
    badge: 'Global Hotkeys',
    icon: Keyboard,
  },
  {
    title: 'OBS Studio now-playing.txt Export',
    description:
      'Automatically writes the active track and artist to a local now-playing.txt file for Twitch, YouTube, and Discord stream overlays.',
    badge: 'Creator Ready',
    icon: Tv,
  },
];

export default function DownloadPage(): React.ReactElement {
  return (
    <div className="ez-mesh-bg min-h-screen text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Web Player</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-400">
            <Link href="/broadcasters" className="transition hover:text-slate-100">
              Broadcasters
            </Link>
            <Link href="/privacy" className="transition hover:text-slate-100">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero */}
        <section className="ez-glass relative overflow-hidden rounded-3xl p-7 sm:p-11">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-blue-300">
              <Headphones className="h-3.5 w-3.5" />
              iOS · ANDROID · macOS PWA &amp; WINDOWS 11 NATIVE STUDIO
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Listen Everywhere — Free &amp; Open Source
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Install EZ2Listen in 1 click on iOS, Android, or macOS for offline Airplane Mode travel soundscapes and
              lock-screen controls — or run{' '}
              <code className="rounded bg-slate-900/90 px-1.5 py-0.5 text-sm text-sky-300">EZ2Listen.exe</code> on
              Windows 11 with a local{' '}
              <code className="rounded bg-slate-900/90 px-1.5 py-0.5 text-sm text-sky-300">127.0.0.1</code>{' '}
              StreamProxy, universal 10-band EQ, 5-minute Live DVR, and 30-second pre-roll recording.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={WIN_SETUP_URL}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
              >
                <Download className="h-4 w-4" />
                <span>Download EZ2Listen.exe (Windows 11 x64)</span>
              </a>
              <DownloadPwaInstallTrigger />
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white"
              >
                <span>Open Instant Web Player</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Cross-Platform PWA Cards (iOS, Android, macOS / Web) */}
        <section aria-label="Mobile and Web PWA Platforms" className="mt-10 grid gap-5 md:grid-cols-3">
          <article className="ez-glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                iOS &amp; iPadOS
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-white">iPhone &amp; iPad PWA</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Open <strong className="text-slate-200">ez2listen.com</strong> in Safari, tap{' '}
              <strong className="text-slate-200">Share</strong> →{' '}
              <strong className="text-slate-200">Add to Home Screen</strong>. Includes full-screen standalone mode,
              lock-screen MediaSession controls, and 8 offline Airplane Mode soundscapes.
            </p>
          </article>

          <article className="ez-glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <WifiOff className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
                Android 1-Tap
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-white">Android Chrome / Brave / Edge</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Install in a single tap with <strong className="text-slate-200">Install App</strong> — no Play Store
              account needed. Keeps procedural sleep &amp; flight soundscapes cached locally for zero-data flights.
            </p>
          </article>

          <article className="ez-glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Laptop className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                macOS · Linux · Web
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-white">macOS &amp; Desktop Web App</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Run directly in any modern browser or install as a dockable PWA window on macOS (Safari, Chrome, Arc,
              Brave, Edge) with lossless FLAC streaming and 10-band soundscape EQ.
            </p>
          </article>
        </section>

        {/* Windows 11 Native Studio Downloads */}
        <section id="install-packages" className="ez-glass-card mt-10 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Windows 11 Native Studio (EZ2Listen.exe)</h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Zero cloud accounts required. All settings, liked songs, custom streams, and DVR recordings stay 100%
                local on your PC.
              </p>
            </div>
            <a
              href={WIN_SHA256_URL}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-sky-300 transition hover:border-blue-500/60 hover:text-white"
            >
              <FileCheck2 className="h-4 w-4 text-blue-400" />
              <span>Verify SHA256SUMS.txt</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Windows Installer (NSIS Setup)</span>
                  <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    Recommended
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Standard Windows 11 x64 installer with Start Menu shortcut, System Tray integration, and optional
                  Launch at Login.
                </p>
                <p className="mt-3 font-mono text-xs text-sky-300">EZ2Listen-Setup-1.0.0-x64.exe</p>
              </div>
              <div className="mt-4">
                <a
                  href={WIN_SETUP_URL}
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Installer (.exe)</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Portable Executable</span>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                    Zero Install
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Single self-contained executable that runs directly from any folder or USB drive without modifying
                  system files.
                </p>
                <p className="mt-3 font-mono text-xs text-sky-300">EZ2Listen-Portable-1.0.0-x64.exe</p>
              </div>
              <div className="mt-4">
                <a
                  href={WIN_PORTABLE_URL}
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/40 bg-blue-950/40 px-4 py-2.5 text-xs font-semibold text-sky-200 transition hover:border-blue-400/70 hover:bg-blue-950/70 hover:text-white"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Portable (.exe)</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 100% Open Source Auditability Card */}
        <section
          aria-label="Open Source Auditability"
          className="mt-10 rounded-3xl border border-blue-500/35 bg-gradient-to-br from-blue-950/55 via-slate-950/80 to-indigo-950/50 p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200">
                <Code2 className="h-3.5 w-3.5" />
                APACHE-2.0 · ZERO TELEMETRY
              </span>
              <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                100% Open Source on GitHub (wilhelm-create/EZ2Listen)
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Don&apos;t trust black-box desktop binaries. Every line of the Web PWA, core zero-ad providers,
                procedural Web Audio soundscapes, and Windows 11 Electron studio is public, auditable, and built in
                reproducible GitHub Actions workflows with published{' '}
                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-sky-300">SHA256SUMS.txt</code>{' '}
                checksums.
              </p>
            </div>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-400/50 bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              <Code2 className="h-4 w-4" />
              <span>Inspect Source on GitHub</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* Windows 11 Studio Features Grid */}
        <section aria-label="Windows 11 Studio Features" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESKTOP_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="ez-glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      <SiteBrandFooter />
    </div>
  );
}
