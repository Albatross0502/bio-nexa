import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIO_NEXA_TRACKING_URL,
  sendBioNexaVisitorEntry,
  resetBioNexaTrackingFlag
} from './visitorTracker';
import { savePrivacyConsent } from '../services/legal/legalCompliance';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    }
  };
}

test('BIO_NEXA_TRACKING_URL is configured with the Google Apps Script Web App', () => {
  assert.ok(BIO_NEXA_TRACKING_URL.includes('script.google.com/macros/s/'));
  assert.ok(BIO_NEXA_TRACKING_URL.endsWith('/exec'));
});

test('sendBioNexaVisitorEntry blocks telemetry without explicit DPDP opt-in consent', () => {
  const ls = createMemoryStorage();
  resetBioNexaTrackingFlag();

  // Blocked when no consent is stored
  assert.equal(sendBioNexaVisitorEntry(ls), false);

  // Blocked when Essential Only is saved
  savePrivacyConsent(false, ls, false);
  assert.equal(sendBioNexaVisitorEntry(ls), false);

  // Blocked even when external video embeds are allowed but telemetry remains off
  savePrivacyConsent(false, ls, true);
  assert.equal(sendBioNexaVisitorEntry(ls), false);

  resetBioNexaTrackingFlag();
});

test('sendBioNexaVisitorEntry fires once after explicit opt-in and prevents duplicate requests in the same session', () => {
  const ls = createMemoryStorage();
  resetBioNexaTrackingFlag();
  savePrivacyConsent(true, ls, false);

  // First call after explicit opt-in should proceed
  const first = sendBioNexaVisitorEntry(ls);
  assert.equal(first, true);

  // Immediate second call should be blocked by duplicate guard
  const second = sendBioNexaVisitorEntry(ls);
  assert.equal(second, false);

  resetBioNexaTrackingFlag();
});
