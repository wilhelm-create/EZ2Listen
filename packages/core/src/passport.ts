export const MAX_PASSPORT_ACTIVE_DAYS = 365;
export const ESTIMATED_MB_PER_MINUTE_192KBPS = 1.44;

const ISO_COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const LOCAL_DATE_KEY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface PassportStationRecord {
  name: string;
  minutes: number;
  countryCode?: string;
}

export interface ListeningPassportStats {
  totalListeningMinutes: number;
  zeroMbMinutes: number;
  adFreeTracksHeard: number;
  countryMinutes: Record<string, number>;
  stationMinutes: Record<string, PassportStationRecord>;
  activeDays: string[];
  lastUpdatedIso: string;
  communityXp?: number;
  communityXpDateKey?: string;
  communityXpToday?: number;
}

export interface RecordListeningMinuteInput {
  stationId: string;
  stationName: string;
  countryCode?: string;
  isZeroMbSoundscape: boolean;
  nowDate?: Date;
}

export interface PassportCountryEntry {
  countryCode: string;
  minutes: number;
}

export interface PassportTopStationEntry {
  stationId: string;
  name: string;
  minutes: number;
  countryCode?: string;
}

export interface ListeningPassportSummary {
  totalListeningMinutes: number;
  zeroMbMinutes: number;
  adFreeTracksHeard: number;
  totalHours: string;
  totalHoursNumeric: number;
  estimatedMbSaved: number;
  countriesVisitedCount: number;
  topCountries: PassportCountryEntry[];
  topStations: PassportTopStationEntry[];
  currentStreakDays: number;
  activeDaysCount: number;
}

export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDateKey(key: string): { year: number; monthIndex: number; day: number } | null {
  const match = LOCAL_DATE_KEY_REGEX.exec(key.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return null;
  }
  const probe = new Date(year, monthIndex, day, 12, 0, 0, 0);
  if (
    probe.getFullYear() !== year ||
    probe.getMonth() !== monthIndex ||
    probe.getDate() !== day
  ) {
    return null;
  }
  return { year, monthIndex, day };
}

function stepLocalDateKey(key: string, deltaDays: number): string | null {
  const parsed = parseLocalDateKey(key);
  if (!parsed) return null;
  const shifted = new Date(parsed.year, parsed.monthIndex, parsed.day + deltaDays, 12, 0, 0, 0);
  return formatLocalDateKey(shifted);
}

function normalizePassportCountryCode(raw: string | undefined): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const normalized = raw.trim().toUpperCase();
  return ISO_COUNTRY_CODE_REGEX.test(normalized) ? normalized : undefined;
}

function normalizeActiveDays(days: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of days) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (parseLocalDateKey(trimmed)) {
      unique.add(trimmed);
    }
  }
  const sorted = Array.from(unique).sort((a, b) => a.localeCompare(b));
  if (sorted.length <= MAX_PASSPORT_ACTIVE_DAYS) {
    return sorted;
  }
  return sorted.slice(sorted.length - MAX_PASSPORT_ACTIVE_DAYS);
}

export function createEmptyPassportStats(nowDate: Date = new Date()): ListeningPassportStats {
  return {
    totalListeningMinutes: 0,
    zeroMbMinutes: 0,
    adFreeTracksHeard: 0,
    countryMinutes: {},
    stationMinutes: {},
    activeDays: [],
    lastUpdatedIso: nowDate.toISOString(),
    communityXp: 0,
  };
}

export function recordListeningMinute(
  stats: ListeningPassportStats,
  input: RecordListeningMinuteInput,
): ListeningPassportStats {
  const stationId = input.stationId.trim();
  if (!stationId) {
    return stats;
  }

  const now = input.nowDate ?? new Date();
  const stationName = input.stationName.trim() || stationId;
  const countryCode = normalizePassportCountryCode(input.countryCode);
  const todayKey = formatLocalDateKey(now);

  const safeTotal = Math.max(0, Math.floor(stats.totalListeningMinutes || 0)) + 1;
  const safeZeroMb =
    Math.max(0, Math.floor(stats.zeroMbMinutes || 0)) + (input.isZeroMbSoundscape ? 1 : 0);
  const safeTracks = Math.max(0, Math.floor(stats.adFreeTracksHeard || 0));

  const nextCountryMinutes: Record<string, number> = { ...stats.countryMinutes };
  if (countryCode) {
    const prevCountry = Math.max(0, Math.floor(nextCountryMinutes[countryCode] ?? 0));
    nextCountryMinutes[countryCode] = prevCountry + 1;
  }

  const existingStation = stats.stationMinutes[stationId];
  const prevStationMinutes = Math.max(0, Math.floor(existingStation?.minutes ?? 0));
  const resolvedStationCountry =
    countryCode ?? normalizePassportCountryCode(existingStation?.countryCode);

  const nextStationRecord: PassportStationRecord = {
    name: stationName,
    minutes: prevStationMinutes + 1,
    ...(resolvedStationCountry ? { countryCode: resolvedStationCountry } : {}),
  };

  const nextStationMinutes: Record<string, PassportStationRecord> = {
    ...stats.stationMinutes,
    [stationId]: nextStationRecord,
  };

  const nextActiveDays = normalizeActiveDays([...(stats.activeDays ?? []), todayKey]);

  return {
    totalListeningMinutes: safeTotal,
    zeroMbMinutes: safeZeroMb,
    adFreeTracksHeard: safeTracks,
    countryMinutes: nextCountryMinutes,
    stationMinutes: nextStationMinutes,
    activeDays: nextActiveDays,
    lastUpdatedIso: now.toISOString(),
  };
}

