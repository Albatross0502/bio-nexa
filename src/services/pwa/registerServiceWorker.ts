/**
 * BIO-INEXA Service Worker Registration & Automatic Update Manager
 *
 * - Registers the Service Worker via vite-plugin-pwa (`registerType: 'prompt'`).
 * - Checks for newly deployed Netlify versions on app return (visibilitychange/online)
 *   and on a safe 60-minute interval, throttled to prevent redundant network calls.
 * - Never force-refreshes mid-form: waits for explicit user confirmation (`Update Now`).
 * - Guards controllerchange to guarantee at most one clean reload when updating.
 */

import { registerSW } from 'virtual:pwa-register';
import {
  PWA_UPDATE_PERIODIC_INTERVAL_MS,
  shouldRegisterServiceWorker,
  shouldTriggerUpdateCheck,
} from '../../utils/pwaUpdateHelpers';

export interface PwaUpdateState {
  needRefresh: boolean;
  offlineReady: boolean;
  isUpdating: boolean;
  registration: ServiceWorkerRegistration | null;
}

type PwaUpdateListener = (state: PwaUpdateState) => void;

const listeners = new Set<PwaUpdateListener>();

let currentState: PwaUpdateState = {
  needRefresh: false,
  offlineReady: false,
  isUpdating: false,
  registration: null,
};

let updateSwFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let initialized = false;
let lastUpdateCheckAtMs = 0;
let reloadTriggered = false;

function notifyListeners(): void {
  const snapshot: PwaUpdateState = { ...currentState };
  for (const listener of listeners) {
    listener(snapshot);
  }
}

async function runThrottledUpdateCheck(force: boolean = false): Promise<void> {
  const reg = currentState.registration;
  if (!reg || typeof window === 'undefined') return;

  const nowMs = Date.now();
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  const isVisible =
    typeof document === 'undefined' ? true : document.visibilityState === 'visible';

  if (
    !force &&
    !shouldTriggerUpdateCheck({
      lastCheckAtMs: lastUpdateCheckAtMs,
      nowMs,
      isOnline,
      isVisible,
    })
  ) {
    return;
  }

  lastUpdateCheckAtMs = nowMs;
  try {
    await reg.update();
    if (reg.waiting && !currentState.needRefresh) {
      currentState = { ...currentState, needRefresh: true };
      notifyListeners();
    }
  } catch {
    // Ignore transient network errors when checking for updates
  }
}

function isEmbeddedInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function initBioInexaServiceWorker(): void {
  if (initialized || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  if (
    !shouldRegisterServiceWorker({
      isDev: Boolean(import.meta.env.DEV),
      hostname: window.location.hostname,
      protocol: window.location.protocol,
      isEmbeddedIframe: isEmbeddedInIframe(),
    })
  ) {
    initialized = true;
    return;
  }

  initialized = true;

  // Listen once for SW controller handoff triggered by user clicking "Update Now"
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (currentState.isUpdating && !reloadTriggered) {
      reloadTriggered = true;
      window.location.reload();
    }
  });

  // Listen for custom test/diagnostic event only if dispatched internally? No — keep clean standard SW lifecycle
  updateSwFn = registerSW({
    immediate: true,
    onNeedRefresh() {
      currentState = { ...currentState, needRefresh: true, isUpdating: false };
      notifyListeners();
    },
    onOfflineReady() {
      currentState = { ...currentState, offlineReady: true };
      notifyListeners();
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      currentState = {
        ...currentState,
        registration,
        needRefresh: currentState.needRefresh || Boolean(registration.waiting),
      };
      notifyListeners();

      // Attach non-intrusive update checks when user returns to app or regains connectivity
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void runThrottledUpdateCheck(false);
        }
      });

      window.addEventListener('online', () => {
        void runThrottledUpdateCheck(false);
      });

      window.setInterval(() => {
        void runThrottledUpdateCheck(false);
      }, PWA_UPDATE_PERIODIC_INTERVAL_MS);
    },
    onRegisterError(error) {
      const message = error instanceof Error ? error.message : String(error ?? '');
      // Redirected or sandboxed preview proxies disallow SW registration by browser spec
      if (/redirect|security/i.test(message)) {
        return;
      }
      console.warn('[BIO-INEXA PWA] Service worker registration skipped:', error);
    },
  });
}

export function subscribePwaUpdateState(listener: PwaUpdateListener): () => void {
  listeners.add(listener);
  listener({ ...currentState });
  return () => {
    listeners.delete(listener);
  };
}

export async function applyPendingPwaUpdate(): Promise<void> {
  if (currentState.isUpdating) return;
  currentState = { ...currentState, isUpdating: true };
  notifyListeners();

  try {
    if (updateSwFn) {
      await updateSwFn(true);
      return;
    }
    if (currentState.registration?.waiting) {
      currentState.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  } catch {
    currentState = { ...currentState, isUpdating: false };
    notifyListeners();
  }
}

export async function checkForPwaUpdate(): Promise<void> {
  await runThrottledUpdateCheck(true);
}

export function dismissPwaUpdatePrompt(): void {
  currentState = { ...currentState, needRefresh: false, isUpdating: false };
  notifyListeners();
}
