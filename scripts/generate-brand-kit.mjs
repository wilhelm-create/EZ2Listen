import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { wrapPngAsIco } from './generate-desktop-icon.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, '..');
const assetsDir = resolve(repoRoot, 'marketing/ez2listen-brand-kit/assets');
const nbDir = resolve(repoRoot, 'marketing/ez2listen-brand-kit/nanobanana3');
const webIconsDir = resolve(repoRoot, 'apps/web/public/icons');
const desktopBuildDir = resolve(repoRoot, 'apps/desktop/build');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ICO_PREFIX = Buffer.from([0x00, 0x00, 0x01, 0x00, 0x01, 0x00]);

const PALETTE = {
  midnight: '#0b1020',
  midnightDeep: '#060914',
  pearl: '#f6f8fd',
  opalMist: '#eef2ff',
  skyBlue: '#3b6df6',
  skyLight: '#93c5fd',
  indigo: '#4f46e5',
  iris: '#6366f1',
  lavender: '#8b5cf6',
  lavenderSoft: '#c4b5fd',
  rose: '#ec4899',
  roseSoft: '#f9a8d4',
  ink: '#f8fafc',
  inkMuted: '#cbd5e1',
  slateInk: '#0f172a',
  slateMuted: '#334155',
};

const BRAND = {
  name: 'EZ2Listen',
  domain: 'ez2listen.com',
  handle: '@ez2listen',
  tagline: 'Zero-Ad World Radio & Offline Sleep Soundscapes',
  specs: 'Lossless FLAC • 0-MB Airplane Mode • Free & Open-Source',
};

