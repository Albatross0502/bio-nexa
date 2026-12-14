import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PWA_UPDATE_CHECK_MIN_INTERVAL_MS,
  shouldRegisterServiceWorker,
  shouldTriggerUpdateCheck,
} from './pwaUpdateHelpers';

test('skips update checks while offline or when tab is hidden', () => {
  const now = 1_700_000_000_000;
  assert.equal(
    shouldTriggerUpdateCheck({
      lastCheckAtMs: 0,
      nowMs: now,
      isOnline: false,
      isVisible: true,
    }),
    false
  );
  assert.equal(
    shouldTriggerUpdateCheck({
      lastCheckAtMs: 0,
      nowMs: now,
      isOnline: true,
      isVisible: false,
    }),
    false
  );
});

test('allows initial check and throttles rapid visibility/focus checks until interval elapses', () => {
  const t0 = 1_700_000_000_000;
  assert.equal(
    shouldTriggerUpdateCheck({
      lastCheckAtMs: 0,
      nowMs: t0,
      isOnline: true,
      isVisible: true,
    }),
    true
  );
  assert.equal(
    shouldTriggerUpdateCheck({
      lastCheckAtMs: t0,
      nowMs: t0 + 60_000,
      isOnline: true,
      isVisible: true,
    }),
    false
  );
  assert.equal(
    shouldTriggerUpdateCheck({
      lastCheckAtMs: t0,
      nowMs: t0 + PWA_UPDATE_CHECK_MIN_INTERVAL_MS,
      isOnline: true,
      isVisible: true,
    }),
    true
  );
});

test('allows SW registration on production HTTPS domains and local loopback hosts', () => {
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: false,
      hostname: 'bio-inexa-0.netlify.app',
      protocol: 'https:',
      isEmbeddedIframe: false,
    }),
    true
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: true,
      hostname: 'localhost',
      protocol: 'http:',
      isEmbeddedIframe: false,
    }),
    true
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: false,
      hostname: '127.0.0.1',
      protocol: 'http:',
      isEmbeddedIframe: false,
    }),
    true
  );
});

test('skips SW registration inside embedded iframes, cloud preview proxies, and insecure remote hosts', () => {
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: true,
      hostname: 'ais-dev-vlam5rjti5vfqq3shj77nn-857372949333.asia-southeast1.run.app',
      protocol: 'https:',
      isEmbeddedIframe: true,
    }),
    false
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: false,
      hostname: 'ais-pre-vlam5rjti5vfqq3shj77nn-857372949333.asia-southeast1.run.app',
      protocol: 'https:',
      isEmbeddedIframe: false,
    }),
    false
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: false,
      hostname: 'bio-inexa-0.netlify.app',
      protocol: 'https:',
      isEmbeddedIframe: true,
    }),
    false
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: true,
      hostname: 'preview.example.com',
      protocol: 'https:',
      isEmbeddedIframe: false,
    }),
    false
  );
  assert.equal(
    shouldRegisterServiceWorker({
      isDev: false,
      hostname: 'example.com',
      protocol: 'http:',
      isEmbeddedIframe: false,
    }),
    false
  );
});
