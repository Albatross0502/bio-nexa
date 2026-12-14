/**
 * BIO-INEXA PWA Install Prompt Manager
 *
 * Captures Chromium's `beforeinstallprompt` and `appinstalled` lifecycle events
 * as early as app boot (in src/main.tsx) so install availability is never missed
 * on Android Chrome/Edge or Desktop Chrome/Edge, while tracking iOS Safari and
 * standalone mode accurately.
 */

import {
  detectInstallPlatform,
  isInstallPromptDismissed,
  isStandaloneDisplayMode,
  markPwaInstalled,
  type PwaInstallExperienceMode,
  type PwaInstallPlatform,
  recordInstallPromptDismissal,
  resolveInstallExperienceMode,
  wasPwaPreviouslyInstalled,
} from '../../utils/pwaInstallHelpers';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export interface PwaInstallSnapshot {
  platform: PwaInstallPlatform;
  isStandalone: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  isDismissed: boolean;
  experienceMode: PwaInstallExperienceMode;
}

type InstallListener = (snapshot: PwaInstallSnapshot) => void;

const listeners = new Set<InstallListener>();

let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isStandaloneState = false;
let isInstalledFlag = false;
let isDismissedState = false;
let detectedPlatform: PwaInstallPlatform = 'unknown';

function readSafeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function detectCurrentStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return isStandaloneDisplayMode({
    matchMediaStandalone: window.matchMedia?.('(display-mode: standalone)').matches,
    matchMediaMinimalUi: window.matchMedia?.('(display-mode: minimal-ui)').matches,
    matchMediaWindowControlsOverlay: window.matchMedia?.(
      '(display-mode: window-controls-overlay)'
    ).matches,
    navigatorStandalone: nav.standalone === true,
    referrer: typeof document !== 'undefined' ? document.referrer : '',
  });
}

function buildSnapshot(): PwaInstallSnapshot {
  const experienceMode = resolveInstallExperienceMode({
    isStandalone: isStandaloneState,
    isInstalledFlag,
    hasDeferredPrompt: deferredPrompt !== null,
    platform: detectedPlatform,
  });

  return {
    platform: detectedPlatform,
    isStandalone: isStandaloneState,
    isInstalled: experienceMode === 'installed',
    isInstallable: deferredPrompt !== null && experienceMode !== 'installed',
    isIOS: detectedPlatform === 'ios-safari' || detectedPlatform === 'ios-other',
    isDismissed: isDismissedState,
    experienceMode,
  };
}

function notify(): void {
  const snapshot = buildSnapshot();
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function initBioInexaInstallManager(): void {
  if (initialized || typeof window === 'undefined') {
    return;
  }
  initialized = true;

  const storage = readSafeStorage();
  detectedPlatform = detectInstallPlatform({
    userAgent: window.navigator.userAgent || '',
    maxTouchPoints: window.navigator.maxTouchPoints || 0,
    platform: window.navigator.platform || '',
  });

  isStandaloneState = detectCurrentStandaloneMode();
  isInstalledFlag = isStandaloneState || wasPwaPreviouslyInstalled(storage);
  isDismissedState = isInstallPromptDismissed(storage);

  if (isStandaloneState) {
    markPwaInstalled(storage);
  }

  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    // If browser offers installation again (e.g., user uninstalled previously), allow installing cleanly
    if (!isStandaloneState) {
      isInstalledFlag = false;
    }
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    isInstalledFlag = true;
    isDismissedState = false;
    markPwaInstalled(readSafeStorage());
    notify();
  });

  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)');
  if (standaloneMedia && typeof standaloneMedia.addEventListener === 'function') {
    standaloneMedia.addEventListener('change', (e) => {
      if (e.matches) {
        isStandaloneState = true;
        isInstalledFlag = true;
        deferredPrompt = null;
        markPwaInstalled(readSafeStorage());
        notify();
      }
    });
  }

  notify();
}

export function getPwaInstallSnapshot(): PwaInstallSnapshot {
  if (!initialized && typeof window !== 'undefined') {
    initBioInexaInstallManager();
  }
  return buildSnapshot();
}

export function subscribePwaInstall(listener: InstallListener): () => void {
  if (!initialized && typeof window !== 'undefined') {
    initBioInexaInstallManager();
  }
  listeners.add(listener);
  listener(buildSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

export async function triggerBioInexaInstallPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) {
    return 'unavailable';
  }
  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (outcome === 'accepted') {
      isInstalledFlag = true;
      isDismissedState = false;
      markPwaInstalled(readSafeStorage());
    } else {
      isDismissedState = true;
      recordInstallPromptDismissal(readSafeStorage());
    }
    notify();
    return outcome;
  } catch {
    deferredPrompt = null;
    notify();
    return 'unavailable';
  }
}

export function dismissBioInexaInstallPrompt(): void {
  isDismissedState = true;
  recordInstallPromptDismissal(readSafeStorage());
  notify();
}
