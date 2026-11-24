import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDedupeKey,
  buildUnsubscribeUrl,
  createUnsubscribeToken,
  dispatchTransactionalEmail,
  escapeHtml,
  getEmailProviderConfig,
  getPublicEmailProviderStatus,
  isOptionalEmailAllowed,
  renderEmailVerificationTemplate,
  renderNewsletterConfirmationTemplate,
  renderPasswordResetTemplate,
  retryEmailNotificationLog,
  verifyUnsubscribeToken,
  type FetchLike,
} from './emailNotificationService';
import {
  triggerApplicationStatusNotification,
  triggerCourseUpdateNotifications,
  triggerEmailVerificationNotification,
  triggerModerationDecisionNotification,
  triggerNewsletterConfirmation,
  triggerOpportunitySubmissionNotification,
  triggerPasswordResetNotification,
  triggerRegistrationConfirmationNotification,
  triggerWorkshopNotifications,
} from './notificationTriggers';
import { BionexaDatabase } from '../../db/bionexaDatabase';
import { parseRoute } from '../../utils/routeMatcher';

test('Phase 18: provider config selects Resend/Postmark cleanly and public status never leaks secrets', () => {
  const emptyCfg = getEmailProviderConfig({});
  assert.equal(emptyCfg.provider, 'none');
  assert.equal(emptyCfg.configured, false);

  const resendEnv = {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 're_super_secret_key_12345',
    EMAIL_FROM_ADDRESS: 'BIO-INEXA <alerts@bio-inexa.org>',
    ADMIN_NOTIFICATION_EMAIL: 'admin@bio-inexa.org',
    EMAIL_UNSUBSCRIBE_SECRET: 'hmac-secret-do-not-expose',
  };
  const resendCfg = getEmailProviderConfig(resendEnv);
  assert.equal(resendCfg.provider, 'resend');
  assert.equal(resendCfg.configured, true);

  const pubStatus = getPublicEmailProviderStatus(resendEnv);
  const serialized = JSON.stringify(pubStatus);
  assert.equal(pubStatus.configured, true);
  assert.equal(pubStatus.provider, 'resend');
  assert.equal(pubStatus.adminNotificationConfigured, true);
  assert.equal(serialized.includes('re_super_secret_key_12345'), false);
  assert.equal(serialized.includes('hmac-secret-do-not-expose'), false);
  assert.equal(serialized.includes('admin@bio-inexa.org'), false);

  const postmarkCfg = getEmailProviderConfig({
    EMAIL_PROVIDER: 'postmark',
    POSTMARK_SERVER_TOKEN: 'pm_secret_token_999',
  });
  assert.equal(postmarkCfg.provider, 'postmark');
  assert.equal(postmarkCfg.configured, true);
});

test('Phase 18: signed unsubscribe tokens verify legitimately and reject tampering', () => {
  const secret = 'phase18-test-unsubscribe-secret';
  const token = createUnsubscribeToken('Student.Biotech@IISC.ac.in', 'workshops', secret);

  const verified = verifyUnsubscribeToken(token, secret);
  assert.equal(verified.valid, true);
  assert.equal(verified.email, 'student.biotech@iisc.ac.in');
  assert.equal(verified.scope, 'workshops');

  // Tamper with payload
  const parts = token.split('.');
  const tamperedPayload = Buffer.from(
    JSON.stringify({ email: 'other@example.com', scope: 'all_optional', v: 1 }),
    'utf8'
  ).toString('base64url');
  const tampered = verifyUnsubscribeToken(`${tamperedPayload}.${parts[1]}`, secret);
  assert.equal(tampered.valid, false);

  // Wrong secret
  const wrongSecret = verifyUnsubscribeToken(token, 'different-secret');
  assert.equal(wrongSecret.valid, false);

  // Malformed
  assert.equal(verifyUnsubscribeToken('not-a-valid-token', secret).valid, false);
});

test('Phase 18: HTML escaping protects transactional email templates against XSS injection', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
  );

  const tpl = renderEmailVerificationTemplate({
    recipientName: '<img src=x onerror=alert(1)>',
    accountType: 'student',
    verificationUrl: 'https://bio-inexa-0.netlify.app/student/verify-email?token=abc',
    rawToken: 'abc',
  });
  assert.equal(tpl.html.includes('<img src=x'), false);
  assert.equal(tpl.html.includes('&lt;img src=x'), true);
});

