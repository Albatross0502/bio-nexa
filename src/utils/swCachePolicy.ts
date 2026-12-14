/**
 * Pure, deterministic Service Worker caching & security classification rules for BIO-INEXA.
 *
 * Security invariants (non-negotiable):
 * - NEVER cache authentication requests, HttpOnly cookie API routes, or Authorization headers.
 * - NEVER cache /api/*, /.netlify/functions/*, or Supabase dynamic endpoints (*.supabase.co).
 * - NEVER cache /admin/*, /student/*, /company/*, or /dashboard/* personal/management views.
 * - NEVER cache non-GET methods (POST, PUT, PATCH, DELETE, etc.).
 * - NEVER cache large research PDFs, CSVs, or user uploads into the SW cache.
 */

export type SwCacheStrategy =
  | 'network-only'
  | 'network-first-navigation'
  | 'sensitive-navigation'
  | 'cache-first-static'
  | 'stale-while-revalidate-media';

export interface SwRequestDescriptor {
  url: string;
  origin: string;
  method: string;
  mode?: string;
  destination?: string;
  hasAuthHeader?: boolean;
}

export const SW_CACHE_VERSION = 'v1';
export const SW_CACHE_PREFIX = 'bio-inexa-';
export const SW_PRECACHE_NAME = `${SW_CACHE_PREFIX}precache-${SW_CACHE_VERSION}`;
export const SW_STATIC_CACHE_NAME = `${SW_CACHE_PREFIX}static-${SW_CACHE_VERSION}`;
export const SW_MEDIA_CACHE_NAME = `${SW_CACHE_PREFIX}media-${SW_CACHE_VERSION}`;
export const SW_OFFLINE_URL = '/offline.html';
export const SW_MAX_MEDIA_ENTRIES = 60;

const SENSITIVE_API_PREFIXES = [
  '/api/',
  '/.netlify/',
];

const SENSITIVE_ROUTE_PREFIXES = [
  '/admin',
  '/student',
  '/company',
  '/dashboard',
];

const EXCLUDED_LARGE_PATH_PREFIXES = [
  '/research/',
  '/uploads/',
  '/assets/aistudio/',
];

const NEVER_CACHE_HOST_PATTERNS = [
  /(^|\.)supabase\.co$/i,
  /(^|\.)supabase\.in$/i,
  /^script\.google\.com$/i,
  /^script\.googleusercontent\.com$/i,
];

const HASHED_STATIC_EXTENSIONS = /\.(?:js|mjs|css|woff2?|ttf|eot)$/i;
const MEDIA_EXTENSIONS = /\.(?:png|jpe?g|webp|svg|ico|gif|avif)$/i;
const LARGE_DOCUMENT_EXTENSIONS = /\.(?:pdf|csv|zip|docx?|xlsx?)$/i;

export function isSensitiveRoutePath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return SENSITIVE_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function isSensitiveApiPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return SENSITIVE_API_PREFIXES.some(
    (prefix) => normalized === prefix.slice(0, -1) || normalized.startsWith(prefix)
  );
}

export function isExcludedLargeAsset(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (LARGE_DOCUMENT_EXTENSIONS.test(normalized)) {
    return true;
  }
  return EXCLUDED_LARGE_PATH_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function isNeverCacheHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return NEVER_CACHE_HOST_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function classifySwRequest(req: SwRequestDescriptor): SwCacheStrategy {
  // 1. Only GET requests may ever be considered for caching
  if (req.method.toUpperCase() !== 'GET') {
    return 'network-only';
  }

  // 2. Never cache requests carrying explicit Authorization credentials
  if (req.hasAuthHeader) {
    return 'network-only';
  }

  let parsedUrl: URL;
  let parsedOrigin: URL;
  try {
    parsedUrl = new URL(req.url);
    parsedOrigin = new URL(req.origin);
  } catch {
    return 'network-only';
  }

  // 3. Only handle http/https schemes (ignore chrome-extension://, data:, blob:, etc.)
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return 'network-only';
  }

  // 4. Never cache Supabase or live external Apps Script / API hosts
  if (isNeverCacheHost(parsedUrl.hostname)) {
    return 'network-only';
  }

  const isSameOrigin = parsedUrl.origin === parsedOrigin.origin;
  const pathname = parsedUrl.pathname;

  // 5. Never cache cross-origin dynamic requests (third-party APIs, analytics, etc.)
  if (!isSameOrigin) {
    return 'network-only';
  }

  // 6. Never cache backend APIs, Netlify functions, or Service Worker scripts themselves
  if (
    isSensitiveApiPath(pathname) ||
    pathname === '/sw.js' ||
    pathname === '/dev-sw.js' ||
    pathname === '/registerSW.js'
  ) {
    return 'network-only';
  }

  // 7. Navigation requests (HTML documents)
  const isNavigation = req.mode === 'navigate' || req.destination === 'document';
  if (isNavigation) {
    // Authenticated / admin routes must NEVER be written to cache; only fall back to offline.html if offline
    if (isSensitiveRoutePath(pathname)) {
      return 'sensitive-navigation';
    }
    // Public routes revalidate with network first so users never get stuck on stale HTML
    return 'network-first-navigation';
  }

  // 8. Do not cache large research PDFs, CSVs, uploads, or source document bundles
  if (isExcludedLargeAsset(pathname)) {
    return 'network-only';
  }

  // 9. Content-hashed build assets (/assets/*.js, *.css, fonts) -> Cache-First
  if (
    pathname.startsWith('/assets/') &&
    (HASHED_STATIC_EXTENSIONS.test(pathname) ||
      req.destination === 'script' ||
      req.destination === 'style' ||
      req.destination === 'font')
  ) {
    return 'cache-first-static';
  }

  // 10. PWA icons, favicon, manifest, and brand media -> Stale-While-Revalidate
  if (
    pathname === '/manifest.webmanifest' ||
    pathname === '/offline.html' ||
    MEDIA_EXTENSIONS.test(pathname) ||
    req.destination === 'image'
  ) {
    return 'stale-while-revalidate-media';
  }

  // 11. Default safe posture: never cache unknown endpoints
  return 'network-only';
}

export function getManagedCacheNames(): string[] {
  return [SW_PRECACHE_NAME, SW_STATIC_CACHE_NAME, SW_MEDIA_CACHE_NAME];
}

export function shouldDeleteCacheOnActivate(cacheName: string): boolean {
  const activeCaches = new Set(getManagedCacheNames());
  if (activeCaches.has(cacheName)) {
    return false;
  }
  return (
    cacheName.startsWith(SW_CACHE_PREFIX) ||
    cacheName.startsWith('workbox-precache-') ||
    cacheName.startsWith('workbox-runtime-')
  );
}
