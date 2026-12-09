import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, '..');
const assetsDir = resolve(repoRoot, 'marketing/ez2listen-brand-kit/assets');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const PALETTE = {
  midnight: '#0b1020',
  midnightDeep: '#060914',
  skyBlue: '#3b6df6',
  skyLight: '#93c5fd',
  indigo: '#4f46e5',
  lavender: '#8b5cf6',
  lavenderSoft: '#c4b5fd',
  rose: '#ec4899',
  roseSoft: '#f9a8d4',
  ink: '#f8fafc',
  inkMuted: '#cbd5e1',
};

const BRAND = {
  name: 'EZ2Listen',
  domain: 'ez2listen.com',
  handle: '@ez2listen',
  tagline: 'Zero-Ad World Radio & Offline Sleep Soundscapes',
  specs: 'Lossless FLAC • 0-MB Airplane Mode • Free & Open-Source',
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

function brandMarkSvg(size, uid = 'mark') {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512" style="display:block;flex-shrink:0;">
      <defs>
        <linearGradient id="${uid}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1020" />
          <stop offset="52%" stop-color="#172554" />
          <stop offset="100%" stop-color="#312e81" />
        </linearGradient>
        <radialGradient id="${uid}-aura" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#3b6df6" stop-opacity="0.45" />
          <stop offset="55%" stop-color="#8b5cf6" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#ec4899" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${uid}-ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.7" />
          <stop offset="50%" stop-color="#8b5cf6" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#ec4899" stop-opacity="0.65" />
        </linearGradient>
        <linearGradient id="${uid}-wave" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e0e7ff" />
          <stop offset="45%" stop-color="#93c5fd" />
          <stop offset="100%" stop-color="#3b6df6" />
        </linearGradient>
        <linearGradient id="${uid}-wave-accent" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f9a8d4" />
          <stop offset="55%" stop-color="#c4b5fd" />
          <stop offset="100%" stop-color="#4f46e5" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#${uid}-bg)" />
      <rect width="512" height="512" rx="116" fill="url(#${uid}-aura)" />
      <rect x="20" y="20" width="472" height="472" rx="98" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4" />
      <circle cx="256" cy="256" r="172" fill="rgba(59,109,246,0.12)" stroke="url(#${uid}-ring)" stroke-width="3.5" />
      <circle cx="256" cy="256" r="134" fill="none" stroke="rgba(196,181,253,0.18)" stroke-width="2" stroke-dasharray="10 10" />
      <g>
        <rect x="134" y="214" width="26" height="84" rx="13" fill="url(#${uid}-wave)" />
        <rect x="182" y="162" width="26" height="188" rx="13" fill="url(#${uid}-wave)" />
        <rect x="230" y="122" width="26" height="268" rx="13" fill="url(#${uid}-wave)" />
        <rect x="278" y="170" width="26" height="172" rx="13" fill="url(#${uid}-wave-accent)" />
        <rect x="326" y="144" width="26" height="224" rx="13" fill="url(#${uid}-wave-accent)" />
        <rect x="374" y="210" width="26" height="92" rx="13" fill="url(#${uid}-wave-accent)" />
      </g>
    </svg>
  `;
}

function decorativeWaveSvg(width, height, uid = 'decowave') {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 800 220" preserveAspectRatio="none" style="display:block;">
      <defs>
        <linearGradient id="${uid}-g1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#3b6df6" stop-opacity="0" />
          <stop offset="28%" stop-color="#3b6df6" stop-opacity="0.7" />
          <stop offset="56%" stop-color="#8b5cf6" stop-opacity="0.85" />
          <stop offset="82%" stop-color="#ec4899" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#ec4899" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="${uid}-g2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#93c5fd" stop-opacity="0" />
          <stop offset="35%" stop-color="#93c5fd" stop-opacity="0.55" />
          <stop offset="70%" stop-color="#f9a8d4" stop-opacity="0.5" />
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
        radial-gradient(64% 58% at 12% 14%, rgba(59, 109, 246, 0.38), transparent 64%),
        radial-gradient(58% 52% at 86% 18%, rgba(139, 92, 246, 0.34), transparent 64%),
        radial-gradient(62% 54% at 68% 92%, rgba(236, 72, 153, 0.28), transparent 66%),
        radial-gradient(45% 42% at 24% 88%, rgba(79, 70, 229, 0.32), transparent 65%),
        linear-gradient(145deg, #070b17 0%, #0b1020 55%, #111633 100%);
    }
    .grid-dots {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(226, 232, 240, 0.08) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
    }
    .glass-card {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.2);
      box-shadow:
        0 28px 72px rgba(4, 7, 20, 0.62),
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        inset 0 -1px 0 rgba(139, 92, 246, 0.18);
      backdrop-filter: blur(22px);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.09);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
      color: #e2e8f0;
      font-weight: 600;
      letter-spacing: 0.01em;
      white-space: nowrap;
    }
    .pill-accent {
      background: linear-gradient(135deg, rgba(59, 109, 246, 0.34), rgba(139, 92, 246, 0.32), rgba(236, 72, 153, 0.24));
      border: 1px solid rgba(196, 181, 253, 0.42);
      color: #ffffff;
    }
    .gradient-wordmark {
      background: linear-gradient(110deg, #ffffff 10%, #bfdbfe 48%, #ddd6fe 78%, #fbcfe8 100%);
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
      <div class="grid-dots"></div>
      <div style="position:absolute;width:960px;height:960px;border-radius:999px;border:2px solid rgba(147,197,253,0.16);box-shadow:0 0 120px rgba(59,109,246,0.28);"></div>
      <div style="position:absolute;width:820px;height:820px;border-radius:999px;border:2px dashed rgba(196,181,253,0.22);"></div>
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;">
        <div style="padding:24px;border-radius:168px;background:linear-gradient(145deg,rgba(255,255,255,0.14),rgba(255,255,255,0.04));border:2px solid rgba(255,255,255,0.24);box-shadow:0 36px 90px rgba(2,6,23,0.7),0 0 100px rgba(79,70,229,0.35);">
          ${brandMarkSvg(520, 'av')}
        </div>
        <div style="font-size:66px;font-weight:800;letter-spacing:-0.03em;" class="gradient-wordmark">${escapeHtml(BRAND.name)}</div>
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
      <div class="grid-dots"></div>
      <!-- Ambient full-bleed rings for TV & desktop edges -->
      <div style="position:absolute;width:1900px;height:1900px;border-radius:999px;border:2px solid rgba(59,109,246,0.12);"></div>
      <div style="position:absolute;width:1480px;height:1480px;border-radius:999px;border:2px solid rgba(139,92,246,0.14);"></div>
      <div style="position:absolute;left:-120px;right:-120px;top:50%;transform:translateY(-50%);opacity:0.45;">
        ${decorativeWaveSvg(2800, 320, 'ytb')}
      </div>

      <!-- Strict 1546 x 423 safe zone -->
      <div style="width:1546px;height:423px;padding:24px 36px;display:flex;align-items:center;justify-content:space-between;gap:42px;position:relative;z-index:2;">
        <div class="glass-card" style="width:100%;height:100%;border-radius:38px;padding:34px 48px;display:flex;align-items:center;justify-content:space-between;gap:42px;">
          <div style="display:flex;align-items:center;gap:34px;min-width:0;">
            ${brandMarkSvg(210, 'ytbanner')}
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
      <div class="grid-dots"></div>
      <div style="position:absolute;inset:auto 0 0 0;opacity:0.42;">${decorativeWaveSvg(851, 130, 'fbc')}</div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:26px;padding:24px 32px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
        <div style="display:flex;align-items:center;gap:22px;">
          ${brandMarkSvg(128, 'fb')}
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
      <div class="grid-dots"></div>
      <div style="position:absolute;left:0;right:0;top:15px;opacity:0.35;">${decorativeWaveSvg(1128, 160, 'lib')}</div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:22px;padding:16px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
        <div style="display:flex;align-items:center;gap:18px;">
          ${brandMarkSvg(92, 'li')}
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
  // Keep bottom-left slightly padded for X profile avatar
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;align-items:center;justify-content:center;padding:44px 72px 58px 220px;">
      <div class="grid-dots"></div>
      <div style="position:absolute;inset:auto 0 20px 0;opacity:0.4;">${decorativeWaveSvg(1500, 190, 'xhdr')}</div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:34px;padding:34px 44px;display:flex;align-items:center;justify-content:space-between;gap:32px;">
        <div style="display:flex;align-items:center;gap:28px;">
          ${brandMarkSvg(186, 'xh')}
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
      <div class="grid-dots"></div>
      <div style="position:absolute;left:0;right:0;bottom:42px;opacity:0.45;">${decorativeWaveSvg(1200, 210, 'gbpc')}</div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:42px;padding:64px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:28px;">
            ${brandMarkSvg(144, 'gc')}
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
      <div class="grid-dots"></div>
      <div style="width:100%;height:100%;display:grid;grid-template-columns:1.08fr 0.92fr;gap:36px;align-items:stretch;position:relative;z-index:2;">
        <div class="glass-card" style="border-radius:36px;padding:48px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:18px;">
            ${brandMarkSvg(86, 'gp')}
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

        <div class="glass-card" style="border-radius:36px;padding:38px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(155deg,rgba(59,109,246,0.22),rgba(139,92,246,0.16),rgba(236,72,153,0.12));">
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
              <div style="border-radius:20px;padding:18px 20px;background:rgba(11,16,32,0.58);border:1px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:space-between;gap:14px;">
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
      <div class="grid-dots"></div>
      <div style="position:absolute;left:0;right:0;bottom:18px;opacity:0.42;">${decorativeWaveSvg(1200, 175, 'ogd')}</div>
      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:38px;padding:46px 54px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:24px;">
            ${brandMarkSvg(116, 'og')}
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

function renderTiktokReelsCover1080() {
  // Safe margins: top >= 250px, bottom >= 390px, right >= 150px, left >= 72px
  return wrapDocument(
    `
    <div class="canvas" style="display:flex;flex-direction:column;justify-content:center;padding:250px 150px 390px 72px;">
      <div class="grid-dots"></div>
      <div style="position:absolute;left:-80px;right:-80px;top:170px;opacity:0.42;">${decorativeWaveSvg(1240, 220, 'tttop')}</div>
      <div style="position:absolute;left:-80px;right:-80px;bottom:230px;opacity:0.42;">${decorativeWaveSvg(1240, 220, 'ttbot')}</div>

      <div class="glass-card" style="position:relative;z-index:2;width:100%;height:100%;border-radius:48px;padding:54px 48px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          ${brandMarkSvg(144, 'tt')}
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
      <div class="grid-dots"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;opacity:0.45;">${decorativeWaveSvg(1280, 180, 'ytth')}</div>
      <div style="position:relative;z-index:2;width:100%;height:100%;display:grid;grid-template-columns:1.25fr 0.75fr;gap:32px;align-items:stretch;">
        <div class="glass-card" style="border-radius:36px;padding:44px 48px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:18px;">
            ${brandMarkSvg(94, 'yt')}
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
          <div class="glass-card" style="width:100%;border-radius:36px;padding:34px 30px;display:flex;flex-direction:column;align-items:center;gap:24px;background:linear-gradient(155deg,rgba(59,109,246,0.28),rgba(139,92,246,0.22),rgba(236,72,153,0.16));">
            ${brandMarkSvg(210, 'ytcard')}
            <div style="width:100%;display:flex;flex-direction:column;gap:12px;">
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.62);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;">FLAC Stations</span>
                <span style="font-size:18px;font-weight:700;color:#93c5fd;">1411 kbps</span>
              </div>
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.62);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:20px;font-weight:700;color:#ffffff;">Offline Sleep</span>
                <span style="font-size:18px;font-weight:700;color:#c4b5fd;">0 MB</span>
              </div>
              <div style="border-radius:16px;padding:14px 18px;background:rgba(11,16,32,0.62);border:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;">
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