test('Phase 18: unconfigured server honestly logs not_configured and never fakes delivery', async () => {
  const db = new BionexaDatabase(':memory:');
  const template = renderPasswordResetTemplate({
    recipientName: 'Dr. Rao',
    accountType: 'student',
    resetUrl: 'https://bio-inexa-0.netlify.app/student/reset-password?token=tok123',
  });

  const outcome = await dispatchTransactionalEmail(db, {
    recipientEmail: 'dr.rao@example.edu',
    recipientRole: 'student',
    recipientUserId: 'stu_1',
    dedupeKey: buildDedupeKey(['test_unconf', 'stu_1']),
    template,
    env: {},
  });

  assert.equal(outcome.delivered, false);
  assert.equal(outcome.status, 'not_configured');
  assert.equal(outcome.provider, 'none');

  const logs = db.getEmailNotificationLogs({ recipientEmail: 'dr.rao@example.edu' });
  assert.equal(logs.length, 1);
  assert.equal(logs[0].status, 'not_configured');
});

test('Phase 18: Resend & Postmark dispatch, transient 503 retry, permanent 422 failure, and Admin manual retry', async () => {
  const db = new BionexaDatabase(':memory:');

  // 1. Transient 503 on first attempt, 200 OK on second attempt (Resend)
  let callCount = 0;
  let capturedHeaders: Record<string, string> = {};
  const resendRetryFetch: FetchLike = async (_url, init) => {
    callCount += 1;
    capturedHeaders = init.headers;
    if (callCount === 1) {
      return {
        ok: false,
        status: 503,
        text: async () => JSON.stringify({ message: 'Temporary provider outage' }),
      };
    }
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ id: 're_msg_1001' }),
    };
  };

  const unsubUrl = buildUnsubscribeUrl(
    'news@example.edu',
    'newsletter',
    getEmailProviderConfig({})
  );
  const newsletterTpl = renderNewsletterConfirmationTemplate({
    email: 'news@example.edu',
    unsubscribeUrl: unsubUrl,
  });

  const resendOutcome = await dispatchTransactionalEmail(db, {
    recipientEmail: 'news@example.edu',
    recipientRole: 'public',
    dedupeKey: 'resend-retry-test-1',
    template: newsletterTpl,
    unsubscribeUrl: unsubUrl,
    env: { EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_test_key' },
    fetchImpl: resendRetryFetch,
    retryDelayMs: 1,
    maxAttempts: 2,
  });

  assert.equal(callCount, 2);
  assert.equal(resendOutcome.delivered, true);
  assert.equal(resendOutcome.status, 'sent');
  assert.equal(resendOutcome.provider, 'resend');
  assert.equal(resendOutcome.providerMessageId, 're_msg_1001');
  assert.equal(capturedHeaders['Idempotency-Key'], 'resend-retry-test-1');

  const logAfterRetry = db.getEmailNotificationLogById(resendOutcome.logId);
  assert.ok(logAfterRetry);
  assert.equal(logAfterRetry.attemptCount, 2);
  assert.equal(logAfterRetry.status, 'sent');

  // 2. Permanent 422 failure via Postmark -> no wasted retries -> then manual retry succeeds
  let pmCalls = 0;
  const postmarkFailFetch: FetchLike = async () => {
    pmCalls += 1;
    return {
      ok: false,
      status: 422,
      text: async () => JSON.stringify({ Message: 'Sender signature not verified' }),
    };
  };

  const failOutcome = await dispatchTransactionalEmail(db, {
    recipientEmail: 'employer@biotech.in',
    recipientRole: 'company',
    dedupeKey: 'pm-fail-1',
    template: renderEmailVerificationTemplate({
      recipientName: 'Helix HR',
      accountType: 'company',
      verificationUrl: 'https://bio-inexa-0.netlify.app/company/verify-email?token=xyz',
      rawToken: 'xyz',
    }),
    env: { EMAIL_PROVIDER: 'postmark', POSTMARK_SERVER_TOKEN: 'pm_test_token' },
    fetchImpl: postmarkFailFetch,
    retryDelayMs: 1,
    maxAttempts: 3,
  });

  assert.equal(pmCalls, 1); // 422 is non-retryable
  assert.equal(failOutcome.delivered, false);
  assert.equal(failOutcome.status, 'failed');
  assert.ok(failOutcome.errorMessage?.includes('Sender signature not verified'));

  // Admin retries once sender signature is fixed
  const storedFailedLog = db.getEmailNotificationLogById(failOutcome.logId);
  assert.ok(storedFailedLog);
  const retryOutcome = await retryEmailNotificationLog(db, storedFailedLog, {
    env: { EMAIL_PROVIDER: 'postmark', POSTMARK_SERVER_TOKEN: 'pm_test_token' },
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ MessageID: 'pm_recovered_777' }),
    }),
  });

  assert.equal(retryOutcome.delivered, true);
  assert.equal(retryOutcome.status, 'sent');
  assert.equal(retryOutcome.providerMessageId, 'pm_recovered_777');
});

