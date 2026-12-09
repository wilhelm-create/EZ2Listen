'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import { buildShareText, buildSocialShareUrls, renderShareCardToCanvas } from '@ez2listen/core';
import { Check, Copy, Download, Share2, X } from 'lucide-react';

export interface WebShareModalProps {
  open: boolean;
  onClose: () => void;
  track: NowPlayingTrack | null;
  station: Station | null;
}

export function WebShareModal({
  open,
  onClose,
  track,
  station,
}: WebShareModalProps): React.ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied-png' | 'copied-text'>('idle');

  const shareText = useMemo(() => buildShareText(track, station), [track, station]);
  const socialLinks = useMemo(
    () => buildSocialShareUrls(shareText, 'https://ez2listen.com'),
    [shareText],
  );

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const rendered = renderShareCardToCanvas(canvas, { track, station });
      setDataUrl(rendered);
    } catch {
      setDataUrl('');
    }
  }, [open, track, station]);

  if (!open) return null;

  const handleCopyPng = async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (
      canvas &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof ClipboardItem !== 'undefined'
    ) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((result) => resolve(result), 'image/png'),
        );
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          setCopyStatus('copied-png');
          window.setTimeout(() => setCopyStatus('idle'), 2000);
          return;
        }
      } catch {
        // Fall through to text clipboard
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopyStatus('copied-text');
        window.setTimeout(() => setCopyStatus('idle'), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  };

  const handleDownloadPng = (): void => {
    if (!dataUrl) return;
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = 'ez2listen-now-playing.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const shareButtons = [
    { label: 'X', href: socialLinks.x },
    { label: 'WhatsApp', href: socialLinks.whatsapp },
    { label: 'Telegram', href: socialLinks.telegram },
    { label: 'Facebook', href: socialLinks.facebook },
    { label: 'Reddit', href: socialLinks.reddit },
  ].filter((item) => item.href.startsWith('https://'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Share Now Playing"
    >
      <div className="ez-glass w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-950/95 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-blue-400" />
            <h2 className="text-base font-semibold text-white">Share Now Playing Card</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1080}
            className="h-64 w-64 rounded-2xl border border-slate-800 bg-slate-900 shadow-lg"
          />
        </div>

        <p className="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
          {shareText}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              void handleCopyPng();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            {copyStatus !== 'idle' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copyStatus === 'copied-png'
                ? 'PNG Copied'
                : copyStatus === 'copied-text'
                  ? 'Text Copied'
                  : 'Copy PNG'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!dataUrl}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-blue-500/60 hover:text-white disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            <span>Download PNG</span>
          </button>
        </div>

        <div className="mt-4 border-t border-slate-800/80 pt-4">
          <p className="text-xs font-medium text-slate-400">Share directly via</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {shareButtons.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-blue-300"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
