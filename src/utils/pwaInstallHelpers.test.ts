import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectInstallPlatform,
  isInstallPromptDismissed,
  isIOSDevice,
  isIOSSafariBrowser,
  isStandaloneDisplayMode,
  markPwaInstalled,
  PWA_DISMISS_COOLDOWN_MS,
  recordInstallPromptDismissal,
  resolveInstallExperienceMode,
  type StorageLike,
  wasPwaPreviouslyInstalled,
} from './pwaInstallHelpers';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('detects iPhone Safari, iPadOS 13+ Safari, iOS Chrome, Android Chrome, and Desktop browsers accurately', () => {
  const iphoneSafari = {
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    maxTouchPoints: 5,
    platform: 'iPhone',
  };
  assert.equal(isIOSDevice(iphoneSafari), true);
  assert.equal(isIOSSafariBrowser(iphoneSafari), true);
  assert.equal(detectInstallPlatform(iphoneSafari), 'ios-safari');

  const ipadDesktopUA = {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    maxTouchPoints: 5,
    platform: 'MacIntel',
  };
  assert.equal(isIOSDevice(ipadDesktopUA), true);
  assert.equal(detectInstallPlatform(ipadDesktopUA), 'ios-safari');

  const iphoneChrome = {
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0.6312.52 Mobile/15E148 Safari/604.1',
    maxTouchPoints: 5,
    platform: 'iPhone',
  };
  assert.equal(isIOSDevice(iphoneChrome), true);
  assert.equal(isIOSSafariBrowser(iphoneChrome), false);
  assert.equal(detectInstallPlatform(iphoneChrome), 'ios-other');

  const androidChrome = {
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Mobile Safari/537.36',
    maxTouchPoints: 5,
    platform: 'Linux armv8l',
  };
  assert.equal(isIOSDevice(androidChrome), false);
  assert.equal(detectInstallPlatform(androidChrome), 'android');

  const desktopMacChrome = {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    maxTouchPoints: 0,
    platform: 'MacIntel',
  };
  assert.equal(isIOSDevice(desktopMacChrome), false);
  assert.equal(detectInstallPlatform(desktopMacChrome), 'desktop');
});

test('detects standalone display modes across Chromium, iOS WebKit, and Android TWA', () => {
  assert.equal(isStandaloneDisplayMode({}), false);
  assert.equal(isStandaloneDisplayMode({ matchMediaStandalone: true }), true);
  assert.equal(isStandaloneDisplayMode({ matchMediaMinimalUi: true }), true);
  assert.equal(isStandaloneDisplayMode({ matchMediaWindowControlsOverlay: true }), true);
  assert.equal(isStandaloneDisplayMode({ navigatorStandalone: true }), true);
  assert.equal(
    isStandaloneDisplayMode({ referrer: 'android-app://com.android.chrome' }),
    true
  );
});

test('resolves install experience mode cleanly for Android, iOS, Desktop, and already-installed states', () => {
  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: true,
      isInstalledFlag: false,
      hasDeferredPrompt: true,
      platform: 'android',
    }),
    'installed'
  );

  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: false,
      isInstalledFlag: true,
      hasDeferredPrompt: false,
      platform: 'desktop',
    }),
    'installed'
  );

  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: false,
      isInstalledFlag: false,
      hasDeferredPrompt: true,
      platform: 'android',
    }),
    'native-prompt'
  );

  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: false,
      isInstalledFlag: false,
      hasDeferredPrompt: false,
      platform: 'ios-safari',
    }),
    'ios-safari-guide'
  );

  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: false,
      isInstalledFlag: false,
      hasDeferredPrompt: false,
      platform: 'ios-other',
    }),
    'ios-open-in-safari'
  );

  assert.equal(
    resolveInstallExperienceMode({
      isStandalone: false,
      isInstalledFlag: false,
      hasDeferredPrompt: false,
      platform: 'desktop',
    }),
    'unsupported'
  );
});

test('tracks installation persistence and 14-day dismissal cooldown without nagging', () => {
  const storage = createMemoryStorage();
  const t0 = 1_700_000_000_000;

  assert.equal(wasPwaPreviouslyInstalled(storage), false);
  assert.equal(isInstallPromptDismissed(storage, t0), false);

  recordInstallPromptDismissal(storage, t0);
  assert.equal(isInstallPromptDismissed(storage, t0 + 1000), true);
  assert.equal(isInstallPromptDismissed(storage, t0 + PWA_DISMISS_COOLDOWN_MS + 1), false);

  markPwaInstalled(storage);
  assert.equal(wasPwaPreviouslyInstalled(storage), true);
  assert.equal(isInstallPromptDismissed(storage, t0 + 1000), false);
});
