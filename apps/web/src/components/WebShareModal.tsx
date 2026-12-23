'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import {
  buildExternalTrackLinks,
  buildShareText,
  buildShareableMixUrl,
  buildSocialShareUrls,
  generateQrMatrix,
  renderShareCardToCanvas,
} from '@ez2listen/core';
import { Check, Copy, Download, ExternalLink, Gift, QrCode, Radio, Share2, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL, absoluteSiteUrl, formatTemplate } from '../lib/i18n/locales';
import { getListenTogetherCopy } from '../lib/listen-together-copy';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import { serializeSoundscapeMix } from '../lib/web-store';

export function generateClientQrMatrix(text: string): boolean[][] {
  try {
    return generateQrMatrix(text || SITE_BASE_URL, { ecc: 'L' });
  } catch {
    return generateQrMatrix(SITE_BASE_URL, { ecc: 'L' });
  }
}
export function QrMatrixSvg({
  value,
  size = 136,
  label,
}: {
  value: string;
  size?: number;
  label: string;
}): React.ReactElement {
  const matrix = useMemo(() => generateClientQrMatrix(value), [value]);
  const dim = matrix.length;
  const cells: string[] = [];
  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      if (matrix[r]?.[c]) {
        cells.push(`M${c + 2},${r + 2}h1v1h-1z`);
      }
    }
  }
  const viewBoxSize = dim + 4;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={label}
      className="rounded-xl bg-white p-1 shadow-sm"
    >
      <rect x={0} y={0} width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      <path d={cells.join('')} fill="#0f172a" />
    </svg>
  );
}

function drawQrTileOnCanvas(
  ctx: CanvasRenderingContext2D,
  matrix: boolean[][],
  x: number,
  y: number,
  tileSize: number,
  caption?: string,
): void {
  const dim = matrix.length;
  if (dim === 0) return;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect?.(x, y, tileSize, tileSize, 16);
  if (!ctx.roundRect) {
    ctx.rect(x, y, tileSize, tileSize);
  }
  ctx.fill();

  const quiet = 10;
  const cellSize = (tileSize - quiet * 2) / dim;
  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      if (matrix[r]?.[c]) {
        ctx.fillRect(
          x + quiet + c * cellSize,
          y + quiet + r * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize),
        );
      }
    }
  }

  if (caption) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption, x + tileSize / 2, y + tileSize + 24);
  }
  ctx.restore();
}

export interface WebShareModalProps {
  open: boolean;
  onClose: () => void;
  track: NowPlayingTrack | null;
  station: Station | null;
  activeMixLayers?: readonly SoundscapeMixLayer[];
  overlayLayers?: readonly SoundscapeMixLayer[];
  blockedAdsCount?: number;
  ambassadorCode?: string | null;
  lobbySafeLocked?: boolean;
}

