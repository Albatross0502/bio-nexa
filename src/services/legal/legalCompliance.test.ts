import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COOKIE_AND_STORAGE_INVENTORY,
  DATA_RETENTION_SCHEDULE,
  LEGAL_COUNSEL_REVIEW_CHECKLIST,
  OPERATIONAL_FACT_SHEET,
  POLICY_SECTIONS,
  PRIVACY_CONSENT_KEY,
  THIRD_PARTY_INTEGRATIONS_INVENTORY,
  canLoadExternalEmbeds,
  canSendNonEssentialTelemetry,
  clearBioNexaLocalData,
  createComplianceReferenceId,
  normalizeComplianceRequestType,
  readPrivacyConsent,
  savePrivacyConsent,
  toPrivacyEnhancedYouTubeUrl,
  validateComplianceRequest
} from './legalCompliance';
import { parseRoute } from '../../utils/routeMatcher';
import { BionexaDatabase } from '../../db/bionexaDatabase';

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

test('All 8 required policy sections (A-H) exist and map cleanly in routeMatcher', () => {
  assert.equal(POLICY_SECTIONS.length, 8);
  assert.deepEqual(
    POLICY_SECTIONS.map((s) => s.code),
    ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
  );

  for (const sec of POLICY_SECTIONS) {
    const parsed = parseRoute(sec.route);
    assert.notEqual(parsed.route, 'not-found', `Route ${sec.route} should resolve cleanly`);
  }
});

test('Operational fact audit, cookie inventory, retention schedule, third-party list & counsel checklist reflect real architecture without invented credentials', () => {
  assert.equal(OPERATIONAL_FACT_SHEET.length, 7);
  assert.ok(LEGAL_COUNSEL_REVIEW_CHECKLIST.length >= 6);
  assert.ok(DATA_RETENTION_SCHEDULE.length >= 7);
  assert.ok(THIRD_PARTY_INTEGRATIONS_INVENTORY.length >= 6);

  const combinedText = JSON.stringify({
    OPERATIONAL_FACT_SHEET,
    LEGAL_COUNSEL_REVIEW_CHECKLIST,
    COOKIE_AND_STORAGE_INVENTORY,
    DATA_RETENTION_SCHEDULE,
    THIRD_PARTY_INTEGRATIONS_INVENTORY
  });
  // Ensure no fabricated CIN / GSTIN / fake street address leaks
  assert.equal(/L\d{5}[A-Z]{2}\d{4}PTC\d{6}/.test(combinedText), false);
  assert.equal(combinedText.includes('Biotech City, Bengaluru, Karnataka 560100'), false);

  // Verify all 3 live HttpOnly session cookies and external services are disclosed truthfully
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name === 'bionexa_student_session'));
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name === 'bionexa_company_session'));
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name === 'bionexa_admin_session'));
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name.includes('Google Apps Script')));
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name.includes('YouTube')));
  assert.ok(COOKIE_AND_STORAGE_INVENTORY.some((item) => item.name.includes('Unsplash')));
});

test('index.html uses self-hosted fonts with zero unsolicited Google Fonts CDN links', () => {
  const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  assert.equal(html.includes('fonts.googleapis.com'), false);
  assert.equal(html.includes('fonts.gstatic.com'), false);
});

