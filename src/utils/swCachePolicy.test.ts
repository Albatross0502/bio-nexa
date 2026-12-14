import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySwRequest,
  getManagedCacheNames,
  shouldDeleteCacheOnActivate,
  SW_PRECACHE_NAME,
  SW_STATIC_CACHE_NAME,
  SW_MEDIA_CACHE_NAME,
} from './swCachePolicy';

const ORIGIN = 'https://bio-inexa-0.netlify.app';

test('never caches backend API, Netlify Functions, Supabase, or non-GET requests', () => {
  const blockedUrls = [
    `${ORIGIN}/api/jobs`,
    `${ORIGIN}/api/student/me`,
    `${ORIGIN}/api/student/login`,
    `${ORIGIN}/api/company/profile`,
    `${ORIGIN}/api/admin/audit-logs`,
    `${ORIGIN}/.netlify/functions/jobs`,
    `${ORIGIN}/.netlify/functions/student-auth`,
    'https://demo-project.supabase.co/rest/v1/opportunities',
    'https://demo-project.supabase.co/auth/v1/token',
    'https://script.google.com/macros/s/abc/exec',
  ];

  for (const url of blockedUrls) {
    assert.equal(
      classifySwRequest({ url, origin: ORIGIN, method: 'GET' }),
      'network-only',
      `Expected network-only for ${url}`
    );
  }

  // Non-GET and Authorization-bearing requests must always be network-only
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/assets/app-123.js`, origin: ORIGIN, method: 'POST' }),
    'network-only'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/assets/app-123.js`,
      origin: ORIGIN,
      method: 'GET',
      hasAuthHeader: true,
    }),
    'network-only'
  );
});

test('never caches SW script itself or large PDFs/CSVs/research files', () => {
  const excluded = [
    `${ORIGIN}/sw.js`,
    `${ORIGIN}/dev-sw.js`,
    `${ORIGIN}/registerSW.js`,
    `${ORIGIN}/research/India_Biotechnology_Industry_Employment_Research_Master_Directory.pdf`,
    `${ORIGIN}/research/json/employers.json`,
    `${ORIGIN}/research/csv/employers.csv`,
    `${ORIGIN}/assets/aistudio/All_Biotechnology_Internships_India_and_Abroad_2027_a1889b88.pdf`,
    `${ORIGIN}/uploads/banner.png`,
  ];

  for (const url of excluded) {
    assert.equal(
      classifySwRequest({ url, origin: ORIGIN, method: 'GET' }),
      'network-only',
      `Expected network-only for ${url}`
    );
  }
});

test('separates public HTML navigations from sensitive account/admin navigations', () => {
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/`, origin: ORIGIN, method: 'GET', mode: 'navigate' }),
    'network-first-navigation'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/jobs`, origin: ORIGIN, method: 'GET', mode: 'navigate' }),
    'network-first-navigation'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/admin`, origin: ORIGIN, method: 'GET', mode: 'navigate' }),
    'sensitive-navigation'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/dashboard/student`,
      origin: ORIGIN,
      method: 'GET',
      mode: 'navigate',
    }),
    'sensitive-navigation'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/company/login`,
      origin: ORIGIN,
      method: 'GET',
      mode: 'navigate',
    }),
    'sensitive-navigation'
  );
});

test('uses cache-first for content-hashed static JS/CSS/font assets and SWR for brand media', () => {
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/assets/vendor-react-AbC123.js`,
      origin: ORIGIN,
      method: 'GET',
      destination: 'script',
    }),
    'cache-first-static'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/assets/index-XyZ987.css`,
      origin: ORIGIN,
      method: 'GET',
      destination: 'style',
    }),
    'cache-first-static'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/assets/plus-jakarta-sans-latin-400.woff2`,
      origin: ORIGIN,
      method: 'GET',
      destination: 'font',
    }),
    'cache-first-static'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/pwa-192x192.png`,
      origin: ORIGIN,
      method: 'GET',
      destination: 'image',
    }),
    'stale-while-revalidate-media'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/assets/img/logo-brand.webp`,
      origin: ORIGIN,
      method: 'GET',
      destination: 'image',
    }),
    'stale-while-revalidate-media'
  );
});

test('cache cleanup preserves current versioned caches and removes outdated caches', () => {
  const managed = getManagedCacheNames();
  assert.deepEqual(managed, [SW_PRECACHE_NAME, SW_STATIC_CACHE_NAME, SW_MEDIA_CACHE_NAME]);
  for (const name of managed) {
    assert.equal(shouldDeleteCacheOnActivate(name), false);
  }
  assert.equal(shouldDeleteCacheOnActivate('bio-inexa-precache-v0'), true);
  assert.equal(shouldDeleteCacheOnActivate('bio-inexa-static-old'), true);
  assert.equal(shouldDeleteCacheOnActivate('workbox-precache-v2-https://bio-inexa-0.netlify.app/'), true);
  assert.equal(shouldDeleteCacheOnActivate('unrelated-user-cache'), false);
});