function loadPngDataUri(filename) {
  const filePath = resolve(nbDir, filename);
  if (!existsSync(filePath)) {
    throw new Error(`Missing Nano Banana 3 master asset: ${filePath}`);
  }
  const buf = readFileSync(filePath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

const NB = {
  logoLight: loadPngDataUri('logo-light-1024.png'),
  logoDark: loadPngDataUri('logo-dark-1024.png'),
  backdropLight: loadPngDataUri('backdrop-light.png'),
  backdropDark: loadPngDataUri('backdrop-dark.png'),
};

const EXECUTABLE_CANDIDATES = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (defaultErr) {
    for (const candidate of EXECUTABLE_CANDIDATES) {
      if (existsSync(candidate)) {
        console.log(`Using system browser executable: ${candidate}`);
        return chromium.launch({ headless: true, executablePath: candidate });
      }
    }
    throw new Error(
      `Failed to launch Playwright Chromium and no Edge/Chrome executable found. Original error: ${defaultErr.message}`
    );
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function nbLogoTile(size, theme = 'dark', radiusPx = Math.round(size * 0.225)) {
  const isLight = theme === 'light';
  const src = isLight ? NB.logoLight : NB.logoDark;
  const bg = isLight ? PALETTE.pearl : PALETTE.midnight;
  const border = isLight
    ? '1.5px solid rgba(255, 255, 255, 0.92)'
    : '1.5px solid rgba(255, 255, 255, 0.24)';
  const shadow = isLight
    ? '0 16px 38px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.98)'
    : '0 20px 46px rgba(2, 6, 23, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.28)';

  return `
    <div style="position:relative;width:${size}px;height:${size}px;border-radius:${radiusPx}px;overflow:hidden;flex-shrink:0;background:${bg};border:${border};box-shadow:${shadow};">
      <img src="${src}" alt="EZ2Listen mark" style="width:100%;height:100%;object-fit:cover;transform:scale(1.48);transform-origin:center;display:block;" />
    </div>
  `;
}

function brandMarkSvg(size) {
  return nbLogoTile(size, 'dark');
}

function darkBackdropHtml(opacity = 0.72) {
  return `
    <img src="${NB.backdropDark}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:${opacity};pointer-events:none;" />
    <div style="position:absolute;inset:0;background:radial-gradient(88% 82% at 50% 48%, rgba(11,16,32,0.18) 0%, rgba(6,9,20,0.68) 100%);pointer-events:none;"></div>
  `;
}

function lightBackdropHtml(opacity = 0.9) {
  return `
    <img src="${NB.backdropLight}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:${opacity};pointer-events:none;" />
    <div style="position:absolute;inset:0;background:radial-gradient(92% 86% at 50% 48%, rgba(246,248,253,0.12) 0%, rgba(238,242,255,0.44) 100%);pointer-events:none;"></div>
  `;
}

function decorativeWaveSvg(width, height, uid = 'decowave', theme = 'dark') {
  const isLight = theme === 'light';
  const op1 = isLight ? '0.45' : '0.72';
  const op2 = isLight ? '0.32' : '0.52';
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 800 220" preserveAspectRatio="none" style="display:block;">
      <defs>
        <linearGradient id="${uid}-g1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#3b6df6" stop-opacity="0" />
          <stop offset="28%" stop-color="#3b6df6" stop-opacity="${op1}" />
          <stop offset="56%" stop-color="#8b5cf6" stop-opacity="${isLight ? '0.55' : '0.85'}" />
          <stop offset="82%" stop-color="#ec4899" stop-opacity="${op1}" />
          <stop offset="100%" stop-color="#ec4899" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="${uid}-g2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#93c5fd" stop-opacity="0" />
          <stop offset="35%" stop-color="#6366f1" stop-opacity="${op2}" />
          <stop offset="70%" stop-color="#f472b6" stop-opacity="${op2}" />
          <stop offset="100%" stop-color="#f9a8d4" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="M0,115 C110,45 200,185 320,110 C440,35 530,180 650,105 C715,65 760,95 800,112" fill="none" stroke="url(#${uid}-g1)" stroke-width="5" stroke-linecap="round" />
      <path d="M0,130 C130,175 230,55 360,122 C490,188 590,62 710,124 C755,146 780,135 800,126" fill="none" stroke="url(#${uid}-g2)" stroke-width="3" stroke-linecap="round" />
    </svg>
  `;
}

function baseStyles() {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${PALETTE.midnight};
      color: ${PALETTE.ink};
      font-family: 'SF Pro Display', 'Segoe UI', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
    }
    .canvas {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background:
        radial-gradient(64% 58% at 12% 14%, rgba(59, 109, 246, 0.34), transparent 64%),
        radial-gradient(58% 52% at 86% 18%, rgba(139, 92, 246, 0.30), transparent 64%),
        radial-gradient(62% 54% at 68% 92%, rgba(236, 72, 153, 0.24), transparent 66%),
        linear-gradient(145deg, #070b17 0%, #0b1020 55%, #111633 100%);
    }
    .canvas-light {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      color: ${PALETTE.slateInk};
      background:
        radial-gradient(64% 58% at 14% 16%, rgba(147, 197, 253, 0.34), transparent 64%),
        radial-gradient(58% 52% at 84% 18%, rgba(196, 181, 253, 0.30), transparent 64%),
        radial-gradient(62% 54% at 70% 90%, rgba(249, 168, 212, 0.24), transparent 66%),
        linear-gradient(145deg, #ffffff 0%, #f6f8fd 54%, #eef2ff 100%);
    }
    .grid-dots {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(226, 232, 240, 0.08) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
    }
    .grid-dots-light {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
    }
    .glass-card {
      background: linear-gradient(145deg, rgba(11, 16, 32, 0.64) 0%, rgba(15, 23, 42, 0.50) 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.20);
      box-shadow:
        0 28px 72px rgba(4, 7, 20, 0.62),
        inset 0 1px 0 rgba(255, 255, 255, 0.26),
        inset 0 -1px 0 rgba(139, 92, 246, 0.20);
      backdrop-filter: blur(22px);
    }
    .glass-card-light {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.80) 0%, rgba(246, 248, 253, 0.66) 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.94);
      box-shadow:
        0 28px 72px rgba(15, 23, 42, 0.11),
        inset 0 1px 0 rgba(255, 255, 255, 0.98),
        inset 0 -1px 0 rgba(99, 102, 241, 0.14);
      backdrop-filter: blur(22px);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.10);
      border: 1px solid rgba(255, 255, 255, 0.22);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
      color: #f1f5f9;
      font-weight: 600;
      letter-spacing: 0.01em;
      white-space: nowrap;
    }
    .pill-accent {
      background: linear-gradient(135deg, rgba(59, 109, 246, 0.36), rgba(139, 92, 246, 0.34), rgba(236, 72, 153, 0.26));
      border: 1px solid rgba(196, 181, 253, 0.45);
      color: #ffffff;
    }
    .pill-light {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid rgba(148, 163, 184, 0.34);
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.98);
      color: #0f172a;
      font-weight: 650;
      letter-spacing: 0.01em;
      white-space: nowrap;
    }
    .pill-light-accent {
      background: linear-gradient(135deg, rgba(59, 109, 246, 0.14), rgba(99, 102, 241, 0.14), rgba(236, 72, 153, 0.11));
      border: 1px solid rgba(79, 70, 229, 0.28);
      color: #1e1b4b;
    }
    .gradient-wordmark {
      background: linear-gradient(110deg, #ffffff 10%, #bfdbfe 48%, #ddd6fe 78%, #fbcfe8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .gradient-wordmark-light {
      background: linear-gradient(110deg, #0f172a 14%, #1d4ed8 52%, #4f46e5 78%, #be185d 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .dot-sky { width: 9px; height: 9px; border-radius: 999px; background: #60a5fa; box-shadow: 0 0 10px rgba(96, 165, 250, 0.9); }
    .dot-lav { width: 9px; height: 9px; border-radius: 999px; background: #a78bfa; box-shadow: 0 0 10px rgba(167, 139, 250, 0.9); }
    .dot-rose { width: 9px; height: 9px; border-radius: 999px; background: #f472b6; box-shadow: 0 0 10px rgba(244, 114, 182, 0.9); }
  `;
}

function wrapDocument(bodyHtml, extraStyles = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
${baseStyles()}
${extraStyles}
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function renderAvatar1080() {
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;">
      ${darkBackdropHtml(0.78)}
      <div class="grid-dots"></div>
      <div style="position:absolute;width:960px;height:960px;border-radius:999px;border:2px solid rgba(147,197,253,0.18);box-shadow:0 0 120px rgba(59,109,246,0.28);"></div>
      <div style="position:absolute;width:820px;height:820px;border-radius:999px;border:2px dashed rgba(196,181,253,0.24);"></div>
      <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;">
        <div style="padding:24px;border-radius:168px;background:linear-gradient(145deg,rgba(255,255,255,0.14),rgba(255,255,255,0.04));border:2px solid rgba(255,255,255,0.26);box-shadow:0 36px 90px rgba(2,6,23,0.72),0 0 100px rgba(79,70,229,0.38);">
          ${nbLogoTile(520, 'dark', 124)}
        </div>
        <div style="font-size:66px;font-weight:800;letter-spacing:-0.03em;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
      </div>
    </div>
    `
  );
}

function renderAvatarLight1080() {
  return wrapDocument(
    `
    <div class="canvas-light" style="display:flex;align-items:center;justify-content:center;">
      ${lightBackdropHtml(0.92)}
      <div class="grid-dots-light"></div>
      <div style="position:absolute;width:960px;height:960px;border-radius:999px;border:2px solid rgba(59,109,246,0.16);box-shadow:0 0 120px rgba(99,102,241,0.14);"></div>
      <div style="position:absolute;width:820px;height:820px;border-radius:999px;border:2px dashed rgba(99,102,241,0.20);"></div>
      <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;">
        <div style="padding:24px;border-radius:168px;background:linear-gradient(145deg,rgba(255,255,255,0.88),rgba(246,248,253,0.68));border:2px solid rgba(255,255,255,0.96);box-shadow:0 32px 84px rgba(15,23,42,0.12),0 0 80px rgba(99,102,241,0.16);">
          ${nbLogoTile(520, 'light', 124)}
        </div>
        <div style="font-size:66px;font-weight:800;letter-spacing:-0.03em;" class="gradient-wordmark-light">${escapeHtml(BRAND.name)}</div>
      </div>
    </div>
    `
  );
}

function renderYoutubeBanner2560() {
  // YouTube all-device safe zone: centered 1546 x 423 px inside 2560 x 1440 px
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;">
      ${darkBackdropHtml(0.76)}
      <div class="grid-dots"></div>
      <div style="position:absolute;width:1900px;height:1900px;border-radius:999px;border:2px solid rgba(59,109,246,0.14);"></div>
      <div style="position:absolute;width:1480px;height:1480px;border-radius:999px;border:2px solid rgba(139,92,246,0.16);"></div>

      <!-- Strict 1546 x 423 safe zone -->
      <div style="width:1546px;height:423px;padding:24px 36px;display:flex;align-items:center;justify-content:space-between;gap:42px;position:relative;z-index:2;">
        <div class="glass-card" style="width:100%;height:100%;border-radius:38px;padding:34px 48px;display:flex;align-items:center;justify-content:space-between;gap:42px;">
          <div style="display:flex;align-items:center;gap:34px;min-width:0;">
            ${nbLogoTile(210, 'dark', 48)}
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;gap:16px;">
                <span style="font-size:74px;font-weight:800;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
                <span class="pill pill-accent" style="padding:10px 22px;font-size:22px;">${escapeHtml(BRAND.handle)}</span>
              </div>
              <div style="font-size:32px;font-weight:600;color:#e2e8f0;letter-spacing:-0.01em;">
                ${escapeHtml(BRAND.tagline)}
              </div>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                <span class="pill" style="padding:10px 20px;font-size:21px;"><span class="dot-sky"></span>Lossless FLAC</span>
                <span class="pill" style="padding:10px 20px;font-size:21px;"><span class="dot-lav"></span>0-MB Airplane Mode</span>
                <span class="pill" style="padding:10px 20px;font-size:21px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:14px;flex-shrink:0;">
            <div class="pill pill-accent" style="padding:14px 28px;font-size:26px;font-weight:700;">${escapeHtml(BRAND.domain)}</div>
            <div style="font-size:19px;color:#cbd5e1;font-weight:500;">10-Band EQ • Windows 11 &amp; Web</div>
          </div>
        </div>
      </div>
    </div>
    `
  );
}

function renderFacebookCover851() {
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:24px 36px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:26px;padding:24px 32px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
        <div style="display:flex;align-items:center;gap:22px;">
          ${nbLogoTile(128, 'dark', 30)}
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:42px;font-weight:800;letter-spacing:-0.03em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
              <span class="pill pill-accent" style="padding:5px 13px;font-size:13px;">${escapeHtml(BRAND.handle)}</span>
            </div>
            <div style="font-size:18px;font-weight:600;color:#e2e8f0;">${escapeHtml(BRAND.tagline)}</div>
            <div style="font-size:14px;font-weight:500;color:#cbd5e1;">${escapeHtml(BRAND.specs)}</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px;flex-shrink:0;">
          <span class="pill pill-accent" style="padding:9px 18px;font-size:15px;font-weight:700;">${escapeHtml(BRAND.domain)}</span>
          <span class="pill" style="padding:6px 14px;font-size:12px;"><span class="dot-sky"></span>World FLAC + Sleep</span>
        </div>
      </div>
    </div>
    `
  );
}

function renderLinkedinBanner1128() {
  // Keep bottom-left ~190px clear of LinkedIn's overlapping company logo
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:flex-end;padding:20px 32px 20px 210px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:22px;padding:16px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
        <div style="display:flex;align-items:center;gap:18px;">
          ${nbLogoTile(92, 'dark', 22)}
          <div style="display:flex;flex-direction:column;gap:5px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:36px;font-weight:800;letter-spacing:-0.03em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
              <span style="font-size:17px;font-weight:600;color:#e2e8f0;">${escapeHtml(BRAND.tagline)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="pill" style="padding:5px 12px;font-size:12px;"><span class="dot-sky"></span>Lossless FLAC</span>
              <span class="pill" style="padding:5px 12px;font-size:12px;"><span class="dot-lav"></span>0-MB Airplane Mode</span>
              <span class="pill" style="padding:5px 12px;font-size:12px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;">
          <span class="pill pill-accent" style="padding:7px 16px;font-size:14px;font-weight:700;">${escapeHtml(BRAND.domain)}</span>
          <span style="font-size:12px;color:#cbd5e1;font-weight:600;">${escapeHtml(BRAND.handle)}</span>
        </div>
      </div>
    </div>
    `
  );
}

function renderXHeader1500() {
  // Keep bottom-left padded for X profile avatar
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:44px 72px 58px 220px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:34px;padding:34px 44px;display:flex;align-items:center;justify-content:space-between;gap:32px;">
        <div style="display:flex;align-items:center;gap:28px;">
          ${nbLogoTile(186, 'dark', 44)}
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:center;gap:14px;">
              <span style="font-size:64px;font-weight:800;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
              <span class="pill pill-accent" style="padding:8px 18px;font-size:19px;">${escapeHtml(BRAND.handle)}</span>
            </div>
            <div style="font-size:27px;font-weight:600;color:#e2e8f0;">${escapeHtml(BRAND.tagline)}</div>
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="pill" style="padding:8px 16px;font-size:17px;"><span class="dot-sky"></span>Lossless FLAC</span>
              <span class="pill" style="padding:8px 16px;font-size:17px;"><span class="dot-lav"></span>0-MB Airplane Mode</span>
              <span class="pill" style="padding:8px 16px;font-size:17px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
            </div>
          </div>
        </div>
        <div class="pill pill-accent" style="padding:14px 24px;font-size:22px;font-weight:700;flex-shrink:0;">
          ${escapeHtml(BRAND.domain)}
        </div>
      </div>
    </div>
    `
  );
}

function renderGbpCover1200() {
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:64px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:42px;padding:64px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:28px;">
            ${nbLogoTile(144, 'dark', 34)}
            <div style="display:flex;flex-direction:column;gap:6px;">
              <span style="font-size:66px;font-weight:800;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
              <span style="font-size:24px;font-weight:600;color:#93c5fd;">${escapeHtml(BRAND.handle)} • ${escapeHtml(BRAND.domain)}</span>
            </div>
          </div>
          <span class="pill pill-accent" style="padding:12px 24px;font-size:20px;font-weight:700;">Apache-2.0 Open-Source</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:22px;">
          <div style="font-size:48px;font-weight:750;line-height:1.15;letter-spacing:-0.025em;color:#ffffff;max-width:920px;">
            ${escapeHtml(BRAND.tagline)}
          </div>
          <div style="font-size:26px;font-weight:500;color:#cbd5e1;">
            ${escapeHtml(BRAND.specs)}
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <span class="pill" style="padding:12px 22px;font-size:20px;"><span class="dot-sky"></span>Radio Paradise • FIP • KEXP • WQXR</span>
          <span class="pill" style="padding:12px 22px;font-size:20px;"><span class="dot-lav"></span>8 Procedural Offline Soundscapes</span>
          <span class="pill" style="padding:12px 22px;font-size:20px;"><span class="dot-rose"></span>10-Band EQ &amp; Sleep Timer</span>
        </div>
      </div>
    </div>
    `
  );
}

function renderGbpPost1200() {
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:56px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div style="width:100%;height:100%;display:grid;grid-template-columns:1.08fr 0.92fr;gap:36px;align-items:stretch;position:relative;z-index:2;">
        <div class="glass-card" style="border-radius:36px;padding:48px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:18px;">
            ${nbLogoTile(86, 'dark', 22)}
            <div>
              <div style="font-size:34px;font-weight:800;letter-spacing:-0.025em;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
              <div style="font-size:18px;color:#93c5fd;font-weight:600;">${escapeHtml(BRAND.domain)}</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:18px;">
            <span class="pill pill-accent" style="align-self:flex-start;padding:9px 18px;font-size:17px;">Zero Ads • Zero Tracking</span>
            <h1 style="font-size:48px;font-weight:800;line-height:1.12;letter-spacing:-0.03em;color:#ffffff;">
              ${escapeHtml(BRAND.tagline)}
            </h1>
            <p style="font-size:22px;line-height:1.45;color:#cbd5e1;font-weight:500;">
              Stream curated lossless FLAC stations worldwide or generate 8 procedural sleep soundscapes locally in 0-MB Airplane Mode.
            </p>
          </div>

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-sky"></span>Lossless FLAC</span>
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-lav"></span>0-MB Offline</span>
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
          </div>
        </div>

        <div class="glass-card" style="border-radius:36px;padding:38px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(155deg,rgba(15,23,42,0.72),rgba(30,27,75,0.62));">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span class="pill" style="padding:8px 16px;font-size:15px;"><span class="dot-sky"></span>0-MB AIRPLANE MODE</span>
            <span style="font-size:16px;color:#cbd5e1;font-weight:600;">Web Audio API</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            ${[
              ['Pink Noise', 'Velvet acoustic sleep blanket', '#60a5fa'],
              ['Midnight Rain', 'Procedural storm droplets', '#818cf8'],
              ['Deep Space', 'Sub-harmonic nocturnal drift', '#a78bfa'],
              ['Ocean Waves', 'Slow coastal swell cycle', '#f472b6'],
            ]
              .map(
                ([title, sub, color]) => `
              <div style="border-radius:20px;padding:18px 20px;background:rgba(11,16,32,0.66);border:1px solid rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:space-between;gap:14px;">
                <div style="display:flex;align-items:center;gap:14px;">
                  <div style="width:14px;height:14px;border-radius:999px;background:${color};box-shadow:0 0 14px ${color};"></div>
                  <div>
                    <div style="font-size:21px;font-weight:700;color:#f8fafc;">${title}</div>
                    <div style="font-size:15px;color:#cbd5e1;">${sub}</div>
                  </div>
                </div>
                <span style="font-size:14px;font-weight:700;color:#93c5fd;">0 MB</span>
              </div>`
              )
              .join('')}
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid rgba(255,255,255,0.14);">
            <span style="font-size:17px;color:#e2e8f0;font-weight:600;">10-Band EQ • Sleep Timer</span>
            <span style="font-size:18px;color:#f9a8d4;font-weight:700;">${escapeHtml(BRAND.handle)}</span>
          </div>
        </div>
      </div>
    </div>
    `
  );
}

function renderOgDefault1200() {
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:48px 56px;">
      ${darkBackdropHtml(0.76)}
      <div class="grid-dots"></div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:38px;padding:46px 54px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:24px;">
            ${nbLogoTile(116, 'dark', 28)}
            <div>
              <div style="font-size:56px;font-weight:800;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
              <div style="font-size:22px;font-weight:600;color:#93c5fd;margin-top:6px;">${escapeHtml(BRAND.domain)} • ${escapeHtml(BRAND.handle)}</div>
            </div>
          </div>
          <span class="pill pill-accent" style="padding:11px 22px;font-size:18px;font-weight:700;">Free &amp; Open-Source</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div style="font-size:44px;font-weight:750;line-height:1.14;letter-spacing:-0.025em;color:#ffffff;max-width:980px;">
            ${escapeHtml(BRAND.tagline)}
          </div>
          <div style="font-size:23px;color:#cbd5e1;font-weight:500;">
            ${escapeHtml(BRAND.specs)}
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-sky"></span>Lossless FLAC Radio</span>
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-lav"></span>8 Offline Sleep Soundscapes</span>
            <span class="pill" style="padding:10px 18px;font-size:17px;"><span class="dot-rose"></span>10-Band EQ</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#f9a8d4;">Web • Desktop • PWA</span>
        </div>
      </div>
    </div>
    `
  );
}

