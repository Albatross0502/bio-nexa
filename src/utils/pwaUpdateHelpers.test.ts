import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PWA_UPDATE_CHECK_MIN_INTERVAL_MS,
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