test('Consent preferences enforce strict DPDP Sec. 6 affirmative opt-in, independent toggles, privacy-enhanced YouTube URLs, and full local wipe', () => {
  const ls = createMemoryStorage();
  const ss = createMemoryStorage();
  ls.setItem('bionexa_saved_ids', '["job-1"]');
  ls.setItem('bionexa_dark_mode', 'true');
  ss.setItem('bionexa_welcome_entered', 'true');

  // Strict DPDP Sec. 6 opt-in: blocked by default before any explicit user choice
  assert.equal(canSendNonEssentialTelemetry(ls, '1'), false);
  assert.equal(canSendNonEssentialTelemetry(ls, null), false);
  assert.equal(canLoadExternalEmbeds(ls), false);

  // Essential Only keeps both optional telemetry and external embeds blocked
  savePrivacyConsent(false, ls, false);
  const essentialState = readPrivacyConsent(ls);
  assert.equal(essentialState?.essential, true);
  assert.equal(essentialState?.optionalTelemetry, false);
  assert.equal(essentialState?.externalEmbeds, false);
  assert.equal(canSendNonEssentialTelemetry(ls, null), false);
  assert.equal(canLoadExternalEmbeds(ls), false);

  // Granular toggle: allow external video embeds while keeping telemetry blocked
  savePrivacyConsent(false, ls, true);
  assert.equal(canSendNonEssentialTelemetry(ls, null), false);
  assert.equal(canLoadExternalEmbeds(ls), true);

  // Granular toggle: allow telemetry while keeping video embeds blocked
  savePrivacyConsent(true, ls, false);
  assert.equal(canSendNonEssentialTelemetry(ls, null), true);
  assert.equal(canLoadExternalEmbeds(ls), false);

  // Accept All allows both
  savePrivacyConsent(true, ls, true);
  assert.equal(canSendNonEssentialTelemetry(ls, null), true);
  assert.equal(canLoadExternalEmbeds(ls), true);

  // YouTube privacy-enhanced URL rewrite
  assert.equal(
    toPrivacyEnhancedYouTubeUrl('https://www.youtube.com/embed/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );
  assert.equal(
    toPrivacyEnhancedYouTubeUrl('https://www.youtube-nocookie.com/embed/abc123?rel=0'),
    'https://www.youtube-nocookie.com/embed/abc123?rel=0'
  );
  assert.equal(toPrivacyEnhancedYouTubeUrl('https://example.org/video'), 'https://example.org/video');

  // Clear local browser data wipes consent + theme + user local items cleanly
  const clearedCount = clearBioNexaLocalData(ls, ss);
  assert.ok(clearedCount > 5);
  assert.equal(ls.getItem(PRIVACY_CONSENT_KEY), null);
  assert.equal(ls.getItem('bionexa_saved_ids'), null);
  assert.equal(ls.getItem('bionexa_dark_mode'), null);
  assert.equal(ss.getItem('bionexa_welcome_entered'), null);
  assert.equal(canSendNonEssentialTelemetry(ls, null), false);
  assert.equal(canLoadExternalEmbeds(ls), false);
});

test('Compliance request validation enforces consent, target URL for reports/removals, and email format', () => {
  assert.equal(normalizeComplianceRequestType('privacy'), 'privacy_request');
  assert.equal(normalizeComplianceRequestType('removal'), 'content_removal');

  const noConsent = validateComplianceRequest({
    requestType: 'privacy_request',
    subCategory: 'DPDP Right to Access Personal Data (Sec. 11)',
    requesterName: 'Dr. Meera Iyer',
    requesterEmail: 'meera@institute.edu.in',
    details: 'Requesting export of any records held for my reporting email.',
    consentAccepted: false
  });
  assert.equal(noConsent.valid, false);

  const missingTarget = validateComplianceRequest({
    requestType: 'job_report',
    subCategory: 'Demanded Application Fee / Fraudulent Recruiter',
    requesterName: 'Rohan Das',
    requesterEmail: 'rohan@bio.org',
    targetTitleOrUrl: '',
    details: 'They asked for INR 2,000 refundable registration fee via UPI.',
    consentAccepted: true
  });
  assert.equal(missingTarget.valid, false);

  const validRemoval = validateComplianceRequest({
    requestType: 'content_removal',
    subCategory: 'Remove Unauthorized Job / Internship Listing',
    requesterName: 'HR Compliance Team',
    requesterEmail: 'hr@examplepharma.in',
    organization: 'Example Pharma Ltd',
    targetTitleOrUrl: 'https://bio-inexa-0.netlify.app/jobs/job-99',
    details: 'This recruitment window closed ahead of schedule; please unpublish immediately.',
    consentAccepted: true
  });
  assert.equal(validRemoval.valid, true);

  const refId = createComplianceReferenceId(Date.UTC(2026, 10, 14), 'a1b2c3');
  assert.equal(refId, 'BN-COMP-20261114-A1B2C3');
});

test('BionexaDatabase persists, filters, updates, and deletes compliance requests in SQLite', () => {
  const db = new BionexaDatabase(':memory:');
  const created = db.createComplianceRequest({
    requestType: 'content_removal',
    subCategory: 'Remove Unauthorized Job / Internship Listing',
    requesterName: 'Prof. S. Kulkarni',
    requesterEmail: 'sk@ncl.res.in',
    organization: 'Research Lab',
    targetTitleOrUrl: '/jobs/job-2',
    details: 'Position filled internally; please take down this listing.',
    consentAccepted: true
  });

  assert.ok(created.referenceId.startsWith('BN-COMP-'));
  assert.equal(created.status, 'Pending');

  const list = db.getComplianceRequests({ requestType: 'content_removal' });
  assert.equal(list.length, 1);
  assert.equal(list[0].id, created.id);

  const updated = db.updateComplianceRequestStatus(created.id, 'Action Taken', 'Unpublished listing.');
  assert.equal(updated?.status, 'Action Taken');
  assert.equal(updated?.resolutionNotes, 'Unpublished listing.');

  const deleted = db.deleteComplianceRequest(created.id);
  assert.equal(deleted, true);
  assert.equal(db.getComplianceRequests().length, 0);
});

test('DPDP Sec. 12 immediate student erasure purges profile, saved items, external redirects, and notifications while keeping only a hashed receipt', () => {
  const db = new BionexaDatabase(':memory:');
  const student = db.createStudentAccount({
    email: 'dpdp.erasure@iisc.ac.in',
    passwordHash: 'scrypt$salt$hash',
    fullName: 'Ananya Deshmukh',
    degreeTitle: 'M.Sc Biotechnology',
    institution: 'IISc Bengaluru',
    verificationTokenHash: 'tokhash',
    verificationExpiresAt: new Date(Date.now() + 86400000).toISOString()
  });

  db.upsertStudentSavedItem({
    studentId: student.id,
    itemType: 'job',
    itemId: 'job-1',
    title: 'Research Associate — Molecular Biology',
    organization: 'CSIR-IGIB'
  });
  db.recordStudentExternalRedirect({
    studentId: student.id,
    opportunityId: 'job-1',
    opportunityType: 'job',
    title: 'Research Associate — Molecular Biology',
    organization: 'CSIR-IGIB',
    externalUrl: 'https://www.igib.res.in/careers',
    selfStatus: 'Redirect Opened'
  });
  db.createUserNotification({
    userRole: 'student',
    userId: student.id,
    category: 'system',
    title: 'Welcome to BIO-INEXA',
    message: 'Your private student dashboard is ready.'
  });

  assert.equal(db.getStudentSavedItems(student.id).length, 1);
  assert.equal(db.getStudentExternalRedirects(student.id).length, 1);
  assert.equal(db.getUserNotifications('student', student.id).length, 1);

  const result = db.createStudentDeletionRequest(student.id, 'DPDP Sec. 12 erasure test', 'delete_now');
  assert.equal(result.deletedImmediately, true);
  assert.equal(result.request.status, 'completed');
  assert.match(result.request.emailHash, /^[a-f0-9]{64}$/);
  assert.notEqual(result.request.emailHash, 'dpdp.erasure@iisc.ac.in');

  // Verify full erasure across all student-scoped tables
  assert.equal(db.getStudentById(student.id), null);
  assert.equal(db.getStudentSavedItems(student.id).length, 0);
  assert.equal(db.getStudentExternalRedirects(student.id).length, 0);
  assert.equal(db.getUserNotifications('student', student.id).length, 0);
});
