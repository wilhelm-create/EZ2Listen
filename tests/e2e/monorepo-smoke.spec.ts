import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, expect, _electron as electron, type ElectronApplication } from '@playwright/test';

const REPO_ROOT = path.resolve(__dirname, '../..');
const WEB_PORT = 3456;
const WEB_BASE_URL = `http://127.0.0.1:${WEB_PORT}`;
const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard)\b/i;
const FORBIDDEN_LEGACY_PROVIDER_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;

async function waitForHttpOk(url: string, timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return;
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err: unknown) {
      lastError = err;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(
    `Timed out waiting for ${url} (${lastError instanceof Error ? lastError.message : String(lastError)})`,
  );
}

async function stopChildProcess(child: ChildProcess | null): Promise<void> {
  if (!child || child.exitCode !== null || child.killed) {
    return;
  }
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      try {
        child.kill('SIGKILL');
      } catch {
        // Ignore kill errors
      }
      resolve();
    }, 5_000);

    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });

    try {
      child.kill('SIGTERM');
    } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

test.describe('EZ2Listen Web PWA & Embed E2E', () => {
  let webProcess: ChildProcess | null = null;

  test.beforeAll(async () => {
    const nextBin = path.resolve(REPO_ROOT, 'node_modules/next/dist/bin/next');
    const webCwd = path.resolve(REPO_ROOT, 'apps/web');

    webProcess = spawn(process.execPath, [nextBin, 'start', '-p', String(WEB_PORT), '-H', '127.0.0.1'], {
      cwd: webCwd,
      env: {
        ...process.env,
        NODE_ENV: 'production',
      },
      stdio: 'pipe',
    });

    await waitForHttpOk(`${WEB_BASE_URL}/api/health`, 30_000);
  });

  test.afterAll(async () => {
    await stopChildProcess(webProcess);
    webProcess = null;
  });

  test('home page renders Apple pastel category-first UI, clicking a category opens stations, footer ez2stay.com link, zero legacy provider, and zero pageerrors', async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err);
    });

    const response = await page.goto(`${WEB_BASE_URL}/`, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);

    await expect(page.getByText('EZ2Listen', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Browse by Category')).toBeVisible();
    await expect(page.getByText('Sleep & Rain').first()).toBeVisible();
    await expect(page.getByText('Jazz & Lounge').first()).toBeVisible();

    // Click category to reveal its stations
    await page.getByRole('button', { name: /Sleep & Rain/i }).click();
    await expect(page.getByRole('button', { name: /Categories/i })).toBeVisible();
    await expect(page.getByText('Brown Noise').first()).toBeVisible();
    await expect(page.getByText('Soft Rain').first()).toBeVisible();

    const ez2stayLink = page.locator('a[href="https://ez2stay.com"]').first();
    await expect(ez2stayLink).toBeVisible();

    const githubLink = page.locator('a[href="https://github.com/wilhelm-create/EZ2Listen"]').first();
    await expect(githubLink).toBeVisible();

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(FORBIDDEN_LEGACY_PROVIDER_REGEX);
    expect(bodyText).not.toMatch(FORBIDDEN_ADDRESS_REGEX);

    expect(pageErrors).toHaveLength(0);
  });

  test('?stay= renders sanitized guest welcome banner on / and /embed', async ({ page }) => {
    const response = await page.goto(
      `${WEB_BASE_URL}/?stay=Popcorn%20Hostel&preset=sleep`,
      { waitUntil: 'networkidle' },
    );
    expect(response?.status()).toBe(200);
    await expect(page.getByText(/Welcome, guest of/i)).toBeVisible();
    await expect(page.getByText('Popcorn Hostel')).toBeVisible();

    const embedRes = await page.goto(
      `${WEB_BASE_URL}/embed?preset=sleep&theme=guide2026&stay=Serene%20Studio`,
      { waitUntil: 'networkidle' },
    );
    expect(embedRes?.status()).toBe(200);
    await expect(page.getByText(/Welcome, guest of/i)).toBeVisible();
    await expect(page.getByText('Serene Studio')).toBeVisible();
  });

  test('embed sleep guide2026 ro loads without autoplay and sends frame-ancestors CSP allowing ez2stay.com', async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err);
    });

    const response = await page.goto(
      `${WEB_BASE_URL}/embed?preset=sleep&theme=guide2026&lang=ro`,
      { waitUntil: 'networkidle' },
    );
    expect(response?.status()).toBe(200);

    const csp = response?.headers()['content-security-policy'] ?? '';
    expect(csp).toContain('frame-ancestors');
    expect(csp).toContain('https://ez2stay.com');
    expect(csp).toContain('https://*.ez2stay.com');
    expect(csp).toContain('https://*.ez2stay.site');

    await expect(page.getByText(/Apasă pentru a porni/i)).toBeVisible();

    const audioCheck = await page.evaluate(() => {
      const audios = Array.from(document.querySelectorAll('audio'));
      return {
        count: audios.length,
        allPaused: audios.every((el) => el.paused === true),
      };
    });
    expect(audioCheck.allPaused).toBe(true);
    expect(pageErrors).toHaveLength(0);
  });

  test('embed lobby-safe exposes ONLY all 8 lobby-safe procedural soundscapes', async ({ page }) => {
    const response = await page.goto(
      `${WEB_BASE_URL}/embed?preset=lobby-safe&theme=guide2026`,
      { waitUntil: 'networkidle' },
    );
    expect(response?.status()).toBe(200);

    const stationItems = page.locator('[role="list"][aria-label="Preset stations"] [role="listitem"]');
    const count = await stationItems.count();
    expect(count).toBe(8);

    const names = (await stationItems.allTextContents()).map((t) => t.trim());
    const allowedSoundscapes = new Set([
      'Brown Noise (Dorm Sleep Shield)',
      'Soft Rain',
      'Ocean Waves',
      'Warm Fireplace',
      '40Hz Binaural Focus',
      'Pink Noise (Hotel & Light-Sleeper Balance)',
      'Airplane Cabin Mask (In-Flight Focus & Sleep)',
      'Alpine Creek & Breeze (Cabin & Glamping)',
    ]);
    for (const name of names) {
      expect(allowedSoundscapes.has(name), `Unexpected non-lobby-safe station: ${name}`).toBe(true);
    }

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('Radio Paradise');
    expect(bodyText).not.toContain('SomaFM');
    expect(bodyText).not.toContain('Radio Swiss');
    expect(bodyText).not.toMatch(FORBIDDEN_LEGACY_PROVIDER_REGEX);
  });

  test('public routes return 200, /api/stations serves zero-ad providers, and /privacy contains legal info with zero street addresses', async ({
    request,
    page,
  }) => {
    const routes = ['/privacy', '/download', '/llms.txt', '/sitemap.xml'];
    for (const route of routes) {
      const res = await request.get(`${WEB_BASE_URL}${route}`);
      expect(res.status(), `Expected HTTP 200 for ${route}`).toBe(200);
      const body = await res.text();
      expect(body, `Unexpected legacy provider reference on ${route}`).not.toMatch(
        FORBIDDEN_LEGACY_PROVIDER_REGEX,
      );
    }

    const legacyBroadcastersRes = await request.get(`${WEB_BASE_URL}/broadcasters`, {
      maxRedirects: 0,
    });
    expect(legacyBroadcastersRes.status()).toBe(308);
    expect(legacyBroadcastersRes.headers()['location']).toMatch(/\/privacy$/);

    const stationsRes = await request.get(`${WEB_BASE_URL}/api/stations`);
    expect(stationsRes.status()).toBe(200);
    const stationsPayload = (await stationsRes.json()) as {
      stations: Array<{ id: string; providerId: string }>;
    };
    expect(stationsPayload.stations.length).toBeGreaterThan(20);
    expect(stationsPayload.stations.some((s) => s.providerId === 'rondo')).toBe(true);
    expect(stationsPayload.stations.some((s) => s.providerId === 'fluxfm')).toBe(true);
    expect(stationsPayload.stations.some((s) => s.providerId === 'kexp')).toBe(true);
    expect(
      stationsPayload.stations.every((s) => !FORBIDDEN_LEGACY_PROVIDER_REGEX.test(s.providerId)),
    ).toBe(true);

    await page.goto(`${WEB_BASE_URL}/privacy`, { waitUntil: 'networkidle' });
    const privacyText = await page.locator('body').innerText();

    expect(privacyText).toContain('ECHIPA DE TOCILARI S.R.L.');
    expect(privacyText).toContain('47591744');
    expect(privacyText).toContain('J40/2298/2023');
    expect(privacyText).toContain('contact@ez2listen.com');
    expect(privacyText).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(privacyText).not.toMatch(FORBIDDEN_LEGACY_PROVIDER_REGEX);
  });
});