export function WebShareModal({
  open,
  onClose,
  track,
  station,
  activeMixLayers = [],
  overlayLayers = [],
  blockedAdsCount = 0,
  ambassadorCode = null,
  lobbySafeLocked = false,
}: WebShareModalProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const isRo = locale === 'ro';
  const listenTogetherCopy = useMemo(() => getListenTogetherCopy(locale), [locale]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [artworkImage, setArtworkImage] = useState<HTMLImageElement | null>(null);
  const [includeHostGiftQr, setIncludeHostGiftQr] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied-png' | 'copied-text'>('idle');
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const isCustomStation = station?.providerId === 'custom';

  const deepLinkUrl = useMemo(() => {
    const base = absoluteSiteUrl(locale, '');
    const serializedMix = serializeSoundscapeMix(activeMixLayers);
    const serializedOverlay = serializeSoundscapeMix(overlayLayers);
    if (
      station &&
      !isCustomStation &&
      station.providerId !== 'soundscape' &&
      serializedOverlay &&
      !lobbySafeLocked
    ) {
      return buildShareableMixUrl({
        baseUrl: base,
        stationId: station.id,
        overlayLayers,
        lobbySafe: false,
        together: true,
      });
    }
    if (serializedMix) {
      return buildShareableMixUrl({
        baseUrl: base,
        mixLayers: activeMixLayers,
        lobbySafe: lobbySafeLocked,
        together: !lobbySafeLocked,
      });
    }
    if (station && !isCustomStation) {
      return buildShareableMixUrl({
        baseUrl: base,
        stationId: station.id,
        lobbySafe: lobbySafeLocked,
        together: !lobbySafeLocked,
      });
    }
    return buildShareableMixUrl({
      baseUrl: base,
      lobbySafe: lobbySafeLocked,
    });
  }, [locale, activeMixLayers, overlayLayers, station, isCustomStation, lobbySafeLocked]);

  const shareText = useMemo(
    () =>
      buildShareText(track, station, {
        shareUrl: deepLinkUrl,
        locale,
        listenTogether: !lobbySafeLocked,
      }),
    [track, station, deepLinkUrl, locale, lobbySafeLocked],
  );

  const socialLinks = useMemo(
    () => buildSocialShareUrls(shareText, deepLinkUrl),
    [shareText, deepLinkUrl],
  );

  const externalTrackLinks = useMemo(() => {
    const cleanTitle = track?.title?.trim();
    if (!cleanTitle || station?.providerId === 'soundscape') {
      return [];
    }
    return buildExternalTrackLinks({
      artist: track?.artist,
      title: cleanTitle,
      appleMusicUrl: track?.appleMusicUrl,
    });
  }, [track?.artist, track?.title, track?.appleMusicUrl, station?.providerId]);

  const artworkUrl = track?.artworkUrl || station?.artworkUrl || null;

  useEffect(() => {
    if (!open || !artworkUrl || typeof Image === 'undefined') {
      setArtworkImage(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setArtworkImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setArtworkImage(null);
    };
    img.src = artworkUrl;
    return () => {
      cancelled = true;
    };
  }, [open, artworkUrl]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      setCanNativeShare(false);
      setCanShareFiles(false);
      return;
    }
    setCanNativeShare(true);
    try {
      if (typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
        const probe = new File(['x'], 'probe.png', { type: 'image/png' });
        setCanShareFiles(navigator.canShare({ files: [probe] }));
      } else {
        setCanShareFiles(true);
      }
    } catch {
      setCanShareFiles(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      renderShareCardToCanvas(canvas, { track, station, artworkImage });

      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw deep-link QR in bottom-right inside glass frame
        const deepLinkQr = generateClientQrMatrix(deepLinkUrl);
        drawQrTileOnCanvas(ctx, deepLinkQr, 816, 780, 148, 'Scan to Listen');

        // Badge pill in top-left inside glass frame
        const isFlac = station?.streams?.some((s) => s.codec === 'FLAC');
        const isMix = activeMixLayers.length > 0 || station?.providerId === 'soundscape';
        const badgeLabel = isMix
          ? '0 MB Offline · Lobby-Safe'
          : !lobbySafeLocked && station
            ? listenTogetherCopy.cardBadge
            : isFlac
              ? 'FLAC Lossless · 0 Ads'
              : blockedAdsCount > 0
                ? `Zero-Ad · Blocked ${blockedAdsCount} breaks`
                : 'Zero-Ad Pure Radio';

        ctx.save();
        ctx.fillStyle = 'rgba(59, 109, 246, 0.24)';
        ctx.beginPath();
        ctx.roundRect?.(108, 96, 360, 44, 22);
        if (!ctx.roundRect) ctx.rect(108, 96, 360, 44);
        ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '600 20px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(badgeLabel, 128, 125);
        ctx.restore();

        // Optional opt-in Host €50 Gift QR (default OFF!)
        if (includeHostGiftQr) {
          const giftCode = ambassadorCode || 'ez2listen';
          const giftQr = generateClientQrMatrix(`https://ez2stay.com/go/${giftCode}`);
          drawQrTileOnCanvas(ctx, giftQr, 116, 780, 148, 'Host €50 Gift');
        }
      }

      setDataUrl(canvas.toDataURL('image/png'));
    } catch {
      setDataUrl('');
    }
  }, [
    open,
    track,
    station,
    artworkImage,
    deepLinkUrl,
    activeMixLayers.length,
    blockedAdsCount,
    includeHostGiftQr,
    ambassadorCode,
    lobbySafeLocked,
    listenTogetherCopy.cardBadge,
  ]);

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

  const handleNativeShareLink = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    try {
      await navigator.share({
        title: station?.name
          ? formatTemplate(listenTogetherCopy.ogTitleTemplate, { station: station.name })
          : listenTogetherCopy.modalTitle,
        text: shareText,
        url: deepLinkUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleCopyInvite = async (): Promise<void> => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopiedInvite(true);
        window.setTimeout(() => setCopiedInvite(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  };

  const handleCopyUrl = async (): Promise<void> => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(deepLinkUrl);
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  };

  const handleNativeShareImage = async (): Promise<void> => {
    const canvas = canvasRef.current;
    if (!canvas || typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((result) => resolve(result), 'image/png'),
      );
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], 'ez2listen-now-playing.png', { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: station?.name ?? 'EZ2Listen',
            text: shareText,
          });
          return;
        }
      }
      await navigator.share({
        title: station?.name ?? 'EZ2Listen',
        text: shareText,
        url: deepLinkUrl,
      });
    } catch {
      // User cancelled share sheet
    }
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/20 p-0 backdrop-blur-sm dark:bg-slate-950/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.shareModal.dialogAria}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="apple-glass max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-t-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] motion-reduce:transition-none sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Share2 className="h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {listenTogetherCopy.modalTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {listenTogetherCopy.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.shareModal.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full p-2 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 motion-reduce:transition-none dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top Listen-Together Direct Share Section */}
        <div className="mt-4 space-y-3 rounded-2xl border border-[#3b6df6]/20 bg-white/70 p-3.5 dark:border-sky-400/20 dark:bg-slate-900/55">
          {station ? (
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <Radio className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500" />
                  <span className="truncate">{station.name}</span>
                </p>
                {track?.title ? (
                  <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                    {listenTogetherCopy.playingNowPrefix}{' '}
                    {track.artist ? `${track.artist} — ${track.title}` : track.title}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {isCustomStation ? (
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
              {listenTogetherCopy.customStationNote}
            </p>
          ) : null}

          {canNativeShare ? (
            <button
              type="button"
              data-testid="native-share-link-button"
              onClick={() => {
                void handleNativeShareLink();
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2b5ce6] motion-reduce:transition-none"
            >
              <Share2 className="h-4 w-4" />
              <span>{listenTogetherCopy.shareLinkNativeCta}</span>
            </button>
          ) : null}

          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-900/10 bg-white/80 px-3 py-1.5 text-[11px] text-slate-600 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300">
            <div className="flex min-w-0 items-center gap-2">
              <QrCode className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <span className="truncate font-mono">{deepLinkUrl}</span>
            </div>
            <button
              type="button"
              data-testid="copy-direct-station-link"
              onClick={() => {
                void handleCopyUrl();
              }}
              className="apple-glass-pill inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-white motion-reduce:transition-none dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              {copiedUrl ? (
                <Check className="h-3.5 w-3.5 text-[#3b6df6]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedUrl ? listenTogetherCopy.linkCopied : listenTogetherCopy.copyDirectLink}</span>
            </button>
          </div>

          <div className="flex flex-col gap-2 rounded-2xl border border-slate-900/10 bg-white/75 px-3 py-2.5 dark:border-white/10 dark:bg-slate-950/50">
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">{shareText}</p>
            <button
              type="button"
              data-testid="copy-listen-together-invite"
              onClick={() => {
                void handleCopyInvite();
              }}
              className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-1.5 self-start rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-white motion-reduce:transition-none dark:text-sky-300 dark:hover:bg-slate-800/80"
            >
              {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>
                {copiedInvite ? listenTogetherCopy.inviteCopied : listenTogetherCopy.copyInviteText}
              </span>
            </button>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.shareModal.shareDirectlyVia}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {shareButtons.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-glass-pill inline-flex min-h-[44px] items-center rounded-full px-3.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] motion-reduce:transition-none dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-sky-400"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Visual 1080x1080 PNG Share Card */}
        <div className="mt-5 flex justify-center">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1080}
            className="h-56 w-56 rounded-2xl border border-slate-900/10 bg-slate-900 shadow-lg dark:border-white/10"
          />
        </div>

        {/* Opt-in (default OFF) Host €50 Gift QR toggle */}
        <label className="mt-3 flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/65 px-3.5 py-2.5 text-xs text-slate-700 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <Gift className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>
              {isRo
                ? 'Adaugă QR Cadou €50 pentru gazde (10% comision)'
                : 'Add Host €50 Gift QR'}
            </span>
          </span>
          <input
            type="checkbox"
            checked={includeHostGiftQr}
            onChange={(event) => setIncludeHostGiftQr(event.target.checked)}
            className="h-4 w-4 accent-[#3b6df6]"
          />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              void handleCopyPng();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2b5ce6] motion-reduce:transition-none"
          >
            {copyStatus !== 'idle' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copyStatus === 'copied-png'
                ? dict.shareModal.pngCopied
                : copyStatus === 'copied-text'
                  ? dict.shareModal.textCopied
                  : dict.shareModal.copyPng}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!dataUrl}
            className="apple-glass-pill inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white disabled:opacity-40 motion-reduce:transition-none dark:text-slate-100 dark:hover:bg-slate-800/80"
          >
            <Download className="h-4 w-4" />
            <span>{dict.shareModal.downloadPng}</span>
          </button>
        </div>

        {canShareFiles ? (
          <button
            type="button"
            onClick={() => {
              void handleNativeShareImage();
            }}
            className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#3b6df6]/25 bg-blue-50/75 px-4 py-2 text-xs font-semibold text-[#2563eb] transition hover:bg-blue-100/75 motion-reduce:transition-none dark:border-sky-400/25 dark:bg-sky-950/40 dark:text-sky-300"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{isRo ? 'Trimite Cardul PNG Direct' : 'Share Image Card'}</span>
          </button>
        ) : null}

        {externalTrackLinks.length > 0 && track ? (
          <div className="mt-4 border-t border-slate-900/10 pt-4 dark:border-white/10">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.likedDrawer.openInLabel}
            </p>
            <div
              role="group"
              aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
                title: track.title,
              })}
              className="mt-2.5 flex flex-wrap gap-2"
            >
              {externalTrackLinks.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={formatTemplate(dict.likedDrawer.openOnPlatformAria, {
                    title: track.title,
                    platform: link.label,
                  })}
                  className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#3b6df6] transition hover:bg-white motion-reduce:transition-none dark:text-sky-300 dark:hover:bg-slate-800/80"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
