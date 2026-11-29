/**
 * BIO-INEXA Phase 20 — End-to-End Integration, Security & Production-Readiness Test Suite
 *
 * Boots an isolated Express + SQLite instance against a temporary database file so
 * real HTTP requests, cookies, authentication flows, CRUD lifecycles, expiry scans,
 * sync status checks, security headers, and atomic backups are verified without
 * mutating the live workspace database.
 */

import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import {
  buildDatabaseSnapshotPayload,
  verifyDatabaseSnapshotPayload,
} from '../src/db/supabaseMigration.js';
import { BionexaDatabase } from '../src/db/bionexaDatabase.js';

const TEST_PORT = 3200 + Math.floor(Math.random() * 400);
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const TEST_ADMIN_USER = 'phase20-audit-admin';
const TEST_ADMIN_PASS = 'BioInexa#Audit2026!Safe';
const TEST_SESSION_SECRET = 'phase20-audit-session-secret-0123456789abcdef';

let tmpDir = '';
let tmpDbPath = '';
let serverProc: ChildProcess | null = null;
let serverStderr = '';

function extractCookies(res: Response): string {
  const getSetCookie = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  const rawList = typeof getSetCookie === 'function'
    ? getSetCookie.call(res.headers)
    : res.headers.get('set-cookie')
      ? [res.headers.get('set-cookie') as string]
      : [];
  return rawList
    .map((entry) => entry.split(';')[0].trim())
    .filter(Boolean)
    .join('; ');
}

function getRawSetCookies(res: Response): string[] {
  const getSetCookie = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  if (typeof getSetCookie === 'function') {
    return getSetCookie.call(res.headers);
  }
  const single = res.headers.get('set-cookie');
  return single ? [single] : [];
}

