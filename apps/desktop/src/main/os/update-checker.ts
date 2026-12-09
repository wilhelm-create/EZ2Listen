import type { UpdateCheckResult } from '../../shared/ipc-channels';

export interface UpdateCheckerOptions {
  currentVersion: string;
  repo?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const DEFAULT_REPO = 'wilhelm-create/EZ2Listen';
const DEFAULT_TIMEOUT_MS = 8000;

function parseSemverTuple(raw: string): [number, number, number] {
  const cleaned = raw.trim().replace(/^v/i, '').split('-')[0] ?? '';
  const parts = cleaned.split('.');
  const major = Number.parseInt(parts[0] ?? '0', 10);
  const minor = Number.parseInt(parts[1] ?? '0', 10);
  const patch = Number.parseInt(parts[2] ?? '0', 10);
  return [
    Number.isFinite(major) && major >= 0 ? major : 0,
    Number.isFinite(minor) && minor >= 0 ? minor : 0,
    Number.isFinite(patch) && patch >= 0 ? patch : 0,
  ];
}

export function compareSemver(a: string, b: string): number {
  const [aMaj, aMin, aPat] = parseSemverTuple(a);
  const [bMaj, bMin, bPat] = parseSemverTuple(b);
  if (aMaj !== bMaj) return aMaj > bMaj ? 1 : -1;
  if (aMin !== bMin) return aMin > bMin ? 1 : -1;
  if (aPat !== bPat) return aPat > bPat ? 1 : -1;
  return 0;
}

interface GithubReleaseAsset {
  name?: unknown;
  browser_download_url?: unknown;
}

interface GithubReleasePayload {
  tag_name?: unknown;
  html_url?: unknown;
  body?: unknown;
  published_at?: unknown;
  assets?: unknown;
}

function pickWindowsDownloadUrl(assets: unknown, fallbackUrl: string): string {
  if (!Array.isArray(assets)) {
    return fallbackUrl;
  }

  const typed = assets.filter(
    (item): item is { name: string; browser_download_url: string } =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as GithubReleaseAsset).name === 'string' &&
      typeof (item as GithubReleaseAsset).browser_download_url === 'string' &&
      ((item as GithubReleaseAsset).browser_download_url as string).startsWith('https://')
  );

  const setupAsset = typed.find((a) => /^EZ2Listen-Setup-.*\.exe$/i.test(a.name));
  if (setupAsset) return setupAsset.browser_download_url;

  const exeAsset = typed.find((a) => /\.exe$/i.test(a.name));
  if (exeAsset) return exeAsset.browser_download_url;

  return fallbackUrl;
}

export class UpdateChecker {
  private readonly currentVersion: string;
  private readonly repo: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private lastResult: UpdateCheckResult | null = null;

  constructor(options: UpdateCheckerOptions) {
    this.currentVersion = options.currentVersion.trim().replace(/^v/i, '') || '1.0.0';
    this.repo = options.repo ?? DEFAULT_REPO;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  public getLastResult(): UpdateCheckResult | null {
    return this.lastResult;
  }

  public async checkForUpdates(): Promise<UpdateCheckResult> {
    const checkedAtIso = new Date().toISOString();
    const fallbackReleaseUrl = `https://github.com/${this.repo}/releases/latest`;
    const endpoint = `https://api.github.com/repos/${this.repo}/releases/latest`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(endpoint, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': `EZ2Listen-Desktop/${this.currentVersion}`,
        },
      });

      if (!response.ok) {
        const result: UpdateCheckResult = {
          status: 'error',
          currentVersion: this.currentVersion,
          latestVersion: null,
          releaseUrl: fallbackReleaseUrl,
          downloadUrl: null,
          releaseNotes: null,
          publishedAt: null,
          checkedAtIso,
          errorMessage: `GitHub API returned HTTP ${response.status}`,
        };
        this.lastResult = result;
        return result;
      }

      const payload = (await response.json()) as GithubReleasePayload;
      const rawTag = typeof payload.tag_name === 'string' ? payload.tag_name.trim() : '';
      const latestVersion = rawTag.replace(/^v/i, '');
      const releaseUrl =
        typeof payload.html_url === 'string' && payload.html_url.startsWith('https://')
          ? payload.html_url
          : fallbackReleaseUrl;

      if (!latestVersion) {
        const result: UpdateCheckResult = {
          status: 'error',
          currentVersion: this.currentVersion,
          latestVersion: null,
          releaseUrl,
          downloadUrl: null,
          releaseNotes: null,
          publishedAt: null,
          checkedAtIso,
          errorMessage: 'Release tag_name missing',
        };
        this.lastResult = result;
        return result;
      }

      const downloadUrl = pickWindowsDownloadUrl(payload.assets, releaseUrl);
      const releaseNotes = typeof payload.body === 'string' ? payload.body.trim() : null;
      const publishedAt =
        typeof payload.published_at === 'string' ? payload.published_at : null;
      const hasUpdate = compareSemver(latestVersion, this.currentVersion) > 0;

      const result: UpdateCheckResult = {
        status: hasUpdate ? 'update-available' : 'up-to-date',
        currentVersion: this.currentVersion,
        latestVersion,
        releaseUrl,
        downloadUrl,
        releaseNotes,
        publishedAt,
        checkedAtIso,
      };
      this.lastResult = result;
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error';
      const result: UpdateCheckResult = {
        status: 'error',
        currentVersion: this.currentVersion,
        latestVersion: null,
        releaseUrl: fallbackReleaseUrl,
        downloadUrl: null,
        releaseNotes: null,
        publishedAt: null,
        checkedAtIso,
        errorMessage: message,
      };
      this.lastResult = result;
      return result;
    } finally {
      clearTimeout(timer);
    }
  }
}