const ASSETS = [
  { filename: 'avatar-1080x1080.png', width: 1080, height: 1080, render: renderAvatar1080 },
  { filename: 'youtube-banner-2560x1440.png', width: 2560, height: 1440, render: renderYoutubeBanner2560 },
  { filename: 'facebook-cover-851x315.png', width: 851, height: 315, render: renderFacebookCover851 },
  { filename: 'linkedin-banner-1128x191.png', width: 1128, height: 191, render: renderLinkedinBanner1128 },
  { filename: 'x-header-1500x500.png', width: 1500, height: 500, render: renderXHeader1500 },
  { filename: 'gbp-cover-1200x900.png', width: 1200, height: 900, render: renderGbpCover1200 },
  { filename: 'gbp-post-1200x900.png', width: 1200, height: 900, render: renderGbpPost1200 },
  { filename: 'og-default-1200x630.png', width: 1200, height: 630, render: renderOgDefault1200 },
  { filename: 'tiktok-reels-cover-1080x1920.png', width: 1080, height: 1920, render: renderTiktokReelsCover1080 },
  { filename: 'yt-thumbnail-trailer-1280x720.png', width: 1280, height: 720, render: renderYtThumbnail1280 },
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
  return { width, height, bytes: stats.size };
}

async function main() {
  mkdirSync(assetsDir, { recursive: true });
  const browser = await launchBrowser();
  const results = [];

  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    for (const asset of ASSETS) {
      const page = await context.newPage();
      await page.setViewportSize({ width: asset.width, height: asset.height });
      await page.setContent(asset.render(), { waitUntil: 'load' });
      const outPath = resolve(assetsDir, asset.filename);
      await page.screenshot({ path: outPath, type: 'png', fullPage: false });
      await page.close();

      const info = verifyPngIhdr(outPath, asset.width, asset.height);
      results.push({ filename: asset.filename, ...info });
      console.log(`OK ${asset.filename} -> ${info.width}x${info.height} (${info.bytes} bytes)`);
    }
    await context.close();
  } finally {
    await browser.close();
  }

  console.log(`\nVerified ${results.length} brand kit PNG assets in ${assetsDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