function renderOgLight1200() {
  return wrapDocument(
    `
    <div class="canvas-light" style="display:flex;align-items:center;justify-content:center;padding:48px 56px;">
      ${lightBackdropHtml(0.9)}
      <div class="grid-dots-light"></div>
      <div style="position:absolute;left:0;right:0;bottom:14px;opacity:0.4;">${decorativeWaveSvg(1200, 165, 'ogl', 'light')}</div>
      <div class="glass-card-light" style="position:relative;z-index:2;width:100%;height:100%;border-radius:38px;padding:46px 54px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:24px;">
            ${nbLogoTile(116, 'light', 28)}
            <div>
              <div style="font-size:56px;font-weight:800;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark-light">${escapeHtml(BRAND.name)}</div>
              <div style="font-size:22px;font-weight:650;color:#3b6df6;margin-top:6px;">${escapeHtml(BRAND.domain)} • ${escapeHtml(BRAND.handle)}</div>
            </div>
          </div>
          <span class="pill-light pill-light-accent" style="padding:11px 22px;font-size:18px;font-weight:700;">Free &amp; Open-Source</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div style="font-size:44px;font-weight:800;line-height:1.14;letter-spacing:-0.025em;color:#0f172a;max-width:980px;">
            ${escapeHtml(BRAND.tagline)}
          </div>
          <div style="font-size:23px;color:#334155;font-weight:600;">
            ${escapeHtml(BRAND.specs)}
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="pill-light" style="padding:10px 18px;font-size:17px;"><span class="dot-sky"></span>Lossless FLAC Radio</span>
            <span class="pill-light" style="padding:10px 18px;font-size:17px;"><span class="dot-lav"></span>8 Offline Sleep Soundscapes</span>
            <span class="pill-light" style="padding:10px 18px;font-size:17px;"><span class="dot-rose"></span>10-Band EQ</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#4f46e5;">Web • Desktop • PWA</span>
        </div>
      </div>
    </div>
    `
  );
}

