/**
 * Pure, unit-testable scheduling & throttling rules for BIO-INEXA PWA Service Worker update checks.
 */

export const PWA_UPDATE_CHECK_MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes throttle on focus/visibility
export const PWA_UPDATE_PERIODIC_INTERVAL_MS = 60 * 60 * 1000; // 60 minutes background poll

export interface UpdateCheckContext {
  lastCheckAtMs: number;
  nowMs: number;
  isOnline: boolean;
  isVisible: boolean;
  minIntervalMs?: number;
}

export function shouldTriggerUpdateCheck(ctx: UpdateCheckContext): boolean {
  if (!ctx.isOnline || !ctx.isVisible) {
    return false;
  }
  const minInterval = ctx.minIntervalMs ?? PWA_UPDATE_CHECK_MIN_INTERVAL_MS;
  if (ctx.lastCheckAtMs <= 0) {
    return true;
  }
  return ctx.nowMs - ctx.lastCheckAtMs >= minInterval;
}

export interface ServiceWorkerRegistrationEnv {
  isDev: boolean;
  hostname: string;
  protocol: string;
  isEmbeddedIframe: boolean;
}

const PREVIEW_PROXY_HOST_RE = /^ais-(?:dev|pre)-.+\.run\.app$/i;

function isLoopbackHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
}

/**
 * Determines whether Service Worker registration should run in the current browser environment.
 * Skips embedded preview iframes and authenticated cloud preview proxies (e.g. ais-dev/ais-pre *.run.app)
 * where auth redirects cause browsers to reject Service Worker scripts per the SW specification.
 */
export function shouldRegisterServiceWorker(env: ServiceWorkerRegistrationEnv): boolean {
  const host = (env.hostname || '').trim().toLowerCase();
  const proto = (env.protocol || '').trim().toLowerCase();

  if (env.isEmbeddedIframe) {
    return false;
  }

  if (PREVIEW_PROXY_HOST_RE.test(host)) {
    return false;
  }

  const loopback = isLoopbackHostname(host);

  if (proto !== 'https:' && !loopback) {
    return false;
  }

  if (env.isDev && !loopback) {
    return false;
  }

  return true;
}