test('Phase 18: deduplication blocks duplicate emails and duplicate in-app notifications', async () => {
  const db = new BionexaDatabase(':memory:');
  let providerCalls = 0;
  const mockFetch: FetchLike = async () => {
    providerCalls += 1;
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ id: `msg_${providerCalls}` }),
    };
  };
  const env = { EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_dedupe_key' };

  const first = await triggerRegistrationConfirmationNotification(
    db,
    {
      accountType: 'student',
      userId: 'stu_dedupe_1',
      email: 'ananya@iisc.ac.in',
      recipientName: 'Ananya Sen',
    },
    { env, fetchImpl: mockFetch }
  );
  const second = await triggerRegistrationConfirmationNotification(
    db,
    {
      accountType: 'student',
      userId: 'stu_dedupe_1',
      email: 'ananya@iisc.ac.in',
      recipientName: 'Ananya Sen',
    },
    { env, fetchImpl: mockFetch }
  );

  assert.equal(first.status, 'sent');
  assert.equal(second.status, 'deduplicated');
  assert.equal(providerCalls, 1);

  // In-app notification was also deduplicated (only 1 row created)
  const inApp = db.getUserNotifications('student', 'stu_dedupe_1');
  assert.equal(inApp.length, 1);
});

test('Phase 18: optional unsubscribe suppresses optional emails while allowing essential security emails', async () => {
  const db = new BionexaDatabase(':memory:');
  let sends = 0;
  const mockFetch: FetchLike = async () => {
    sends += 1;
    return { ok: true, status: 200, text: async () => JSON.stringify({ id: `ok_${sends}` }) };
  };
  const env = { EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_unsub_key' };

  const prefs = db.upsertEmailPreferences('optout@biotech.edu', {
    userRole: 'student',
    userId: 'stu_optout',
    optionalNewsletter: false,
    optionalWorkshopUpdates: false,
  });
  assert.equal(isOptionalEmailAllowed(prefs, 'newsletter_confirmation'), false);
  assert.equal(isOptionalEmailAllowed(prefs, 'workshop_notification'), false);
  assert.equal(isOptionalEmailAllowed(prefs, 'course_notification'), true);

  // Newsletter confirmation (optional) -> suppressed
  const nl = await triggerNewsletterConfirmation(db, 'optout@biotech.edu', {
    env,
    fetchImpl: mockFetch,
  });
  assert.equal(nl.delivered, false);
  assert.equal(nl.status, 'suppressed_unsubscribed');
  assert.equal(sends, 0);

  // Email verification (strictly transactional) -> still sent!
  const ver = await triggerEmailVerificationNotification(
    db,
    {
      accountType: 'student',
      userId: 'stu_optout',
      email: 'optout@biotech.edu',
      recipientName: 'Optout Student',
      rawToken: 'tok-essential',
      tokenHashPrefix: 'hash-essential-1234',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(ver.delivered, true);
  assert.equal(ver.status, 'sent');
  assert.equal(sends, 1);
});

test('Phase 18: end-to-end triggers cover opportunities, moderation, applications, saved workshops/courses, and DPDP erasure', async () => {
  const db = new BionexaDatabase(':memory:');
  const dispatchedRecipients: string[] = [];
  const mockFetch: FetchLike = async (_url, init) => {
    const body = JSON.parse(init.body);
    dispatchedRecipients.push(...(Array.isArray(body.to) ? body.to : [body.To]));
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ id: `id_${dispatchedRecipients.length}` }),
    };
  };
  const env = {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 're_e2e_key',
    ADMIN_NOTIFICATION_EMAIL: 'ops@bio-inexa.org',
  };

  const expiresIso = new Date(Date.now() + 86400_000).toISOString();
  const stuA = db.createStudentAccount({
    email: 'saved-student@iisc.ac.in',
    passwordHash: 'hashA',
    fullName: 'Student A',
    verificationTokenHash: 'ver-hash-a',
    verificationExpiresAt: expiresIso,
    privacyConsentAt: new Date().toISOString(),
  });
  const stuB = db.createStudentAccount({
    email: 'other-student@iisc.ac.in',
    passwordHash: 'hashB',
    fullName: 'Student B',
    verificationTokenHash: 'ver-hash-b',
    verificationExpiresAt: expiresIso,
    privacyConsentAt: new Date().toISOString(),
  });

  db.upsertStudentSavedItem({
    studentId: stuA.id,
    itemType: 'workshop',
    itemId: 'ws-crispr-2026',
    title: 'CRISPR Hands-On Workshop',
  });
  db.upsertStudentSavedItem({
    studentId: stuA.id,
    itemType: 'course',
    itemId: 'crs-bioprocess-101',
    title: 'Bioprocess Engineering',
  });

  // 1. Opportunity submission triggers submitter confirmation + admin alert
  const oppRes = await triggerOpportunitySubmissionNotification(
    db,
    {
      submissionId: 'sub-999',
      title: 'Molecular Biology Associate',
      organization: 'GeneLabs India',
      opportunityType: 'Job',
      recipientEmail: 'hr@genelabs.in',
      recipientName: 'GeneLabs HR',
      recipientRole: 'company',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(oppRes.submitterEmail?.delivered, true);
  assert.equal(oppRes.adminAlert?.delivered, true);
  const adminAlerts = db.getUserNotifications('admin', 'admin');
  assert.equal(adminAlerts.length, 1);

  // 2. Moderation decision (approval)
  const modRes = await triggerModerationDecisionNotification(
    db,
    {
      decision: 'approved',
      targetId: 'sub-999',
      itemLabel: 'Molecular Biology Associate',
      recipientEmail: 'hr@genelabs.in',
      recipientName: 'GeneLabs HR',
      recipientRole: 'company',
      notes: 'Verified against official careers page.',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(modRes?.delivered, true);

  // 3. Application status update
  const appRes = await triggerApplicationStatusNotification(
    db,
    {
      applicationId: 'app-77',
      studentId: stuA.id,
      studentEmail: stuA.email,
      studentName: stuA.fullName,
      jobTitle: 'Molecular Biology Associate',
      organization: 'GeneLabs India',
      newStatus: 'Shortlisted',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(appRes.delivered, true);

  // 4. Workshop notification targets ONLY saved student A (never unsolicited to student B)
  const wsRes = await triggerWorkshopNotifications(
    db,
    {
      workshopId: 'ws-crispr-2026',
      workshopTitle: 'CRISPR Hands-On Workshop',
      organizer: 'NCBS Bengaluru',
      eventKind: 'approved',
      summary: 'Registration is now open.',
      notifySavedStudents: true,
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(wsRes.studentNotificationsSent, 1);

  // 5. Course notification targets ONLY saved student A
  const crsRes = await triggerCourseUpdateNotifications(
    db,
    {
      courseId: 'crs-bioprocess-101',
      courseTitle: 'Bioprocess Engineering',
      providerName: 'IIT Madras',
      statusLabel: 'Approved',
      summary: 'Course enrollment verified and open.',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(crsRes.notifiedStudents, 1);

  assert.equal(dispatchedRecipients.includes(stuA.email), true);
  assert.equal(dispatchedRecipients.includes(stuB.email), false);
  assert.equal(db.getUserNotifications('student', stuB.id).length, 0);

  // 6. Password reset trigger
  const pwdRes = await triggerPasswordResetNotification(
    db,
    {
      accountType: 'student',
      userId: stuA.id,
      email: stuA.email,
      recipientName: stuA.fullName,
      rawToken: 'reset-tok-1',
      tokenHashPrefix: 'resethashprefix12',
    },
    { env, fetchImpl: mockFetch }
  );
  assert.equal(pwdRes.delivered, true);

  // 7. DPDP erasure cleans up email_preferences for deleted student
  db.upsertEmailPreferences(stuA.email, {
    userRole: 'student',
    userId: stuA.id,
    optionalNewsletter: false,
  });
  assert.ok(db.getEmailPreferences(stuA.email));
  db.createStudentDeletionRequest(stuA.id, 'DPDP test erasure', 'delete_now');
  assert.equal(db.getEmailPreferences(stuA.email), null);
});

test('Phase 18: routeMatcher resolves /unsubscribe and /email-preferences with token query params', () => {
  const r1 = parseRoute('/unsubscribe?token=abc.def');
  assert.equal(r1.route, 'unsubscribe');
  assert.equal(r1.queryParams.token, 'abc.def');

  const r2 = parseRoute('/email-preferences');
  assert.equal(r2.route, 'unsubscribe');
});
