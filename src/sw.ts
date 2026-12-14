/**
 * BIO-INEXA Progressive Web App Service Worker
 *
 * Built via vite-plugin-pwa (injectManifest) with zero extra runtime dependencies.
 * Responsibilities:
 * 1. Precache core app shell & offline fallback (/offline.html) with content-hash revisions.
 * 2. Cache-first for immutable hashed static bundles & fonts; SWR for brand icons/media.
 * 3. Network-first for public HTML navigations with clean /offline.html fallback.
 * 4. Strict NetworkOnly bypass for /api/*, /.netlify/functions/*, Supabase, auth, & /admin*.
 * 5. Safe cache version cleanup on activation & controlled update via SKIP_WAITING message.
 */

import {
  classifySwRequest,
  shouldDeleteCacheOnActivate,
  SW_MAX_MEDIA_ENTRIES,
  SW_MEDIA_CACHE_NAME,
  SW_OFFLINE_URL,
  SW_PRECACHE_NAME,
  SW_STATIC_CACHE_NAME,
} from './utils/swCachePolicy';

interface PrecacheEntry {
  url: string;
  revision?: string | null;
}

interface SwExtendableEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}

interface SwFetchEvent extends SwExtendableEvent {
  readonly request: Request;
  respondWith(response: Response | Promise<Response>): void;
}

interface SwMessageEvent extends SwExtendableEvent {
  readonly data: unknown;
}

interface SwClients {
  claim(): Promise<void>;
}

interface SwGlobalScope {
  readonly location: Location;
  readonly caches: CacheStorage;
  readonly clients: SwClients;
  __WB_MANIFEST?: Array<PrecacheEntry | string>;
  skipWaiting(): Promise<void>;
  addEventListener(type: 'install' | 'activate', listener: (event: SwExtendableEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: SwFetchEvent) => void): void;
  addEventListener(type: 'message', listener: (event: SwMessageEvent) => void): void;
}

declare global {
  interface Window {
    __WB_MANIFEST?: Array<PrecacheEntry | string>;
  }
}

const sw = self as unknown as SwGlobalScope;

// Literal self.__WB_MANIFEST token is replaced at build time by vite-plugin-pwa injectManifest
const INJECTED_MANIFEST: Array<PrecacheEntry | string> = self.__WB_MANIFEST ?? [];

const ESSENTIAL_SHELL_URLS = [
  SW_OFFLINE_URL,
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

function collectPrecacheUrls(): string[] {
  const urls = new Set<string>(ESSENTIAL_SHELL_URLS);
  for (const entry of INJECTED_MANIFEST) {
    const rawUrl = typeof entry === 'string' ? entry : entry.url;
    if (!rawUrl) continue;
    const normalized = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    // Never precache HTML entry directly as a stale navigation trap; static assets & offline.html only
    if (normalized === '/index.html' || normalized === '/') {
      continue;
    }
    urls.add(normalized);
  }
  return Array.from(urls);
}

async function trimCache(cacheName: string, maxEntries: number): Promise<void> {
  const cache = await sw.caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((req) => cache.delete(req)));
}

function isCacheableOkResponse(response: Response): boolean {
  return response.ok && response.status === 200 && (response.type === 'basic' || response.type === 'default');
}

async function getOfflineFallbackResponse(): Promise<Response> {
  const precache = await sw.caches.open(SW_PRECACHE_NAME);
  const cachedOffline = await precache.match(SW_OFFLINE_URL);
  if (cachedOffline) {
    return cachedOffline;
  }
  const anyOffline = await sw.caches.match(SW_OFFLINE_URL);
  if (anyOffline) {
    return anyOffline;
  }
  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — BIO-INEXA</title></head><body style="font-family:system-ui,sans-serif;padding:2rem;text-align:center;color:#071D38"><h1>BIO-INEXA is offline</h1><p>An internet connection is required for live opportunities, account access, and updated information.</p></body></html>',
    {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    }
  );
}

sw.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await sw.caches.open(SW_PRECACHE_NAME);
      const urls = collectPrecacheUrls();
      await Promise.allSettled(
        urls.map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: 'reload' }));
            if (isCacheableOkResponse(response)) {
              await cache.put(url, response);
            }
          } catch {
            // Skip individual optional precache asset failures during dev or offline install
          }
        })
      );
    })()
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const existingNames = await sw.caches.keys();
      await Promise.all(
        existingNames
          .filter((name) => shouldDeleteCacheOnActivate(name))
          .map((name) => sw.caches.delete(name))
      );
      await sw.clients.claim();
    })()
  );
});

sw.addEventListener('message', (event) => {
  const payload = event.data as { type?: string } | null | undefined;
  if (payload && payload.type === 'SKIP_WAITING') {
    event.waitUntil(sw.skipWaiting());
  }
});

sw.addEventListener('fetch', (event) => {
  const { request } = event;
  const strategy = classifySwRequest({
    url: request.url,
    origin: sw.location.origin,
    method: request.method,
    mode: request.mode,
    destination: request.destination,
    hasAuthHeader: request.headers.has('authorization'),
  });

  // Strict NetworkOnly bypass (APIs, Supabase, Netlify Functions, non-GET, PDFs, auth)
  if (strategy === 'network-only') {
    return;
  }

  // Sensitive HTML navigations (/admin, /student, /company, /dashboard):
  // Never store in cache; if offline, present the branded offline.html page.
  if (strategy === 'sensitive-navigation') {
    event.respondWith(
      fetch(request).catch(() => getOfflineFallbackResponse())
    );
    return;
  }

  // Public HTML navigations:
  // Always revalidate with the network first so users never get stuck on stale HTML.
  // Never serve stale opportunity pages when offline; display branded offline.html instead.
  if (strategy === 'network-first-navigation') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' }).catch(() => getOfflineFallbackResponse())
    );
    return;
  }

  // Content-hashed JS/CSS/font assets -> Cache-First
  if (strategy === 'cache-first-static') {
    event.respondWith(
      (async () => {
        const cached = await sw.caches.match(request);
        if (cached) {
          return cached;
        }
        const networkResponse = await fetch(request);
        if (isCacheableOkResponse(networkResponse)) {
          const cache = await sw.caches.open(SW_STATIC_CACHE_NAME);
          await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      })()
    );
    return;
  }

  // Brand icons & lightweight UI media -> Stale-While-Revalidate (bounded)
  if (strategy === 'stale-while-revalidate-media') {
    event.respondWith(
      (async () => {
        const cache = await sw.caches.open(SW_MEDIA_CACHE_NAME);
        const cached = await cache.match(request) || (await sw.caches.match(request));

        const networkFetch = fetch(request)
          .then(async (networkResponse) => {
            if (isCacheableOkResponse(networkResponse)) {
              await cache.put(request, networkResponse.clone());
              await trimCache(SW_MEDIA_CACHE_NAME, SW_MAX_MEDIA_ENTRIES);
            }
            return networkResponse;
          })
          .catch(() => undefined);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }

        const fresh = await networkFetch;
        if (fresh) {
          return fresh;
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      })()
    );
  }
});
