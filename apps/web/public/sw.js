/* EZ2Listen Service Worker — App Shell, Offline Soundscapes & Station Directory Cache
 * NEVER caches live audio streams or /api/now-playing metadata.
 */

const SHELL_CACHE = 'ez2listen-shell-v4';
const API_CACHE = 'ez2listen-api-v4';

const APP_SHELL_ASSETS = [
  '/',
  '/embed',
  '/download',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

const AUDIO_EXTENSIONS = ['.mp3', '.aac', '.flac', '.ogg', '.opus', '.m3u8', '.ts', '.pls', '.wav'];

function isAudioStreamRequest(request, url) {
  if (request.destination === 'audio' || request.destination === 'media') {
    return true;
  }
  const accept = request.headers.get('accept') || '';
  if (accept.includes('audio/') || accept.includes('application/vnd.apple.mpegurl')) {
    return true;
  }
  const pathnameLower = url.pathname.toLowerCase();
  if (AUDIO_EXTENSIONS.some((ext) => pathnameLower.endsWith(ext))) {
    return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, API_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function staleWhileRevalidate(request, cacheName, fallbackPath) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok && response.status === 200) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(async () => {
      if (cached) return cached;
      if (fallbackPath) {
        const fallback = await cache.match(fallbackPath);
        if (fallback) return fallback;
      }
      return undefined;
    });

  return cached || networkPromise;
}

async function networkFirst(request, cacheName, fallbackPath) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.status === 200) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackPath) {
      const fallback = await cache.match(fallbackPath);
      if (fallback) return fallback;
    }
    const rootFallback = await cache.match('/');
    if (rootFallback) return rootFallback;
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // NEVER cache cross-origin audio streams or any external media
  if (url.origin !== self.location.origin || isAudioStreamRequest(request, url)) {
    return;
  }

  // NEVER cache live metadata or health endpoints
  if (url.pathname.startsWith('/api/now-playing') || url.pathname.startsWith('/api/health')) {
    return;
  }

  // Dynamic search/discovery queries must always hit network directly (never serve stale/empty SW cache)
  if (url.pathname.startsWith('/api/stations')) {
    if (url.searchParams.has('q') || url.searchParams.has('discover')) {
      return;
    }
    event.respondWith(staleWhileRevalidate(request, API_CACHE));
    return;
  }

  // Skip other dynamic API routes
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // App shell navigations: network-first so deployments take effect immediately, offline fallback to shell routes
  if (request.mode === 'navigate') {
    const fallbackPath =
      url.pathname === '/embed'
        ? '/embed'
        : url.pathname === '/download'
          ? '/download'
          : '/';
    event.respondWith(networkFirst(request, SHELL_CACHE, fallbackPath));
    return;
  }

  // Static bundles, icons, and manifest
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
  }
});