function computeCurrentStreakDays(activeDays: readonly string[], nowDate: Date): number {
  if (activeDays.length === 0) return 0;
  const daySet = new Set(activeDays);
  const todayKey = formatLocalDateKey(nowDate);
  const yesterdayKey = stepLocalDateKey(todayKey, -1);

  let cursor: string | null = null;
  if (daySet.has(todayKey)) {
    cursor = todayKey;
  } else if (yesterdayKey && daySet.has(yesterdayKey)) {
    cursor = yesterdayKey;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor && daySet.has(cursor)) {
    streak += 1;
    cursor = stepLocalDateKey(cursor, -1);
  }
  return streak;
}

export function computePassportSummary(
  stats: ListeningPassportStats,
  nowDate: Date = new Date(),
): ListeningPassportSummary {
  const totalListeningMinutes = Math.max(0, Math.floor(stats.totalListeningMinutes || 0));
  const zeroMbMinutes = Math.max(0, Math.floor(stats.zeroMbMinutes || 0));
  const adFreeTracksHeard = Math.max(0, Math.floor(stats.adFreeTracksHeard || 0));

  const totalHoursNumeric = Math.round((totalListeningMinutes / 60) * 10) / 10;
  const totalHours = (totalListeningMinutes / 60).toFixed(1);
  const estimatedMbSaved = Math.round(zeroMbMinutes * ESTIMATED_MB_PER_MINUTE_192KBPS);

  const topCountries: PassportCountryEntry[] = Object.entries(stats.countryMinutes ?? {})
    .map(([rawCode, rawMinutes]) => ({
      countryCode: normalizePassportCountryCode(rawCode),
      minutes: Math.max(0, Math.floor(rawMinutes || 0)),
    }))
    .filter(
      (entry): entry is PassportCountryEntry =>
        Boolean(entry.countryCode) && entry.minutes > 0,
    )
    .sort((a, b) =>
      b.minutes !== a.minutes ? b.minutes - a.minutes : a.countryCode.localeCompare(b.countryCode),
    );

  const topStations: PassportTopStationEntry[] = Object.entries(stats.stationMinutes ?? {})
    .map(([stationId, record]): PassportTopStationEntry | null => {
      if (!record || typeof record !== 'object') return null;
      const minutes = Math.max(0, Math.floor(record.minutes || 0));
      if (minutes <= 0) return null;
      const countryCode = normalizePassportCountryCode(record.countryCode);
      return {
        stationId,
        name: (record.name || stationId).trim() || stationId,
        minutes,
        ...(countryCode ? { countryCode } : {}),
      };
    })
    .filter((entry): entry is PassportTopStationEntry => entry !== null)
    .sort((a, b) =>
      b.minutes !== a.minutes ? b.minutes - a.minutes : a.name.localeCompare(b.name),
    )
    .slice(0, 5);

  const normalizedDays = normalizeActiveDays(stats.activeDays ?? []);
  const currentStreakDays = computeCurrentStreakDays(normalizedDays, nowDate);

  return {
    totalListeningMinutes,
    zeroMbMinutes,
    adFreeTracksHeard,
    totalHours,
    totalHoursNumeric,
    estimatedMbSaved,
    countriesVisitedCount: topCountries.length,
    topCountries,
    topStations,
    currentStreakDays,
    activeDaysCount: normalizedDays.length,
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

function drawStatGlassTile(
  ctx: CanvasRenderingContext2D,
  options: {
    x: number;
    y: number;
    width: number;
    height: number;
    accentStroke: string;
    label: string;
    value: string;
    valueColor: string;
    subtext: string;
  },
): void {
  const { x, y, width, height, accentStroke, label, value, valueColor, subtext } = options;
  ctx.save();
  drawRoundedRect(ctx, x, y, width, height, 26);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.strokeStyle = accentStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = 'rgba(191, 219, 254, 0.88)';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, label, width - 48), x + 26, y + 38);

  ctx.fillStyle = valueColor;
  ctx.font = '700 48px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, value, width - 48), x + 26, y + 94);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.92)';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, subtext, width - 48), x + 26, y + 124);
  ctx.restore();
}