async function apiFetch(
  route: string,
  options: {
    method?: string;
    body?: unknown;
    cookie?: string;
    headers?: Record<string, string>;
  } = {}
): Promise<{ res: Response; json: any; text: string }> {
  const headers: Record<string, string> = {
    ...(options.headers || {}),
  };
  if (options.cookie) {
    headers.Cookie = options.cookie;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${BASE_URL}${route}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { res, json, text };
}

async function waitForServerReady(timeoutMs = 15000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {
      // retry until bound
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Isolated test server failed to start on ${BASE_URL}. Stderr:\n${serverStderr}`);
}

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bionexa-phase20-'));
  tmpDbPath = path.join(tmpDir, 'bionexa-test.db');

  const tsxBin = path.resolve(process.cwd(), 'node_modules', '.bin', 'tsx');
  serverProc = spawn(tsxBin, ['server.ts'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(TEST_PORT),
      NODE_ENV: 'development',
      DISABLE_VITE_MIDDLEWARE: 'true',
      DATABASE_PATH: tmpDbPath,
      ADMIN_USERNAME: TEST_ADMIN_USER,
      ADMIN_PASSWORD: TEST_ADMIN_PASS,
      ADMIN_ROLE: 'super_admin',
      ADMIN_SESSION_SECRET: TEST_SESSION_SECRET,
      GOOGLE_SHEETS_CSV_URL: '',
      GOOGLE_SHEETS_SPREADSHEET_ID: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  serverProc.stderr?.on('data', (chunk) => {
    serverStderr += chunk.toString();
  });

  await waitForServerReady();
});

after(async () => {
  if (serverProc && !serverProc.killed) {
    serverProc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
    if (!serverProc.killed) {
      serverProc.kill('SIGKILL');
    }
  }
  if (tmpDir && fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('1. Database connectivity, WAL mode, integrity_check, and seeded tables', async () => {
  const { res, json } = await apiFetch('/api/health');
  assert.equal(res.status, 200);
  assert.equal(json.ok, true);
  assert.equal(json.persistentDbConfigured, true);

  const db = new DatabaseSync(tmpDbPath);
  const integrity = db.prepare('PRAGMA integrity_check').get() as { integrity_check: string };
  const journal = db.prepare('PRAGMA journal_mode').get() as { journal_mode: string };
  const tableRow = db
    .prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table'")
    .get() as { count: number };
  db.close();

  assert.equal(integrity.integrity_check, 'ok');
  assert.equal(journal.journal_mode.toLowerCase(), 'wal');
  assert.ok(tableRow.count >= 25, `Expected >=25 relational tables, got ${tableRow.count}`);
});

test('2. Security headers & API no-store caching enforced on Express responses', async () => {
  const { res } = await apiFetch('/api/health');
  assert.equal(res.headers.get('x-powered-by'), null, 'X-Powered-By must be disabled');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.ok((res.headers.get('permissions-policy') || '').includes('camera=()'));
  assert.ok((res.headers.get('content-security-policy') || '').includes("default-src 'self'"));
  assert.ok((res.headers.get('content-security-policy') || '').includes("frame-ancestors 'self'"));
  assert.ok((res.headers.get('content-security-policy') || '').includes("object-src 'none'"));
  assert.ok((res.headers.get('cache-control') || '').includes('no-store'));
});

test('3. Public backend APIs & SEO crawler endpoints (/robots.txt, /sitemap.xml) respond cleanly', async () => {
  const endpoints = [
    '/api/jobs',
    '/api/internships',
    '/api/workshops',
    '/api/courses',
    '/api/announcements',
    '/api/opportunities',
    '/api/discussions',
    '/api/content/homepage',
  ];
  for (const ep of endpoints) {
    const { res, json } = await apiFetch(ep);
    assert.equal(res.status, 200, `Expected 200 for ${ep}, got ${res.status}`);
    assert.ok(json && typeof json === 'object', `Expected JSON object from ${ep}`);
  }

  const robots = await apiFetch('/robots.txt');
  assert.equal(robots.res.status, 200);
  assert.ok(robots.text.includes('Disallow: /admin'));
  assert.ok(robots.text.includes('Sitemap: https://bio-inexa-0.netlify.app/sitemap.xml'));

  const sitemap = await apiFetch('/sitemap.xml');
  assert.equal(sitemap.res.status, 200);
  assert.ok((sitemap.res.headers.get('content-type') || '').includes('application/xml'));
  assert.ok(sitemap.text.includes('<urlset'));
  assert.ok(sitemap.text.includes('https://bio-inexa-0.netlify.app/jobs/'));
});

test('4. Error handling returns structured JSON 401/400/404 without HTML leaks', async () => {
  const unauthAdmin = await apiFetch('/api/admin/data');
  assert.equal(unauthAdmin.res.status, 401);
  assert.equal(unauthAdmin.json?.code, 'AUTH_REQUIRED');

  const unauthStudentDash = await apiFetch('/api/student/dashboard');
  assert.equal(unauthStudentDash.res.status, 401);

  const unauthCompanyDash = await apiFetch('/api/company/dashboard');
  assert.equal(unauthCompanyDash.res.status, 401);

  const unauthGlobalApps = await apiFetch('/api/applications');
  assert.equal(unauthGlobalApps.res.status, 401);

  const unauthPatchApp = await apiFetch('/api/applications/app-1/status', {
    method: 'PATCH',
    body: { status: 'Shortlisted' },
  });
  assert.equal(unauthPatchApp.res.status, 401);

  const unauthIssueCert = await apiFetch('/api/certificates', {
    method: 'POST',
    body: { recipientName: 'Unauth User', courseTitle: 'Forged Cert' },
  });
  assert.equal(unauthIssueCert.res.status, 401);

  const unknownApi = await apiFetch('/api/nonexistent-phase20-route');
  assert.equal(unknownApi.res.status, 404);
  assert.equal(unknownApi.json?.success, false);
});

test('5. Administrator authentication, RBAC session cookie, dashboard ops, CRUD (jobs/internships/workshops/courses), expiry scans, sync status & backups', async () => {
  // 5a. Wrong password must fail
  const badLogin = await apiFetch('/api/admin/login', {
    method: 'POST',
    body: { username: TEST_ADMIN_USER, password: 'WrongPassword123!' },
  });
  assert.equal(badLogin.res.status, 401);

  // 5b. Valid login sets HttpOnly cookie and never leaks session token into JSON
  const goodLogin = await apiFetch('/api/admin/login', {
    method: 'POST',
    body: { username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS },
  });
  assert.equal(goodLogin.res.status, 200);
  assert.equal(goodLogin.json?.success, true);
  assert.equal(goodLogin.json?.token, undefined, 'Session token must not be exposed in JSON body');

  const rawCookies = getRawSetCookies(goodLogin.res);
  assert.ok(rawCookies.some((c) => c.toLowerCase().includes('httponly')), 'Admin cookie must be HttpOnly');
  const adminCookie = extractCookies(goodLogin.res);
  assert.ok(adminCookie.length > 0);

  // 5c. Authenticated /api/admin/me, /api/admin/data, /api/admin/sessions, /api/admin/audit-logs
  const me = await apiFetch('/api/admin/me', { cookie: adminCookie });
  assert.equal(me.res.status, 200);
  assert.equal(me.json?.authenticated, true);

  const adminData = await apiFetch('/api/admin/data', { cookie: adminCookie });
  assert.equal(adminData.res.status, 200);
  assert.ok(Array.isArray(adminData.json?.jobs));

  const sessions = await apiFetch('/api/admin/sessions', { cookie: adminCookie });
  assert.equal(sessions.res.status, 200);

  const auditLogs = await apiFetch('/api/admin/audit-logs', { cookie: adminCookie });
  assert.equal(auditLogs.res.status, 200);

  // 5d. Job creation rejects invalid/placeholder application URLs (Application Link Validation)
  const badJob = await apiFetch('/api/admin/jobs', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Invalid Link Job',
      employer: 'Test Labs',
      location: 'Bengaluru',
      description: 'Testing strict URL validation on job submission.',
      applicationUrl: 'https://example.com/fake-apply',
      expiryDate: '2026-12-30',
    },
  });
  assert.equal(badJob.res.status, 400);

  // 5e. Valid Job creation + verification + homepage/public API visibility + cleanup
  const createdJob = await apiFetch('/api/admin/jobs', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Phase20 Molecular Biologist',
      employer: 'CSIR-CCMB Hyderabad',
      location: 'Hyderabad, Telangana',
      sector: 'Research Institute',
      employmentType: 'Full-time',
      qualification: 'M.Sc Biotechnology',
      experienceLevel: 'Mid-level (3-5 yrs)',
      description: 'Conduct CRISPR and NGS transcriptomics experiments for verified research program.',
      applicationUrl: 'https://www.ccmb.res.in/careers',
      originalJobUrl: 'https://www.ccmb.res.in/careers',
      source: 'CSIR-CCMB Official Portal',
      expiryDate: '2026-12-31',
      verificationStatus: 'Verified',
      isApproved: true,
      isActive: true,
    },
  });
  assert.equal(createdJob.res.status, 201);
  const jobId = createdJob.json?.job?.id;
  assert.ok(jobId);
  assert.equal(createdJob.json?.job?.experienceLevel, 'Mid-level (3-5 yrs)');

  // Confirm admin edit persists updated experienceLevel
  const editedJob = await apiFetch(`/api/admin/jobs/${jobId}`, {
    method: 'PUT',
    cookie: adminCookie,
    body: {
      experienceLevel: 'Senior (5+ yrs)',
      recheckDate: '2026-12-15',
    },
  });
  assert.equal(editedJob.res.status, 200);
  assert.equal(editedJob.json?.job?.experienceLevel, 'Senior (5+ yrs)');

  const verifyJob = await apiFetch(`/api/admin/jobs/${jobId}/verify`, {
    method: 'POST',
    cookie: adminCookie,
    body: {
      verificationStatus: 'Verified',
      sourceStatus: 'Active',
      notes: 'Verified official CSIR-CCMB careers portal.',
    },
  });
  assert.equal(verifyJob.res.status, 200);

  // Confirm live homepage/public jobs feed updates immediately with persisted experienceLevel
  const publicJobs = await apiFetch('/api/jobs?search=Phase20');
  assert.equal(publicJobs.res.status, 200);
  const matchedPublicJob = (publicJobs.json?.jobs || []).find((j: any) => j.id === jobId);
  assert.ok(matchedPublicJob, 'Newly verified job must appear in public /api/jobs feed');
  assert.equal(matchedPublicJob.experienceLevel, 'Senior (5+ yrs)');

  // 5f. Expired job handling
  const expiredJob = await apiFetch('/api/admin/jobs', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Expired Lab Role 2024',
      employer: 'NCBS Bengaluru',
      location: 'Bengaluru',
      description: 'Historical opening whose deadline has already elapsed.',
      applicationUrl: 'https://www.ncbs.res.in/academic/admissions',
      expiryDate: '2024-01-15',
      verificationStatus: 'Verified',
      isApproved: true,
      isActive: true,
    },
  });
  assert.equal(expiredJob.res.status, 201);
  const expireScan = await apiFetch('/api/admin/automated-sync/expire', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.equal(expireScan.res.status, 200);
  assert.ok((expireScan.json?.expiredCount ?? 0) >= 1);

  // 5f-2. Unapproved public job submission must NOT be accessible via GET /api/jobs/:id
  const pendingSubmission = await apiFetch('/api/jobs/submit', {
    method: 'POST',
    body: {
      title: 'Pending Moderation Role',
      company: 'CSIR-IGIB',
      location: 'New Delhi',
      description: 'Submitted via public intake queue awaiting administrator verification.',
      applicationUrl: 'https://www.igib.res.in/careers',
      expiryDate: '2026-12-31',
    },
  });
  assert.equal(pendingSubmission.res.status, 201);
  const pendingJobId = pendingSubmission.json?.jobId || pendingSubmission.json?.id || pendingSubmission.json?.job?.id;
  assert.ok(pendingJobId);
  const hiddenPendingLookup = await apiFetch(`/api/jobs/${pendingJobId}`);
  assert.equal(hiddenPendingLookup.res.status, 404, 'Unapproved job must return 404 on public /api/jobs/:id');

  // Clean up test jobs
  await apiFetch(`/api/admin/jobs/${jobId}`, { method: 'DELETE', cookie: adminCookie });
  await apiFetch(`/api/admin/jobs/${expiredJob.json?.job?.id}`, { method: 'DELETE', cookie: adminCookie });
  await apiFetch(`/api/admin/jobs/${pendingJobId}`, { method: 'DELETE', cookie: adminCookie });

  // 5g. Internship CRUD & Expiry scan
  const createdIntern = await apiFetch('/api/admin/internships', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Phase20 Bioinformatics Intern',
      organization: 'IBAB Bengaluru',
      location: 'Bengaluru',
      duration: '3 Months',
      stipend: '₹12,000 / month',
      description: 'RNA-seq alignment and differential gene expression pipeline internship.',
      applicationUrl: 'https://www.ibab.ac.in/academics/',
      deadline: '2026-12-30',
      isApproved: true,
      isActive: true,
    },
  });
  assert.equal(createdIntern.res.status, 201);
  const internId = createdIntern.json?.internship?.id;
  assert.ok(internId);
  const internExpire = await apiFetch('/api/admin/internships/expire-scan', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.equal(internExpire.res.status, 200);
  const delIntern = await apiFetch(`/api/admin/internships/${internId}`, {
    method: 'DELETE',
    cookie: adminCookie,
  });
  assert.equal(delIntern.res.status, 200);

  // 5h. Workshop CRUD & Expiry scan
  const createdWorkshop = await apiFetch('/api/admin/workshops', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Phase20 qPCR Hands-On Bootcamp',
      organizer: 'CSIR-IGIB Training Center',
      instructor: 'Dr. R. Nair',
      format: 'Online',
      date: '2026-12-20',
      registrationDeadline: '2026-12-18',
      duration: '2 Days',
      venue: 'Online Live Zoom',
      description: 'Practical primer design, SYBR green qPCR setup, and melt curve interpretation.',
      registrationUrl: 'https://www.igib.res.in/',
      status: 'Open',
      approvalStatus: 'Approved',
      isActive: true,
    },
  });
  assert.equal(createdWorkshop.res.status, 201);
  const workshopId = createdWorkshop.json?.workshop?.id;
  assert.ok(workshopId);
  const wsExpire = await apiFetch('/api/admin/workshops/expire-scan', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.equal(wsExpire.res.status, 200);
  const delWs = await apiFetch(`/api/admin/workshops/${workshopId}`, {
    method: 'DELETE',
    cookie: adminCookie,
  });
  assert.equal(delWs.res.status, 200);

  // 5i. Course CRUD & Expiry scan
  const createdCourse = await apiFetch('/api/admin/courses', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Phase20 Bioprocess Scale-Up Fundamentals',
      provider: 'NPTEL Life Sciences',
      providerType: 'external',
      category: 'Bioprocess Engineering',
      deliveryMode: 'Online',
      duration: '6 Weeks',
      fees: 'Free to audit',
      description: 'Upstream bioreactor kinetics, kLa transfer, and downstream purification.',
      registrationUrl: 'https://onlinecourses.nptel.ac.in/',
      deadline: '2026-12-30',
      status: 'Open',
      approvalStatus: 'Approved',
      isActive: true,
    },
  });
  assert.equal(createdCourse.res.status, 201, `Course creation failed: ${createdCourse.text}`);
  const courseId = createdCourse.json?.course?.id;
  assert.ok(courseId);
  const courseExpire = await apiFetch('/api/admin/courses/expire-scan', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.equal(courseExpire.res.status, 200);
  const delCourse = await apiFetch(`/api/admin/courses/${courseId}`, {
    method: 'DELETE',
    cookie: adminCookie,
  });
  assert.equal(delCourse.res.status, 200);

  // 5j. Google Sheets Sync & Automated Scheduled Sync Status
  const sheetsStatus = await apiFetch('/api/admin/google-sheets/status', { cookie: adminCookie });
  assert.equal(sheetsStatus.res.status, 200);
  assert.equal(sheetsStatus.json?.success, true);
  assert.ok(sheetsStatus.json?.config && typeof sheetsStatus.json.config === 'object');

  const sheetsSync = await apiFetch('/api/admin/google-sheets/sync', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.ok(
    sheetsSync.res.status === 200 || sheetsSync.res.status === 400 || sheetsSync.res.status === 503,
    `Expected structured status from Google Sheets sync, got ${sheetsSync.res.status}`
  );
  assert.ok(sheetsSync.json && typeof sheetsSync.json === 'object');

  const autoSyncStatus = await apiFetch('/api/admin/automated-sync/status', { cookie: adminCookie });
  assert.equal(autoSyncStatus.res.status, 200);
  assert.ok(autoSyncStatus.json?.schedule?.intervalHours > 0);

  // 5k. Atomic Database Backup & Recovery Check
  const backupCreate = await apiFetch('/api/admin/backups', {
    method: 'POST',
    cookie: adminCookie,
  });
  assert.equal(backupCreate.res.status, 201);
  const backupFile = backupCreate.json?.backup?.path;
  assert.ok(backupFile && fs.existsSync(backupFile), 'Atomic SQLite backup file must exist on disk');

  // Verify the backup file itself passes SQLite PRAGMA integrity_check
  const backupDb = new DatabaseSync(backupFile);
  const backupIntegrity = backupDb.prepare('PRAGMA integrity_check').get() as { integrity_check: string };
  backupDb.close();
  assert.equal(backupIntegrity.integrity_check, 'ok');

  // Clean up test backup file created in db/backups during test
  fs.rmSync(backupFile, { force: true });

  // Verify portable JSON recovery snapshot + SHA-256 checksum
  const isolatedDb = new BionexaDatabase(tmpDbPath);
  const snapshot = buildDatabaseSnapshotPayload(isolatedDb);
  const verification = verifyDatabaseSnapshotPayload(snapshot);
  assert.equal(verification.valid, true);

  // 5k-2. Phase 18 Express Parity: Admin Notification Center, Public Unsubscribe & Spoofed Image Upload Block
  const adminNotifs = await apiFetch('/api/admin/notifications', { cookie: adminCookie });
  assert.equal(adminNotifs.res.status, 200);
  assert.equal(adminNotifs.json?.success, true);
  assert.ok(adminNotifs.json?.providerStatus && typeof adminNotifs.json.providerStatus.configured === 'boolean');
  assert.ok(Array.isArray(adminNotifs.json?.emailLogs));

  const badUnsub = await apiFetch('/api/notifications/unsubscribe', {
    method: 'POST',
    body: { email: 'not-an-email' },
  });
  assert.equal(badUnsub.res.status, 400);

  const validUnsub = await apiFetch('/api/notifications/unsubscribe', {
    method: 'POST',
    body: { email: 'researcher@iitb.ac.in', scope: 'newsletter' },
  });
  assert.equal(validUnsub.res.status, 200);
  assert.equal(validUnsub.json?.preferences?.optionalNewsletter, false);

  const spoofedImage = await apiFetch('/api/admin/workshops/upload-image', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      filename: 'spoof.png',
      dataUrl: `data:image/png;base64,${Buffer.from('<html>evil</html>').toString('base64')}`,
    },
  });
  assert.equal(spoofedImage.res.status, 400, 'Spoofed non-PNG bytes must be rejected by magic-byte validation');

  // 5l. Admin Logout invalidates session
  const logout = await apiFetch('/api/admin/logout', { method: 'POST', cookie: adminCookie });
  assert.equal(logout.res.status, 200);
  const meAfterLogout = await apiFetch('/api/admin/me', { cookie: adminCookie });
  assert.equal(meAfterLogout.res.status, 401);
});

test('6. Student authentication lifecycle (register, login, /me, profile update, logout)', async () => {
  const email = `student.phase20.${Date.now()}@university.edu.in`;
  const password = 'Biotech#Student2026!';

  const reg = await apiFetch('/api/student/register', {
    method: 'POST',
    body: {
      fullName: 'Ananya Deshmukh',
      email,
      password,
      degreeTitle: 'M.Sc Biotechnology',
      institution: 'University of Pune',
      graduationYear: '2026',
      privacyConsent: true,
    },
  });
  assert.equal(reg.res.status, 201, `Student register failed: ${reg.text}`);
  const studentCookie = extractCookies(reg.res);
  assert.ok(studentCookie.length > 0, 'Student registration/login should establish session cookie');

  const me = await apiFetch('/api/student/me', { cookie: studentCookie });
  assert.equal(me.res.status, 200);
  assert.equal(me.json?.student?.email, email.toLowerCase());

  const update = await apiFetch('/api/student/profile', {
    method: 'PATCH',
    cookie: studentCookie,
    body: {
      fullName: 'Ananya Deshmukh',
      degreeTitle: 'M.Sc Biotechnology',
      institution: 'Savitribai Phule Pune University',
      skills: ['CRISPR', 'PCR', 'Bioprocessing'],
    },
  });
  assert.equal(update.res.status, 200);

  // Student Phase 18 notification preferences parity
  const studentPrefs = await apiFetch('/api/student/notification-preferences', { cookie: studentCookie });
  assert.equal(studentPrefs.res.status, 200);
  assert.equal(studentPrefs.json?.preferences?.email, email.toLowerCase());
  const patchStudentPrefs = await apiFetch('/api/student/notification-preferences', {
    method: 'PATCH',
    cookie: studentCookie,
    body: { optionalNewsletter: false },
  });
  assert.equal(patchStudentPrefs.res.status, 200);
  assert.equal(patchStudentPrefs.json?.preferences?.optionalNewsletter, false);

  const logout = await apiFetch('/api/student/logout', { method: 'POST', cookie: studentCookie });
  assert.equal(logout.res.status, 200);
  const afterLogoutMe = await apiFetch('/api/student/me', { cookie: studentCookie });
  assert.equal(afterLogoutMe.json?.authenticated, false);
  const afterLogoutDash = await apiFetch('/api/student/dashboard', { cookie: studentCookie });
  assert.equal(afterLogoutDash.res.status, 401);
});

test('7. Company authentication lifecycle (register, /me, logout)', async () => {
  const email = `hr.phase20.${Date.now()}@biogenlabs.in`;
  const password = 'Employer#Bio2026!Safe';

  const reg = await apiFetch('/api/company/register', {
    method: 'POST',
    body: {
      organizationName: 'Phase20 BioGen Therapeutics Pvt Ltd',
      contactName: 'Dr. Vikram Mehta',
      email,
      password,
      officialWebsite: 'https://biogenlabs.in',
      organizationType: 'Biotech Company',
      headquartersLocation: 'Bengaluru, Karnataka',
      privacyConsentAccepted: true,
    },
  });
  assert.equal(reg.res.status, 201, `Company register failed: ${reg.text}`);
  const companyCookie = extractCookies(reg.res);
  assert.ok(companyCookie.length > 0);

  const me = await apiFetch('/api/company/me', { cookie: companyCookie });
  assert.equal(me.res.status, 200);
  assert.equal(me.json?.company?.email, email.toLowerCase());

  // Company Phase 18 notification preferences parity
  const companyPrefs = await apiFetch('/api/company/notification-preferences', { cookie: companyCookie });
  assert.equal(companyPrefs.res.status, 200);
  assert.equal(companyPrefs.json?.preferences?.email, email.toLowerCase());
  const patchCompanyPrefs = await apiFetch('/api/company/notification-preferences', {
    method: 'PATCH',
    cookie: companyCookie,
    body: { optionalWorkshopUpdates: false },
  });
  assert.equal(patchCompanyPrefs.res.status, 200);
  assert.equal(patchCompanyPrefs.json?.preferences?.optionalWorkshopUpdates, false);

  const logout = await apiFetch('/api/company/logout', { method: 'POST', cookie: companyCookie });
  assert.equal(logout.res.status, 200);
  const afterLogoutMe = await apiFetch('/api/company/me', { cookie: companyCookie });
  assert.equal(afterLogoutMe.json?.authenticated, false);
  const afterLogoutDash = await apiFetch('/api/company/dashboard', { cookie: companyCookie });
  assert.equal(afterLogoutDash.res.status, 401);
});

test('8. Project hygiene, exposed secrets check, RLS schema enforcement & Netlify routing audit', () => {
  const gitignore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf8');
  for (const required of ['.env*', 'db/*.db', 'db/backups/', 'cookies.txt', '*.log', 'dist/']) {
    assert.ok(gitignore.includes(required), `.gitignore must exclude ${required}`);
  }

  const netlifyToml = fs.readFileSync(path.resolve(process.cwd(), 'netlify.toml'), 'utf8');
  for (const required of [
    '/api/notifications/*',
    '/api/admin/notifications',
    '/sitemap.xml',
    'Permissions-Policy',
    'Strict-Transport-Security',
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
  ]) {
    assert.ok(netlifyToml.includes(required), `netlify.toml must include ${required}`);
  }

  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'db', 'schema.sql'), 'utf8');
  assert.ok(schemaSql.includes('ENABLE ROW LEVEL SECURITY'));
  assert.ok(schemaSql.includes('ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY'));
  assert.ok(schemaSql.includes('ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY'));
  assert.ok(schemaSql.includes('ALTER TABLE email_notification_logs ENABLE ROW LEVEL SECURITY'));
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'db', 'migrations', '004_phase21_schema_rls_consolidation.sql')),
    'Migration 004 consolidated RLS script must exist'
  );

  // Ensure no stray root verification screenshots or SQLite DBs leaked into public/
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'p4-admin-dashboard.png')), false);
  const publicDir = path.resolve(process.cwd(), 'public');
  const walk = (dir: string): string[] => {
    if (!fs.existsSync(dir)) return [];
    const results: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) results.push(...walk(full));
      else results.push(full);
    }
    return results;
  };
  const publicFiles = walk(publicDir);
  for (const file of publicFiles) {
    assert.ok(!file.endsWith('.db') && !file.endsWith('.env') && !file.endsWith('.log'), `Sensitive file leaked into public/: ${file}`);
  }
});
