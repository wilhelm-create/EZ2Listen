import type { NowPlayingTrack, SocialShareLinks, Station } from './types';

const DEFAULT_SHARE_URL = 'https://ez2listen.com';

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function buildShareText(track: NowPlayingTrack | null, station: Station | null): string {
  const stationLabel = station?.name ?? track?.stationName;

  if (track && track.title) {
    const trackLabel = track.artist
      ? `"${track.title}" by ${track.artist}`
      : `"${track.title}"`;
    if (stationLabel) {
      return `Listening to ${trackLabel} on ${stationLabel} via EZ2Listen — ${DEFAULT_SHARE_URL}`;
    }
    return `Listening to ${trackLabel} via EZ2Listen — ${DEFAULT_SHARE_URL}`;
  }

  if (stationLabel) {
    return `Listening to ${stationLabel} on EZ2Listen — ${DEFAULT_SHARE_URL}`;
  }

  return `Listening to ad-free radio on EZ2Listen — ${DEFAULT_SHARE_URL}`;
}

export function buildSocialShareUrls(text: string, pageUrl?: string): SocialShareLinks {
  const safeUrl = pageUrl && isSafeExternalUrl(pageUrl) ? pageUrl.trim() : DEFAULT_SHARE_URL;
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(safeUrl);
  const combinedText = text.includes(safeUrl) ? text : `${text} ${safeUrl}`;
  const combined = encodeURIComponent(combinedText);

  return {
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
    whatsapp: `https://wa.me/?text=${combined}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    reddit: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
    email: `mailto:?subject=${encodeURIComponent('Now Playing on EZ2Listen')}&body=${combined}`,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (typeof ctx.measureText !== 'function') {
    return text.length > 42 ? `${text.slice(0, 41)}…` : text;
  }
  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }
  let output = text;
  while (output.length > 1 && ctx.measureText(`${output}…`).width > maxWidth) {
    output = output.slice(0, -1);
  }
  return `${output.trimEnd()}…`;
}

export function renderShareCardToCanvas(
  canvas: HTMLCanvasElement,
  payload: {
    track: NowPlayingTrack | null;
    station: Station | null;
    artworkImage?: HTMLImageElement | null;
  },
): string {
  const size = 1080;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas.toDataURL('image/png');
  }

  const primary = payload.station?.accentPrimary ?? '#3B82F6';
  const secondary = payload.station?.accentSecondary ?? '#0F172A';

  const bgGradient = ctx.createLinearGradient(0, 0, size, size);
  bgGradient.addColorStop(0, secondary);
  bgGradient.addColorStop(0.55, '#0F172A');
  bgGradient.addColorStop(1, primary);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, size, size);

  // Subtle glass card container
  ctx.save();
  drawRoundedRect(ctx, 72, 72, size - 144, size - 144, 40);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Artwork area
  const artSize = 440;
  const artX = (size - artSize) / 2;
  const artY = 148;

  ctx.save();
  drawRoundedRect(ctx, artX, artY, artSize, artSize, 28);
  ctx.clip();
  if (payload.artworkImage) {
    ctx.drawImage(payload.artworkImage, artX, artY, artSize, artSize);
  } else {
    const artGrad = ctx.createLinearGradient(artX, artY, artX + artSize, artY + artSize);
    artGrad.addColorStop(0, primary);
    artGrad.addColorStop(1, secondary);
    ctx.fillStyle = artGrad;
    ctx.fillRect(artX, artY, artSize, artSize);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = 'bold 120px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♪', size / 2, artY + artSize / 2);
  }
  ctx.restore();

  // Station pill
  const stationName = payload.station?.name ?? payload.track?.stationName ?? 'EZ2Listen Radio';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(147, 197, 253, 0.95)';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, stationName.toUpperCase(), 840), size / 2, 660);

  // Track title
  const titleText = payload.track?.title || stationName;
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 52px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, titleText, 840), size / 2, 742);

  // Artist name
  const artistText = payload.track?.artist || payload.station?.description || 'Zero-Ad Pure Radio';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = '500 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, artistText, 840), size / 2, 804);

  // Footer branding
  ctx.fillStyle = 'rgba(148, 163, 184, 0.92)';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('ez2listen.com · Free Zero-Ad Radio & Travel Soundscapes', size / 2, 948);

  return canvas.toDataURL('image/png');
}
