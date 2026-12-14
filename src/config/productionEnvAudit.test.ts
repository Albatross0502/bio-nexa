import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditProductionEnvironment,
  buildContentSecurityPolicy,
  isValidAdminPasswordHash,
} from './productionEnvAudit.js';
import { hashPassword } from '../services/admin/adminAuthService.js';

test('auditProductionEnvironment flags missing required production variables cleanly', () => {
  const report = auditProductionEnvironment({});
  assert.equal(report.readyForProduction, false);
  assert.ok(report.summary.fail >= 6);
  const failedKeys = report.items.filter((i) => i.severity === 'fail').map((i) => i.key);
  assert.ok(failedKeys.includes('SUPABASE_URL'));
  assert.ok(failedKeys.includes('SUPABASE_SERVICE_ROLE_KEY'));
  assert.ok(failedKeys.includes('ADMIN_USERNAME'));
  assert.ok(failedKeys.includes('ADMIN_SESSION_SECRET'));
  assert.ok(failedKeys.includes('EMAIL_UNSUBSCRIBE_SECRET'));
});

test('auditProductionEnvironment passes when complete secure production environment is configured', () => {
  const report = auditProductionEnvironment({
    SUPABASE_URL: 'https://bionexa-prod.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.prod-service-role-key',
    ADMIN_USERNAME: 'bionexa_root',
    ADMIN_PASSWORD_HASH: hashPassword('StrongProd!Admin2026'),
    ADMIN_SESSION_SECRET: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8',
    ADMIN_TOTP_SECRET: 'JBSWY3DPEHPK3PXP',
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 're_live_example_key_123456789',
    EMAIL_UNSUBSCRIBE_SECRET: 'unsub-secret-key-with-high-entropy-987654',
    APP_BASE_URL: 'https://bio-inexa-0.netlify.app',
    CORS_ALLOWED_ORIGINS: 'https://bio-inexa-0.netlify.app',
    SUPABASE_STORAGE_BUCKET: 'bionexa-media',
    GOOGLE_SHEETS_CSV_URL: 'https://docs.google.com/spreadsheets/d/example/export?format=csv',
    ADZUNA_APP_ID: 'adzuna-id',
    ADZUNA_APP_KEY: 'adzuna-key',
  });

  assert.equal(report.readyForProduction, true);
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.warn, 0);
});

test('auditProductionEnvironment rejects wildcard CORS and malformed ADMIN_PASSWORD_HASH', () => {
  const report = auditProductionEnvironment({
    SUPABASE_URL: 'http://insecure.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'short',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_HASH: 'plain-not-scrypt',
    ADMIN_SESSION_SECRET: 'short',
    RESEND_API_KEY: 're_live_key',
    EMAIL_UNSUBSCRIBE_SECRET: 'short',
    APP_BASE_URL: 'http://localhost:3000',
    CORS_ALLOWED_ORIGINS: '*',
  });

  assert.equal(report.readyForProduction, false);
  const failedKeys = report.items.filter((i) => i.severity === 'fail').map((i) => i.key);
  assert.ok(failedKeys.includes('CORS_ALLOWED_ORIGINS'));
  assert.ok(failedKeys.includes('ADMIN_PASSWORD_HASH'));
  assert.ok(failedKeys.includes('SUPABASE_URL'));
  assert.ok(failedKeys.includes('APP_BASE_URL'));
});

test('isValidAdminPasswordHash accepts versioned 4-part scrypt hashes and rejects broken 3-part or weak-cost formats', () => {
  const realHash = hashPassword('BioInexa#Admin2026!');
  assert.equal(isValidAdminPasswordHash(realHash), true);
  // Broken 3-part format without N,r,p parameters must fail validation
  assert.equal(
    isValidAdminPasswordHash('scrypt$0123456789abcdef0123456789abcdef$abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789'),
    false
  );
  // Weak cost factor N < 16384 must fail validation
  assert.equal(
    isValidAdminPasswordHash('scrypt$N=1024,r=8,p=1$0123456789abcdef0123456789abcdef$abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789'),
    false
  );
  assert.equal(isValidAdminPasswordHash(''), false);
});

test('buildContentSecurityPolicy generates strict CSP directives with optional Supabase origin', () => {
  const prodCsp = buildContentSecurityPolicy({
    isDevelopment: false,
    supabaseUrl: 'https://bionexa-prod.supabase.co',
  });
  assert.ok(prodCsp.includes("default-src 'self'"));
  assert.ok(prodCsp.includes("object-src 'none'"));
  assert.ok(prodCsp.includes("frame-ancestors 'self'"));
  assert.ok(prodCsp.includes("worker-src 'self'"));
  assert.ok(prodCsp.includes("manifest-src 'self'"));
  assert.ok(prodCsp.includes("frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com"));
  assert.ok(prodCsp.includes('https://bionexa-prod.supabase.co'));
  assert.ok(!prodCsp.includes("'unsafe-eval'"));
  assert.ok(!prodCsp.includes('aistudio.google.com'));

  const devCsp = buildContentSecurityPolicy({ isDevelopment: true });
  assert.ok(devCsp.includes("'unsafe-eval'"));
  assert.ok(devCsp.includes('ws:'));
  assert.ok(devCsp.includes("worker-src 'self'"));
  assert.ok(devCsp.includes("manifest-src 'self'"));
  assert.ok(devCsp.includes('https://aistudio.google.com'));
});
