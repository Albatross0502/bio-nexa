/**
 * Pure, deterministic cross-platform PWA installation & display-mode helpers for BIO-INEXA.
 *
 * Covers:
 * - Android (Chrome, Edge, Samsung Internet, Brave) via beforeinstallprompt
 * - iPhone & iPad (including iPadOS 13+ desktop-class user agents) via Safari Add to Home Screen
 * - Desktop Chromium browsers (Chrome, Edge, Brave, Opera)
 * - Standalone / installed app detection & non-intrusive dismissal cooldown
 */

export type PwaInstallPlatform =
  | 'ios-safari'
  | 'ios-other'
  | 'android'
  | 'desktop'
  | 'unknown';

export type PwaInstallExperienceMode =
  | 'installed'
  | 'native-prompt'
  | 'ios-safari-guide'
  | 'ios-open-in-safari'
  | 'unsupported';

export interface PlatformProbe {
  userAgent: string;
  maxTouchPoints?: number;
  platform?: string;
}

export interface StandaloneProbe {
  matchMediaStandalone?: boolean;
  matchMediaMinimalUi?: boolean;
  matchMediaWindowControlsOverlay?: boolean;
  navigatorStandalone?: boolean;
  referrer?: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const PWA_INSTALLED_STORAGE_KEY = 'bionexa_pwa_installed';
export const PWA_DISMISSED_AT_STORAGE_KEY = 'bionexa_pwa_install_dismissed_at';
export const PWA_DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

export function isIOSDevice(probe: PlatformProbe): boolean {
  const ua = (probe.userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return true;
  }
  // iPadOS 13+ reports Macintosh UA with multi-touch support
  const isMacPlatform =
    /macintosh|mac os x/.test(ua) ||
    (probe.platform || '').toLowerCase().includes('mac');
  return isMacPlatform && (probe.maxTouchPoints ?? 0) > 1;
}

export function isIOSSafariBrowser(probe: PlatformProbe): boolean {
  if (!isIOSDevice(probe)) {
    return false;
  }
  const ua = (probe.userAgent || '').toLowerCase();
  const hasSafari = ua.includes('safari');
  const isAlternativeIOSBrowser = /crios|fxios|edgios|opios|duckduckgo|gsa|fbav|fban|instagram|line\//.test(ua);
  return hasSafari && !isAlternativeIOSBrowser;
}

export function detectInstallPlatform(probe: PlatformProbe): PwaInstallPlatform {
  const ua = (probe.userAgent || '').toLowerCase();
  if (!ua) {
    return 'unknown';
  }
  if (isIOSDevice(probe)) {
    return isIOSSafariBrowser(probe) ? 'ios-safari' : 'ios-other';
  }
  if (ua.includes('android')) {
    return 'android';
  }
  if (/windows|macintosh|mac os x|linux|cros/.test(ua)) {
    return 'desktop';
  }
  return 'unknown';
}

export function isStandaloneDisplayMode(probe: StandaloneProbe): boolean {
  if (probe.matchMediaStandalone) return true;
  if (probe.matchMediaMinimalUi) return true;
  if (probe.matchMediaWindowControlsOverlay) return true;
  if (probe.navigatorStandalone === true) return true;
  if ((probe.referrer || '').startsWith('android-app://')) return true;
  return false;
}

export function wasPwaPreviouslyInstalled(storage: StorageLike | null): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(PWA_INSTALLED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markPwaInstalled(storage: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.setItem(PWA_INSTALLED_STORAGE_KEY, 'true');
    storage.removeItem(PWA_DISMISSED_AT_STORAGE_KEY);
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function recordInstallPromptDismissal(
  storage: StorageLike | null,
  nowMs: number = Date.now()
): void {
  if (!storage) return;
  try {
    storage.setItem(PWA_DISMISSED_AT_STORAGE_KEY, String(nowMs));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function isInstallPromptDismissed(
  storage: StorageLike | null,
  nowMs: number = Date.now()
): boolean {
  if (!storage) return false;
  try {
    const raw = storage.getItem(PWA_DISMISSED_AT_STORAGE_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp) || timestamp <= 0) return false;
    return nowMs - timestamp < PWA_DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function resolveInstallExperienceMode(input: {
  isStandalone: boolean;
  isInstalledFlag: boolean;
  hasDeferredPrompt: boolean;
  platform: PwaInstallPlatform;
}): PwaInstallExperienceMode {
  if (input.isStandalone || input.isInstalledFlag) {
    return 'installed';
  }
  if (input.hasDeferredPrompt) {
    return 'native-prompt';
  }
  if (input.platform === 'ios-safari') {
    return 'ios-safari-guide';
  }
  if (input.platform === 'ios-other') {
    return 'ios-open-in-safari';
  }
  return 'unsupported';
}