function renderTiktokReelsCover1080() {
  // Safe margins: top >= 250px, bottom >= 390px, right >= 150px, left >= 72px
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;flex-direction:column;justify-content:center;padding:250px 150px 390px 72px;">
      ${darkBackdropHtml(0.75)}
      <div class="grid-dots"></div>
      <div style="position:absolute;left:-80px;right:-80px;top:170px;opacity:0.35;">${decorativeWaveSvg(1240, 220, 'tttop')}</div>
      <div style="position:absolute;left:-80px;right:-80px;bottom:230px;opacity:0.35;">${decorativeWaveSvg(1240, 220, 'ttbot')}</div>

      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:48px;padding:54px 48px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          ${nbLogoTile(144, 'dark', 34)}
          <span class="pill pill-accent" style="padding:12px 24px;font-size:24px;font-weight:700;">${escapeHtml(BRAND.handle)}</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:26px;">
          <div style="font-size:76px;font-weight:850;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
          <div style="font-size:48px;font-weight:750;line-height:1.16;letter-spacing:-0.025em;color:#ffffff;">
            ${escapeHtml(BRAND.tagline)}
          </div>
          <div style="font-size:28px;line-height:1.4;color:#cbd5e1;font-weight:500;">
            ${escapeHtml(BRAND.specs)}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div style="display:flex;flex-wrap:wrap;gap:14px;">
            <span class="pill" style="padding:14px 22px;font-size:23px;"><span class="dot-sky"></span>Lossless FLAC</span>
            <span class="pill" style="padding:14px 22px;font-size:23px;"><span class="dot-lav"></span>0-MB Airplane Mode</span>
            <span class="pill" style="padding:14px 22px;font-size:23px;"><span class="dot-rose"></span>10-Band EQ</span>
          </div>
          <div style="margin-top:8px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:28px;font-weight:750;color:#93c5fd;">${escapeHtml(BRAND.domain)}</span>
            <span style="font-size:22px;font-weight:600;color:#f9a8d4;">Free &amp; Open-Source</span>
          </div>
        </div>
      </div>
    </div>
    `
  );
}

function renderYtThumbnail1280() {
  // Keep bottom-right corner clear for YouTube duration badge
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:44px 52px;">
      ${darkBackdropHtml(0.76)}
      <div class="grid-dots"></div>
      <div style="position:relative;z-index:2;width:100%;height:100%;display:grid;grid-template-columns:1.25fr 0.75fr;gap:32px;align-items:stretch;">
        <div class="glass-card" style="border-radius:36px;padding:44px 48px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:18px;">
            ${nbLogoTile(94, 'dark', 24)}
            <div>
              <div style="font-size:42px;font-weight:850;letter-spacing:-0.03em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
              <div style="font-size:20px;color:#93c5fd;font-weight:700;margin-top:4px;">${escapeHtml(BRAND.domain)} • ${escapeHtml(BRAND.handle)}</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:16px;">
            <span class="pill pill-accent" style="align-self:flex-start;padding:9px 20px;font-size:20px;font-weight:700;">OFFICIAL TRAILER</span>
            <div style="font-size:60px;font-weight:850;line-height:1.06;letter-spacing:-0.03em;color:#ffffff;">
              ZERO-AD<br />WORLD RADIO
            </div>
            <div style="font-size:28px;font-weight:650;color:#ddd6fe;">
              &amp; Offline Sleep Soundscapes
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span class="pill" style="padding:10px 18px;font-size:19px;"><span class="dot-sky"></span>Lossless FLAC</span>
            <span class="pill" style="padding:10px 18px;font-size:19px;"><span class="dot-lav"></span>0-MB Airplane Mode</span>
            <span class="pill" style="padding:10px 18px;font-size:19px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;padding-bottom:44px;">
          <div class="glass-card" style="width:100%;border-radius:36px;padding:34px 30px;display:flex;flex-direction:column;align-items:center;gap:24px;background:linear-gradient(155deg,rgba(15,23,42,0.74),rgba(49,46,129,0.58));">
            ${nbLogoTile(210, 'dark', 48)}
            <div style="width:100%;display:flex;flex-direction:column;gap:12px;">
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.68);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;">FLAC Stations</span>
                <span style="font-size:18px;font-weight:700;color:#93c5fd;">1411 kbps</span>
              </div>
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.68);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;">Offline Sleep</span>
                <span style="font-size:18px;font-weight:700;color:#c4b5fd;">0 MB</span>
              </div>
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.68);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;">Ad Trackers</span>
                <span style="font-size:18px;font-weight:700;color:#f9a8d4;">Zero</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    `
  );
}