function safeCanvasToDataUrl(canvas: HTMLCanvasElement): string {
  if (typeof canvas.toDataURL !== 'function') {
    return '';
  }
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

export function renderListeningPassportCard(
  canvas: HTMLCanvasElement,
  summary: ListeningPassportSummary,
  brandLabel?: string,
): string {
  const size = 1080;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return safeCanvasToDataUrl(canvas);
  }

  // Nano Banana 3 nocturnal sky-lavender-rose gradient backdrop (zero green/orange)
  const bgGradient = ctx.createLinearGradient(0, 0, size, size);
  bgGradient.addColorStop(0, '#0b1020');
  bgGradient.addColorStop(0.35, '#131c38');
  bgGradient.addColorStop(0.7, '#1e1b4b');
  bgGradient.addColorStop(1, '#3b6df6');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, size, size);

  if (typeof ctx.createRadialGradient === 'function') {
    const skyWash = ctx.createRadialGradient(
      size * 0.16,
      size * 0.16,
      24,
      size * 0.16,
      size * 0.16,
      size * 0.56,
    );
    skyWash.addColorStop(0, 'rgba(59, 109, 246, 0.36)');
    skyWash.addColorStop(1, 'rgba(59, 109, 246, 0)');
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, size, size);

    const lavenderWash = ctx.createRadialGradient(
      size * 0.85,
      size * 0.2,
      24,
      size * 0.85,
      size * 0.2,
      size * 0.54,
    );
    lavenderWash.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
    lavenderWash.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = lavenderWash;
    ctx.fillRect(0, 0, size, size);

    const roseWash = ctx.createRadialGradient(
      size * 0.52,
      size * 0.88,
      24,
      size * 0.52,
      size * 0.88,
      size * 0.52,
    );
    roseWash.addColorStop(0, 'rgba(236, 72, 153, 0.28)');
    roseWash.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = roseWash;
    ctx.fillRect(0, 0, size, size);
  }

  // Outer frosted glass container
  ctx.save();
  drawRoundedRect(ctx, 64, 64, size - 128, size - 128, 42);
  ctx.fillStyle = 'rgba(11, 16, 32, 0.78)';
  ctx.fill();
  const frameBorder = ctx.createLinearGradient(64, 64, size - 64, size - 64);
  frameBorder.addColorStop(0, 'rgba(59, 109, 246, 0.5)');
  frameBorder.addColorStop(0.5, 'rgba(139, 92, 246, 0.45)');
  frameBorder.addColorStop(1, 'rgba(236, 72, 153, 0.42)');
  ctx.strokeStyle = frameBorder;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Privacy-first badge pill
  const badgeText = 'PRIVACY-FIRST · 100% LOCAL · ZERO TRACKING';
  ctx.save();
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  const measuredBadgeWidth =
    typeof ctx.measureText === 'function' ? ctx.measureText(badgeText).width : badgeText.length * 12;
  const pillWidth = Math.min(760, Math.max(380, measuredBadgeWidth + 52));
  const pillX = (size - pillWidth) / 2;
  drawRoundedRect(ctx, pillX, 96, pillWidth, 40, 20);
  ctx.fillStyle = 'rgba(59, 109, 246, 0.24)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#E0F2FE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, size / 2, 116);
  ctx.restore();

  // Title & subtitle
  const headingText = brandLabel?.trim() || 'LISTENING PASSPORT';
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 48px system-ui, -apple-system, sans-serif';
  ctx.fillText(truncateLine(ctx, headingText, 860), size / 2, 192);

  ctx.fillStyle = 'rgba(191, 219, 254, 0.88)';
  ctx.font = '500 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Zero-Ad World Radio & Offline Soundscapes', size / 2, 232);
  ctx.restore();

  // 2x2 Stat Tiles
  const countryCodesPreview =
    summary.topCountries.length > 0
      ? summary.topCountries
          .slice(0, 5)
          .map((c) => c.countryCode)
          .join(' · ')
      : 'World Radio';

  drawStatGlassTile(ctx, {
    x: 104,
    y: 266,
    width: 420,
    height: 144,
    accentStroke: 'rgba(96, 165, 250, 0.42)',
    label: 'AD-FREE HOURS',
    value: `${summary.totalHours}h`,
    valueColor: '#F8FAFC',
    subtext: `${summary.totalListeningMinutes} min · ${summary.adFreeTracksHeard} tracks`,
  });

  drawStatGlassTile(ctx, {
    x: 556,
    y: 266,
    width: 420,
    height: 144,
    accentStroke: 'rgba(129, 140, 248, 0.42)',
    label: 'COUNTRIES VISITED',
    value: `${summary.countriesVisitedCount}`,
    valueColor: '#93C5FD',
    subtext: countryCodesPreview,
  });

  drawStatGlassTile(ctx, {
    x: 104,
    y: 432,
    width: 420,
    height: 144,
    accentStroke: 'rgba(192, 132, 252, 0.42)',
    label: '0-MB AUDIO SAVED',
    value: `${summary.estimatedMbSaved} MB`,
    valueColor: '#C4B5FD',
    subtext: `${summary.zeroMbMinutes} min procedural 0-MB audio`,
  });

  drawStatGlassTile(ctx, {
    x: 556,
    y: 432,
    width: 420,
    height: 144,
    accentStroke: 'rgba(244, 114, 182, 0.42)',
    label: 'LISTENING STREAK',
    value: `${summary.currentStreakDays}d`,
    valueColor: '#F9A8D4',
    subtext: `${summary.activeDaysCount} active days on device`,
  });

  // Top Stations glass section
  const panelX = 104;
  const panelY = 602;
  const panelWidth = 872;
  const panelHeight = 292;

  ctx.save();
  drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 28);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('TOP STATIONS', panelX + 28, panelY + 40);

  if (summary.topStations.length === 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'Press play on any ad-free station or 0-MB soundscape to stamp your passport',
      size / 2,
      panelY + 162,
    );
  } else {
    const stationsToDraw = summary.topStations.slice(0, 5);
    stationsToDraw.forEach((station, idx) => {
      const rowY = panelY + 84 + idx * 44;
      const countryBadge = station.countryCode ? ` [${station.countryCode}]` : '';
      const stationLabel = `${idx + 1}. ${station.name}${countryBadge}`;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 23px system-ui, -apple-system, sans-serif';
      ctx.fillText(truncateLine(ctx, stationLabel, 660), panelX + 28, rowY);

      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(191, 219, 254, 0.92)';
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${station.minutes} min`, panelX + panelWidth - 28, rowY);
    });
  }
  ctx.restore();

  // Privacy disclaimer & ez2listen.com footer
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
  ctx.font = '500 19px system-ui, -apple-system, sans-serif';
  ctx.fillText('Stored 100% locally in your browser · Zero tracking · Zero ads', size / 2, 938);

  ctx.fillStyle = '#E0F2FE';
  ctx.font = '700 25px system-ui, -apple-system, sans-serif';
  ctx.fillText('ez2listen.com · Free Zero-Ad Radio & Travel Soundscapes', size / 2, 976);
  ctx.restore();

  return safeCanvasToDataUrl(canvas);
}

export function recordCommunityFeedbackXp(
  stats: ListeningPassportStats,
  amount: number = 5,
  nowDate: Date = new Date(),
  dailyCap: number = 30,
): { stats: ListeningPassportStats; awardedXp: number } {
  const safeAmount = Math.max(0, Math.floor(Number.isFinite(amount) ? amount : 0));
  const safeCap = Math.max(0, Math.floor(Number.isFinite(dailyCap) ? dailyCap : 30));
  if (safeAmount === 0 || safeCap === 0) {
    return { stats, awardedXp: 0 };
  }

  const todayKey = formatLocalDateKey(nowDate);
  const previousToday =
    stats.communityXpDateKey === todayKey
      ? Math.max(0, Math.floor(stats.communityXpToday ?? 0))
      : 0;
  const remaining = Math.max(0, safeCap - previousToday);
  const awardedXp = Math.min(safeAmount, remaining);
  if (awardedXp <= 0) {
    return { stats, awardedXp: 0 };
  }

  const nextCommunityXp = Math.max(0, Math.floor(stats.communityXp ?? 0)) + awardedXp;
  return {
    awardedXp,
    stats: {
      ...stats,
      communityXp: nextCommunityXp,
      communityXpDateKey: todayKey,
      communityXpToday: previousToday + awardedXp,
      lastUpdatedIso: nowDate.toISOString(),
    },
  };
}