interface DesktopStateSnapshot {
  likedSongs: Array<{
    canonicalKey: string;
    title: string;
    stationId: string;
  }>;
}

interface DesktopTelemetrySnapshot {
  status: string;
  isRecording: boolean;
  adShieldActive: boolean;
}

interface DesktopStationSnapshot {
  id: string;
  name: string;
  providerId: string;
}

interface ElectronWindowWithBridge extends Window {
  ez2listen: {
    getStreamTelemetry: () => Promise<DesktopTelemetrySnapshot>;
    getStations: () => Promise<DesktopStationSnapshot[]>;
    getState: () => Promise<DesktopStateSnapshot>;
  };
}

test.describe('EZ2Listen Desktop Electron E2E', () => {
  let electronApp: ElectronApplication | null = null;
  let tempUserDataDir = '';

  test.beforeAll(async () => {
    tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2listen-desktop-e2e-'));

    const env: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && key !== 'ELECTRON_RUN_AS_NODE') {
        env[key] = value;
      }
    }
    env.EZ2LISTEN_USER_DATA = tempUserDataDir;
    env.ELECTRON_DISABLE_GPU = '1';
    env.EZ2LISTEN_OFFLINE_MODE = '1';
    env.EZ2LISTEN_DISABLE_TRAY = '1';

    electronApp = await electron.launch({
      args: ['--no-sandbox', path.resolve(REPO_ROOT, 'apps/desktop/out/main/index.js')],
      env,
    });
  });

  test.afterAll(async () => {
    if (electronApp) {
      await electronApp.close();
      electronApp = null;
    }
    if (tempUserDataDir) {
      fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    }
  });

  test('launches main window, exposes ez2listen IPC bridge, persists likes, and renders 1080x1080 Share PNG', async () => {
    expect(electronApp).not.toBeNull();
    const page = await electronApp!.firstWindow();
    await page.waitForLoadState('domcontentloaded');

    await expect(page.getByText('EZ2Listen', { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });

    const bridgeType = await page.evaluate(() => typeof (window as unknown as ElectronWindowWithBridge).ez2listen);
    expect(bridgeType).toBe('object');

    const telemetry = await page.evaluate(async () => {
      const api = (window as unknown as ElectronWindowWithBridge).ez2listen;
      return api.getStreamTelemetry();
    });
    expect(telemetry.status).toBe('idle');
    expect(telemetry.isRecording).toBe(false);
    expect(telemetry.adShieldActive).toBe(false);

    const stations = await page.evaluate(async () => {
      const api = (window as unknown as ElectronWindowWithBridge).ez2listen;
      return api.getStations();
    });
    expect(stations.length).toBeGreaterThan(5);
    expect(stations.some((s) => s.providerId === 'soundscape')).toBe(true);
    expect(stations.every((s) => !FORBIDDEN_LEGACY_PROVIDER_REGEX.test(s.providerId))).toBe(true);

    // Select a procedural soundscape station so Like button becomes enabled
    const brownNoiseBtn = page.getByRole('button', { name: /Brown Noise/i }).first();
    await expect(brownNoiseBtn).toBeVisible();
    await brownNoiseBtn.click();

    const likeBtn = page.getByRole('button', { name: /Like current track/i });
    await expect(likeBtn).toBeEnabled({ timeout: 10_000 });
    await likeBtn.click();

    await expect
      .poll(
        async () =>
          page.evaluate(async () => {
            const api = (window as unknown as ElectronWindowWithBridge).ez2listen;
            const state = await api.getState();
            return state.likedSongs.length;
          }),
        { timeout: 10_000 },
      )
      .toBe(1);

    const persistedState = await page.evaluate(async () => {
      const api = (window as unknown as ElectronWindowWithBridge).ez2listen;
      return api.getState();
    });
    expect(persistedState.likedSongs[0]?.stationId).toBe('soundscape:brown-noise');

    // Open Share modal and verify 1080x1080 PNG canvas output
    const shareBtn = page.getByRole('button', { name: /Share current track/i });
    await expect(shareBtn).toBeVisible();
    await shareBtn.click();

    const shareDialog = page.getByRole('dialog', { name: /Share Now Playing Card/i });
    await expect(shareDialog).toBeVisible();

    const canvasInfo = await shareDialog.locator('canvas').evaluate((el: HTMLCanvasElement) => ({
      width: el.width,
      height: el.height,
      dataUrl: el.toDataURL('image/png'),
    }));

    expect(canvasInfo.width).toBe(1080);
    expect(canvasInfo.height).toBe(1080);
    expect(canvasInfo.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(canvasInfo.dataUrl.length).toBeGreaterThan(1000);
  });
});