function renderBrandSheetDarkLight1920() {
  const lightSwatches = [
    { name: 'Pearl', hex: '#F6F8FD', color: '#f6f8fd', border: 'rgba(148,163,184,0.45)' },
    { name: 'Opal', hex: '#EEF2FF', color: '#eef2ff', border: 'rgba(99,102,241,0.35)' },
    { name: 'Cobalt', hex: '#3B6DF6', color: '#3b6df6', border: 'rgba(59,109,246,0.5)' },
    { name: 'Iris', hex: '#6366F1', color: '#6366f1', border: 'rgba(99,102,241,0.5)' },
    { name: 'Slate', hex: '#0F172A', color: '#0f172a', border: 'rgba(15,23,42,0.5)' },
  ];

  const darkSwatches = [
    { name: 'Midnight', hex: '#0B1020', color: '#0b1020', border: 'rgba(147,197,253,0.35)' },
    { name: 'Indigo', hex: '#172554', color: '#172554', border: 'rgba(129,140,248,0.45)' },
    { name: 'Sky', hex: '#3B6DF6', color: '#3b6df6', border: 'rgba(96,165,250,0.55)' },
    { name: 'Aurora', hex: '#8B5CF6', color: '#8b5cf6', border: 'rgba(196,181,253,0.55)' },
    { name: 'Rose', hex: '#EC4899', color: '#ec4899', border: 'rgba(249,168,212,0.55)' },
  ];

  const renderSwatchCluster = (swatches, isLight) => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      ${swatches
        .map(
          (s, idx) => `
        <div style="flex:1;min-width:0;margin-left:${idx === 0 ? '0' : '-10px'};z-index:${5 - idx};border-radius:20px;padding:14px 12px;background:${isLight ? 'rgba(255,255,255,0.86)' : 'rgba(11,16,32,0.72)'};border:1px solid ${isLight ? 'rgba(148,163,184,0.28)' : 'rgba(255,255,255,0.18)'};box-shadow:${isLight ? '0 10px 24px rgba(15,23,42,0.08)' : '0 12px 28px rgba(2,6,23,0.48)'};display:flex;flex-direction:column;align-items:center;gap:10px;">
          <div style="width:52px;height:52px;border-radius:999px;background:${s.color};border:2px solid ${s.border};box-shadow:0 6px 16px ${isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.38)'};"></div>
          <div style="text-align:center;">
            <div style="font-size:15px;font-weight:750;color:${isLight ? '#0f172a' : '#f8fafc'};">${s.name}</div>
            <div style="font-size:12px;font-weight:600;color:${isLight ? '#475569' : '#cbd5e1'};font-family:ui-monospace,monospace;">${s.hex}</div>
          </div>
        </div>`
        )
        .join('')}
    </div>
  `;

  const eqHeights = [22, 34, 48, 60, 42, 28, 52, 66, 46, 32, 56, 68, 50, 36, 58, 44, 26, 48, 62, 40, 28, 50, 36, 22];

  return wrapDocument(
    `
    <div style="position:relative;width:100%;height:100%;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;">
      <!-- LEFT HALF: DAWN OPAL LIGHT -->
      <div class="canvas-light" style="padding:46px 48px;display:flex;flex-direction:column;justify-content:space-between;gap:26px;">
        ${lightBackdropHtml(0.92)}
        <div class="grid-dots-light"></div>

        <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;">
          <span class="pill-light pill-light-accent" style="padding:9px 18px;font-size:15px;font-weight:750;letter-spacing:0.06em;">DAWN OPAL • LIGHT SYSTEM</span>
          <span style="font-size:16px;font-weight:700;color:#4f46e5;">${escapeHtml(BRAND.domain)}</span>
        </div>

        <!-- Light Identity Bento Card -->
        <div class="glass-card-light" style="position:relative;z-index:2;border-radius:34px;padding:34px 36px;display:flex;align-items:center;gap:28px;">
          ${nbLogoTile(142, 'light', 34)}
          <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:52px;font-weight:850;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark-light">${escapeHtml(BRAND.name)}</span>
              <span class="pill-light" style="padding:6px 14px;font-size:14px;">v2.4</span>
            </div>
            <div style="font-size:21px;font-weight:650;color:#1e293b;line-height:1.3;">
              ${escapeHtml(BRAND.tagline)}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <span class="pill-light" style="padding:6px 14px;font-size:14px;"><span class="dot-sky"></span>Lossless FLAC</span>
              <span class="pill-light" style="padding:6px 14px;font-size:14px;"><span class="dot-lav"></span>0-MB Offline</span>
            </div>
          </div>
        </div>

        <!-- Light Intertwined Palette Bento Card -->
        <div class="glass-card-light" style="position:relative;z-index:2;border-radius:30px;padding:26px 28px;display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:15px;font-weight:800;letter-spacing:0.08em;color:#334155;">INTERTWINED LIGHT PALETTE</span>
            <span style="font-size:14px;font-weight:650;color:#4f46e5;">Translucent Frosted Glass</span>
          </div>
          ${renderSwatchCluster(lightSwatches, true)}
        </div>

        <!-- Light Glass Player Bento Card -->
        <div class="glass-card-light" style="position:relative;z-index:2;border-radius:32px;padding:28px 32px;display:flex;flex-direction:column;gap:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span class="pill-light pill-light-accent" style="padding:7px 15px;font-size:13px;"><span class="dot-sky"></span>LIVE • LOSSLESS FLAC</span>
            <span class="pill-light" style="padding:7px 15px;font-size:13px;">10-Band EQ • 1411 kbps</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;">
            <div>
              <div style="font-size:28px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Radio Paradise — Main Mix</div>
              <div style="font-size:16px;font-weight:600;color:#475569;margin-top:4px;">Zero-Ad Curated World Stream • California</div>
            </div>
            <div style="width:62px;height:62px;border-radius:999px;background:linear-gradient(135deg,#3b6df6,#6366f1);box-shadow:0 12px 28px rgba(59,109,246,0.34);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <div style="width:0;height:0;margin-left:5px;border-top:11px solid transparent;border-bottom:11px solid transparent;border-left:18px solid #ffffff;"></div>
            </div>
          </div>
          <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;height:68px;padding:12px 16px;border-radius:18px;background:rgba(238,242,255,0.72);border:1px solid rgba(148,163,184,0.22);">
            ${eqHeights
              .map(
                (h, i) =>
                  `<div style="flex:1;height:${Math.round(h * 0.65)}px;border-radius:999px;background:linear-gradient(to top, #3b6df6, ${i % 2 === 0 ? '#6366f1' : '#ec4899'});"></div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- RIGHT HALF: NOCTURNAL AURORA DARK -->
      <div class="canvas" style="padding:46px 48px;display:flex;flex-direction:column;justify-content:space-between;gap:26px;">
        ${darkBackdropHtml(0.84)}
        <div class="grid-dots"></div>

        <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;">
          <span class="pill pill-accent" style="padding:9px 18px;font-size:15px;font-weight:750;letter-spacing:0.06em;">NOCTURNAL AURORA • DARK SYSTEM</span>
          <span style="font-size:16px;font-weight:700;color:#93c5fd;">${escapeHtml(BRAND.handle)}</span>
        </div>

        <!-- Dark Identity Bento Card -->
        <div class="glass-card" style="position:relative;z-index:2;border-radius:34px;padding:34px 36px;display:flex;align-items:center;gap:28px;">
          ${nbLogoTile(142, 'dark', 34)}
          <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:52px;font-weight:850;letter-spacing:-0.035em;line-height:1;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</span>
              <span class="pill" style="padding:6px 14px;font-size:14px;">Desktop + PWA</span>
            </div>
            <div style="font-size:21px;font-weight:600;color:#e2e8f0;line-height:1.3;">
              ${escapeHtml(BRAND.specs)}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <span class="pill" style="padding:6px 14px;font-size:14px;"><span class="dot-lav"></span>8 Sleep Engines</span>
              <span class="pill" style="padding:6px 14px;font-size:14px;"><span class="dot-rose"></span>Free &amp; Open-Source</span>
            </div>
          </div>
        </div>

        <!-- Dark Intertwined Palette Bento Card -->
        <div class="glass-card" style="position:relative;z-index:2;border-radius:30px;padding:26px 28px;display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:15px;font-weight:800;letter-spacing:0.08em;color:#e2e8f0;">INTERTWINED DARK PALETTE</span>
            <span style="font-size:14px;font-weight:650;color:#c4b5fd;">Smoked Aurora Glass</span>
          </div>
          ${renderSwatchCluster(darkSwatches, false)}
        </div>

        <!-- Dark Glass Player Bento Card -->
        <div class="glass-card" style="position:relative;z-index:2;border-radius:32px;padding:28px 32px;display:flex;flex-direction:column;gap:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span class="pill pill-accent" style="padding:7px 15px;font-size:13px;"><span class="dot-lav"></span>0-MB AIRPLANE MODE</span>
            <span class="pill" style="padding:7px 15px;font-size:13px;">Sleep Timer • 30:00</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;">
            <div>
              <div style="font-size:28px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">Midnight Rain &amp; Deep Space</div>
              <div style="font-size:16px;font-weight:600;color:#cbd5e1;margin-top:4px;">Procedural Web Audio Synthesizer • Zero Network</div>
            </div>
            <div style="width:62px;height:62px;border-radius:999px;background:linear-gradient(135deg,#6366f1,#ec4899);box-shadow:0 12px 28px rgba(139,92,246,0.42);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <div style="display:flex;gap:6px;">
                <div style="width:6px;height:20px;border-radius:3px;background:#ffffff;"></div>
                <div style="width:6px;height:20px;border-radius:3px;background:#ffffff;"></div>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;height:68px;padding:12px 16px;border-radius:18px;background:rgba(11,16,32,0.68);border:1px solid rgba(255,255,255,0.14);">
            ${eqHeights
              .map(
                (h, i) =>
                  `<div style="flex:1;height:${Math.round(h * 0.65)}px;border-radius:999px;background:linear-gradient(to top, #3b6df6, ${i % 2 === 0 ? '#a78bfa' : '#f472b6'});box-shadow:0 0 12px rgba(139,92,246,0.45);"></div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Crisp center theme seam -->
      <div style="position:absolute;top:0;bottom:0;left:50%;width:2px;transform:translateX(-50%);background:linear-gradient(to bottom, rgba(99,102,241,0.12), rgba(99,102,241,0.55), rgba(236,72,153,0.45), rgba(99,102,241,0.12));z-index:10;pointer-events:none;"></div>
    </div>
    `
  );
}

function renderPwaFullBleedTile(size) {
  return wrapDocument(
    `
    <div style="position:relative;width:${size}px;height:${size}px;background:${PALETTE.midnight};overflow:hidden;display:flex;align-items:center;justify-content:center;">
      <img src="${NB.logoDark}" alt="EZ2Listen" style="width:100%;height:100%;object-fit:cover;transform:scale(1.48);transform-origin:center;display:block;" />
    </div>
    `
  );
}

function renderAppleTouchIcon180() {
  return wrapDocument(
    `
    <div style="position:relative;width:180px;height:180px;background:${PALETTE.midnight};overflow:hidden;display:flex;align-items:center;justify-content:center;">
      <img src="${NB.logoDark}" alt="EZ2Listen" style="width:100%;height:100%;object-fit:cover;transform:scale(1.42);transform-origin:center;display:block;" />
    </div>
    `
  );
}

function renderDesktopSquircle256() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 256px;
    height: 256px;
    overflow: hidden;
    background: transparent !important;
  }
  .win11-squircle {
    position: relative;
    width: 256px;
    height: 256px;
    border-radius: 56px;
    overflow: hidden;
    background: transparent;
  }
  .win11-squircle img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.63);
    transform-origin: center;
    display: block;
  }
</style>
</head>
<body>
  <div class="win11-squircle">
    <img src="${NB.logoDark}" alt="EZ2Listen" />
  </div>
</body>
</html>`;
}

const MARKETING_ASSETS = [
  { outDir: assetsDir, filename: 'avatar-1080x1080.png', width: 1080, height: 1080, render: renderAvatar1080 },
  { outDir: assetsDir, filename: 'avatar-light-1080x1080.png', width: 1080, height: 1080, render: renderAvatarLight1080 },
  { outDir: assetsDir, filename: 'youtube-banner-2560x1440.png', width: 2560, height: 1440, render: renderYoutubeBanner2560 },
  { outDir: assetsDir, filename: 'facebook-cover-851x315.png', width: 851, height: 315, render: renderFacebookCover851 },
  { outDir: assetsDir, filename: 'linkedin-banner-1128x191.png', width: 1128, height: 191, render: renderLinkedinBanner1128 },
  { outDir: assetsDir, filename: 'x-header-1500x500.png', width: 1500, height: 500, render: renderXHeader1500 },
  { outDir: assetsDir, filename: 'gbp-cover-1200x900.png', width: 1200, height: 900, render: renderGbpCover1200 },
  { outDir: assetsDir, filename: 'gbp-post-1200x900.png', width: 1200, height: 900, render: renderGbpPost1200 },
  { outDir: assetsDir, filename: 'og-default-1200x630.png', width: 1200, height: 630, render: renderOgDefault1200 },
  { outDir: assetsDir, filename: 'og-light-1200x630.png', width: 1200, height: 630, render: renderOgLight1200 },
  { outDir: assetsDir, filename: 'tiktok-reels-cover-1080x1920.png', width: 1080, height: 1920, render: renderTiktokReelsCover1080 },
  { outDir: assetsDir, filename: 'yt-thumbnail-trailer-1280x720.png', width: 1280, height: 720, render: renderYtThumbnail1280 },
  { outDir: assetsDir, filename: 'brand-sheet-dark-light-1920x1080.png', width: 1920, height: 1080, render: renderBrandSheetDarkLight1920 },
];

const APP_ICON_ASSETS = [
  { outDir: webIconsDir, filename: 'icon-512.png', width: 512, height: 512, omitBackground: false, render: () => renderPwaFullBleedTile(512) },
  { outDir: webIconsDir, filename: 'icon-192.png', width: 192, height: 192, omitBackground: false, render: () => renderPwaFullBleedTile(192) },
  { outDir: webIconsDir, filename: 'apple-touch-icon.png', width: 180, height: 180, omitBackground: false, render: renderAppleTouchIcon180 },
  { outDir: desktopBuildDir, filename: 'icon.png', width: 256, height: 256, omitBackground: true, render: renderDesktopSquircle256 },
];

function verifyPngIhdr(filePath, expectedWidth, expectedHeight) {
  const stats = statSync(filePath);
  if (stats.size <= 0) {
    throw new Error(`Empty PNG generated: ${filePath}`);
  }
  const buf = readFileSync(filePath);
  if (buf.length < 24) {
    throw new Error(`Corrupt PNG (too small): ${filePath}`);
  }
  if (!buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`Invalid PNG signature: ${filePath}`);
  }
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    throw new Error(`Missing IHDR chunk at byte 12 in ${filePath} (found ${chunkType})`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== expectedWidth || height !== expectedHeight) {
    throw new Error(
      `Dimension mismatch for ${filePath}: expected ${expectedWidth}x${expectedHeight}, got ${width}x${height}`
    );
  }
  const colorType = buf[25];
  return { width, height, colorType, bytes: stats.size };
}

function verifyIcoHeader(filePath) {
  const buf = readFileSync(filePath);
  if (buf.length < 22) {
    throw new Error(`Corrupt ICO (too small): ${filePath}`);
  }
  if (!buf.subarray(0, 6).equals(ICO_PREFIX)) {
    throw new Error(
      `Invalid ICO header in ${filePath}: expected 00 00 01 00 01 00, got ${buf.subarray(0, 6).toString('hex')}`
    );
  }
  return { bytes: buf.length, headerHex: buf.subarray(0, 6).toString('hex') };
}

async function main() {
  mkdirSync(assetsDir, { recursive: true });
  mkdirSync(webIconsDir, { recursive: true });
  mkdirSync(desktopBuildDir, { recursive: true });

  const browser = await launchBrowser();
  const pngResults = [];

  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    for (const asset of [...MARKETING_ASSETS, ...APP_ICON_ASSETS]) {
      const page = await context.newPage();
      await page.setViewportSize({ width: asset.width, height: asset.height });
      await page.setContent(asset.render(), { waitUntil: 'load' });
      const outPath = resolve(asset.outDir, asset.filename);
      await page.screenshot({
        path: outPath,
        type: 'png',
        fullPage: false,
        omitBackground: Boolean(asset.omitBackground),
      });
      await page.close();

      const info = verifyPngIhdr(outPath, asset.width, asset.height);
      pngResults.push({ outPath, filename: asset.filename, ...info });
      console.log(
        `OK ${asset.filename} -> ${info.width}x${info.height} (colorType=${info.colorType}, ${info.bytes} bytes)`
      );
    }
    await context.close();
  } finally {
    await browser.close();
  }

  const desktopPngPath = resolve(desktopBuildDir, 'icon.png');
  const desktopIcoPath = resolve(desktopBuildDir, 'icon.ico');
  const icoBuffer = wrapPngAsIco(readFileSync(desktopPngPath));
  writeFileSync(desktopIcoPath, icoBuffer);
  const icoInfo = verifyIcoHeader(desktopIcoPath);
  console.log(`OK icon.ico -> header=${icoInfo.headerHex} (${icoInfo.bytes} bytes)`);

  console.log(
    `\nVerified ${pngResults.length} PNG assets + 1 ICO asset (${MARKETING_ASSETS.length} marketing, ${APP_ICON_ASSETS.length} app PNGs, 1 desktop ICO)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
