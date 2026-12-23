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

export interface BuildShareTextOptions {
  shareUrl?: string;
  locale?: string;
  listenTogether?: boolean;
}

export function buildShareText(
  track: NowPlayingTrack | null,
  station: Station | null,
  options?: BuildShareTextOptions,
): string {
  const stationLabel = station?.name ?? track?.stationName;
  const url =
    options?.shareUrl && isSafeExternalUrl(options.shareUrl)
      ? options.shareUrl.trim()
      : DEFAULT_SHARE_URL;
  const locale = (options?.locale ?? 'en').trim().toLowerCase();
  const listenTogether = options?.listenTogether !== false;

  if (locale === 'ro') {
    if (track && track.title) {
      const trackLabel = track.artist
        ? `„${track.title}” – ${track.artist}`
        : `„${track.title}”`;
      if (stationLabel) {
        return listenTogether
          ? `Ascultăm împreună aceeași muzică! 🎧 Acum se cântă ${trackLabel} pe ${stationLabel} în EZ2Listen — ${url}`
          : `Acum se cântă ${trackLabel} pe ${stationLabel} în EZ2Listen — ${url}`;
      }
      return listenTogether
        ? `Ascultăm împreună aceeași muzică! 🎧 Acum se cântă ${trackLabel} în EZ2Listen — ${url}`
        : `Acum se cântă ${trackLabel} în EZ2Listen — ${url}`;
    }
    if (stationLabel) {
      return listenTogether
        ? `Ascultăm împreună aceeași muzică! 🎧 Ascult live ${stationLabel} în EZ2Listen — ${url}`
        : `Ascult live ${stationLabel} în EZ2Listen — ${url}`;
    }
    return listenTogether
      ? `Ascultăm împreună aceeași muzică pe EZ2Listen — ${url}`
      : `Ascult radio fără reclame pe EZ2Listen — ${url}`;
  }

  if (locale === 'de') {
    const prefix = listenTogether ? 'Lass uns zusammen dieselbe Musik hören! 🎧 ' : '';
    if (track && track.title) {
      const trackLabel = track.artist ? `„${track.title}“ von ${track.artist}` : `„${track.title}“`;
      return stationLabel
        ? `${prefix}Gerade läuft ${trackLabel} auf ${stationLabel} bei EZ2Listen — ${url}`
        : `${prefix}Gerade läuft ${trackLabel} bei EZ2Listen — ${url}`;
    }
    return stationLabel
      ? `${prefix}Ich höre live ${stationLabel} auf EZ2Listen — ${url}`
      : `${prefix}Werbefreies Radio auf EZ2Listen — ${url}`;
  }

  if (locale === 'fr') {
    const prefix = listenTogether ? 'Écoutons la même musique ensemble ! 🎧 ' : '';
    if (track && track.title) {
      const trackLabel = track.artist ? `« ${track.title} » de ${track.artist}` : `« ${track.title} »`;
      return stationLabel
        ? `${prefix}En ce moment : ${trackLabel} sur ${stationLabel} via EZ2Listen — ${url}`
        : `${prefix}En ce moment : ${trackLabel} via EZ2Listen — ${url}`;
    }
    return stationLabel
      ? `${prefix}J’écoute ${stationLabel} en direct sur EZ2Listen — ${url}`
      : `${prefix}Radio sans pub sur EZ2Listen — ${url}`;
  }

  if (locale === 'es') {
    const prefix = listenTogether ? '¡Escuchemos la misma música juntos! 🎧 ' : '';
    if (track && track.title) {
      const trackLabel = track.artist ? `"${track.title}" de ${track.artist}` : `"${track.title}"`;
      return stationLabel
        ? `${prefix}Sonando ahora: ${trackLabel} en ${stationLabel} por EZ2Listen — ${url}`
        : `${prefix}Sonando ahora: ${trackLabel} por EZ2Listen — ${url}`;
    }
    return stationLabel
      ? `${prefix}Escuchando ${stationLabel} en vivo en EZ2Listen — ${url}`
      : `${prefix}Radio sin anuncios en EZ2Listen — ${url}`;
  }

  if (locale === 'it') {
    const prefix = listenTogether ? 'Ascoltiamo la stessa musica insieme! 🎧 ' : '';
    if (track && track.title) {
      const trackLabel = track.artist ? `"${track.title}" di ${track.artist}` : `"${track.title}"`;
      return stationLabel
        ? `${prefix}Ora in onda: ${trackLabel} su ${stationLabel} con EZ2Listen — ${url}`
        : `${prefix}Ora in onda: ${trackLabel} con EZ2Listen — ${url}`;
    }
    return stationLabel
      ? `${prefix}Ascolto ${stationLabel} in diretta su EZ2Listen — ${url}`
      : `${prefix}Radio senza pubblicità su EZ2Listen — ${url}`;
  }

  const enPrefix = listenTogether ? "Let's listen to the same music together! " : '';
  if (track && track.title) {
    const trackLabel = track.artist
      ? `"${track.title}" by ${track.artist}`
      : `"${track.title}"`;
    if (stationLabel) {
      return `${enPrefix}Listening to ${trackLabel} on ${stationLabel} via EZ2Listen — ${url}`;
    }
    return `${enPrefix}Listening to ${trackLabel} via EZ2Listen — ${url}`;
  }

  if (stationLabel) {
    return `${enPrefix}Listening to ${stationLabel} on EZ2Listen — ${url}`;
  }

  return `${enPrefix}Listening to ad-free radio on EZ2Listen — ${url}`;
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

export interface RenderShareCardPayload {
  track: NowPlayingTrack | null;
  station: Station | null;
  artworkImage?: HTMLImageElement | null;
  shareUrl?: string;
  qrMatrix?: boolean[][] | null;
  badgeText?: string;
  hostGiftQrMatrix?: boolean[][] | null;
  hostGiftLabel?: string;
}

function drawQrMatrixBlock(
  ctx: CanvasRenderingContext2D,
  matrix: readonly (readonly boolean[])[],
  x: number,
  y: number,
  boxSize: number,
  caption?: string,
): void {
  const count = matrix.length;
  if (count === 0) return;

  ctx.save();
  drawRoundedRect(ctx, x, y, boxSize, boxSize, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const pad = Math.max(8, Math.floor(boxSize * 0.08));
  const innerSize = boxSize - pad * 2;
  const moduleSize = innerSize / count;

  ctx.fillStyle = '#0F172A';
  for (let row = 0; row < count; row += 1) {
    const line = matrix[row];
    if (!line) continue;
    for (let col = 0; col < line.length; col += 1) {
      if (line[col]) {
        ctx.fillRect(
          x + pad + col * moduleSize,
          y + pad + row * moduleSize,
          Math.ceil(moduleSize),
          Math.ceil(moduleSize),
        );
      }
    }
  }

  if (caption && caption.trim().length > 0) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(truncateLine(ctx, caption.trim(), boxSize + 100), x + boxSize / 2, y + boxSize + 22);
  }

  ctx.restore();
}

export function renderShareCardToCanvas(
  canvas: HTMLCanvasElement,
  payload: RenderShareCardPayload,
): string {
  const size = 1080;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas.toDataURL('image/png');
  }

  const primary = payload.station?.accentPrimary ?? '#3b6df6';
  const secondary = payload.station?.accentSecondary ?? '#0b1020';

  const bgGradient = ctx.createLinearGradient(0, 0, size, size);
  bgGradient.addColorStop(0, '#0b1020');
  bgGradient.addColorStop(0.32, secondary);
  bgGradient.addColorStop(0.68, '#1e1b4b');
  bgGradient.addColorStop(1, primary);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, size, size);

  if (typeof ctx.createRadialGradient === 'function') {
    const skyWash = ctx.createRadialGradient(size * 0.16, size * 0.18, 24, size * 0.16, size * 0.18, size * 0.56);
    skyWash.addColorStop(0, 'rgba(59, 109, 246, 0.36)');
    skyWash.addColorStop(1, 'rgba(59, 109, 246, 0)');
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, size, size);

    const lavenderWash = ctx.createRadialGradient(size * 0.84, size * 0.2, 24, size * 0.84, size * 0.2, size * 0.54);
    lavenderWash.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
    lavenderWash.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = lavenderWash;
    ctx.fillRect(0, 0, size, size);

    const roseWash = ctx.createRadialGradient(size * 0.54, size * 0.88, 24, size * 0.54, size * 0.88, size * 0.52);
    roseWash.addColorStop(0, 'rgba(236, 72, 153, 0.26)');
    roseWash.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = roseWash;
    ctx.fillRect(0, 0, size, size);
  }

  // Subtle frosted glass card container with intertwined sky-lavender-rose border
  ctx.save();
  drawRoundedRect(ctx, 72, 72, size - 144, size - 144, 40);
  ctx.fillStyle = 'rgba(11, 16, 32, 0.74)';
  ctx.fill();
  const cardBorderGrad = ctx.createLinearGradient(72, 72, size - 72, size - 72);
  cardBorderGrad.addColorStop(0, 'rgba(59, 109, 246, 0.45)');
  cardBorderGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.42)');
  cardBorderGrad.addColorStop(1, 'rgba(236, 72, 153, 0.38)');
  ctx.strokeStyle = cardBorderGrad;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Optional top badge pill
  if (payload.badgeText && payload.badgeText.trim().length > 0) {
    const cleanBadge = truncateLine(ctx, payload.badgeText.trim(), 680);
    ctx.save();
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    const textWidth =
      typeof ctx.measureText === 'function' ? ctx.measureText(cleanBadge).width : cleanBadge.length * 12;
    const pillWidth = Math.min(720, Math.max(220, textWidth + 44));
    const pillX = (size - pillWidth) / 2;
    drawRoundedRect(ctx, pillX, 94, pillWidth, 38, 19);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanBadge, size / 2, 113);
    ctx.restore();
  }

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

  const hasCornerQr =
    (payload.qrMatrix && payload.qrMatrix.length > 0) ||
    (payload.hostGiftQrMatrix && payload.hostGiftQrMatrix.length > 0);

  // Optional share URL line above footer
  if (payload.shareUrl && isSafeExternalUrl(payload.shareUrl)) {
    const cleanShareUrl = payload.shareUrl.trim().replace(/^https:\/\//i, '');
    ctx.fillStyle = 'rgba(147, 197, 253, 0.9)';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(truncateLine(ctx, cleanShareUrl, hasCornerQr ? 540 : 820), size / 2, 892);
  }

  // Optional corner QR codes
  if (payload.qrMatrix && payload.qrMatrix.length > 0) {
    drawQrMatrixBlock(ctx, payload.qrMatrix, 856, 836, 128, 'SCAN TO LISTEN');
  }
  if (payload.hostGiftQrMatrix && payload.hostGiftQrMatrix.length > 0) {
    drawQrMatrixBlock(
      ctx,
      payload.hostGiftQrMatrix,
      96,
      836,
      128,
      payload.hostGiftLabel?.trim() || 'Host Gift QR',
    );
  }

  // Footer branding
  ctx.fillStyle = 'rgba(148, 163, 184, 0.92)';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  const footerText = 'ez2listen.com · Free Zero-Ad Radio & Travel Soundscapes';
  ctx.fillText(
    hasCornerQr ? truncateLine(ctx, footerText, 560) : footerText,
    size / 2,
    948,
  );

  return canvas.toDataURL('image/png');
}
