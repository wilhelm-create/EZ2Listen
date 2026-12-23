import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import {
  buildShareText,
  buildSocialShareUrls,
  isSafeExternalUrl,
  renderShareCardToCanvas,
  type NowPlayingTrack,
  type Station,
} from '@ez2listen/core';
import { usePlayerStore } from '../../store/use-player-store';

export function buildDesktopShareDeepLink(
  station: Station | null,
  track: NowPlayingTrack | null,
): string {
  if (station?.providerId === 'soundscape') {
    return `https://ez2listen.com/?soundscape=${encodeURIComponent(station.remoteId)}`;
  }
  if (station) {
    return `https://ez2listen.com/?station=${encodeURIComponent(station.slug || station.id)}`;
  }
  if (track?.stationId) {
    if (track.stationId.startsWith('soundscape:')) {
      return `https://ez2listen.com/?soundscape=${encodeURIComponent(
        track.stationId.slice('soundscape:'.length),
      )}`;
    }
    return `https://ez2listen.com/?station=${encodeURIComponent(track.stationId)}`;
  }
  return 'https://ez2listen.com';
}

type DesktopShareCardPayload = Parameters<typeof renderShareCardToCanvas>[1] & {
  shareUrl?: string;
};

export function ShareModal() {
  const shareModalOpen = usePlayerStore((s) => s.shareModalOpen);
  const sharePayload = usePlayerStore((s) => s.sharePayload);
  const closeShareModal = usePlayerStore((s) => s.closeShareModal);
  const showToast = usePlayerStore((s) => s.showToast);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const track = sharePayload?.track ?? null;
  const station = sharePayload?.station ?? null;
  const shareUrl = useMemo(
    () => buildDesktopShareDeepLink(station, track),
    [station, track],
  );
  const shareText = useMemo(
    () => buildShareText(track, station, { shareUrl }),
    [track, station, shareUrl],
  );
  const socialLinks = buildSocialShareUrls(shareText, shareUrl);
  const artworkSrc = track?.artworkUrl || station?.artworkUrl || '';

  useEffect(() => {
    if (!shareModalOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1080;
    canvas.height = 1080;

    const renderCard = (artworkImage: HTMLImageElement | null) => {
      try {
        const payload: DesktopShareCardPayload = {
          track,
          station,
          artworkImage,
          shareUrl,
        };
        const dataUrl = renderShareCardToCanvas(canvas, payload);
        setPngDataUrl(dataUrl);
      } catch {
        if (artworkImage) {
          try {
            const fallbackPayload: DesktopShareCardPayload = {
              track,
              station,
              artworkImage: null,
              shareUrl,
            };
            setPngDataUrl(renderShareCardToCanvas(canvas, fallbackPayload));
            return;
          } catch {
            // Fall through to empty
          }
        }
        setPngDataUrl('');
      }
    };

    renderCard(null);

    if (!artworkSrc || !isSafeExternalUrl(artworkSrc) || typeof Image === 'undefined') {
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        renderCard(img);
      }
    };
    img.onerror = () => {
      // Keep fallback card rendered without artwork
    };
    img.src = artworkSrc;

    return () => {
      cancelled = true;
    };
  }, [shareModalOpen, track, station, shareUrl, artworkSrc]);

  if (!shareModalOpen) return null;

  const handleCopyPng = async () => {
    if (!pngDataUrl) return;
    let ok = false;
    if (typeof window !== 'undefined' && window.ez2listen?.copyShareImage) {
      ok = await window.ez2listen.copyShareImage(pngDataUrl);
    }
    if (ok) {
      setCopiedImage(true);
      showToast('1080×1080 Share Card PNG copied to clipboard.');
      setTimeout(() => setCopiedImage(false), 2000);
    } else {
      showToast('PNG card ready for clipboard export on desktop.');
    }
  };

  const handleCopyLink = async () => {
    let ok = false;
    if (typeof window !== 'undefined' && window.ez2listen?.copyText) {
      ok = await window.ez2listen.copyText(shareUrl);
    } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      ok = true;
    }
    if (ok) {
      setCopiedUrl(true);
      showToast('Direct Listen Together link copied to clipboard.');
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleCopyText = async () => {
    let ok = false;
    if (typeof window !== 'undefined' && window.ez2listen?.copyText) {
      ok = await window.ez2listen.copyText(shareText);
    } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText);
      ok = true;
    }
    if (ok) {
      setCopiedText(true);
      showToast('Share text copied to clipboard.');
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const handleOpenSocial = async (url: string) => {
    if (!isSafeExternalUrl(url)) return;
    if (typeof window !== 'undefined' && window.ez2listen?.openExternalUrl) {
      await window.ez2listen.openExternalUrl(url);
    } else if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const socialButtons: Array<{ label: string; url: string }> = [
    { label: 'Share on X', url: socialLinks.x },
    { label: 'WhatsApp', url: socialLinks.whatsapp },
    { label: 'Telegram', url: socialLinks.telegram },
    { label: 'Facebook', url: socialLinks.facebook },
    { label: 'Reddit', url: socialLinks.reddit },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Now Playing Card"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="mica-panel-elevated w-full max-w-2xl rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Listen Together — Share Live Station
            </h2>
            <p className="text-xs text-slate-400">
              Send a direct EZ2Listen link so friends tune into the exact same live music
            </p>
          </div>
          <button
            type="button"
            onClick={closeShareModal}
            aria-label="Close Share Modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Canvas preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/70 p-3">
            <canvas
              ref={canvasRef}
              width={1080}
              height={1080}
              className="aspect-square w-full max-w-[260px] rounded-xl border border-blue-500/20 shadow-lg"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col justify-between gap-4">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-300">Share Caption</p>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200 select-text">
                {shareText}
              </div>
              <p className="mt-2 truncate font-mono text-[11px] text-sky-300">{shareUrl}</p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                {copiedUrl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedUrl ? 'Copied Direct Link' : 'Copy Direct Link'}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyPng()}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-400"
              >
                {copiedImage ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <ImageIcon className="h-4 w-4" />
                )}
                {copiedImage ? 'Copied PNG Card' : 'Copy PNG to Clipboard'}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-white"
              >
                {copiedText ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedText ? 'Copied Share Text' : 'Copy Share Text'}
              </button>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Direct Social Links (HTTPS)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {socialButtons.map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => void handleOpenSocial(btn.url)}
                    className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-blue-400/50 hover:text-blue-200"
                  >
                    {btn.label}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
