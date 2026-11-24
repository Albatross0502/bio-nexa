import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  parseAndValidateImageDataUrl,
  storeUploadedImage,
} from './mediaStorage.js';

// Valid 1x1 transparent PNG
const VALID_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const VALID_PNG_DATA_URL = `data:image/png;base64,${VALID_PNG_BASE64}`;

test('parseAndValidateImageDataUrl accepts valid PNG and rejects spoofed non-image magic bytes', () => {
  const valid = parseAndValidateImageDataUrl(VALID_PNG_DATA_URL, '../../evil banner!.png', 'workshop');
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.ext, 'png');
    assert.equal(valid.mimeType, 'image/png');
    assert.ok(!valid.storedName.includes('..'));
    assert.ok(valid.storedName.endsWith('.png'));
  }

  // Spoofed HTML payload pretending to be PNG
  const spoofedBase64 = Buffer.from('<script>alert(1)</script>', 'utf8').toString('base64');
  const spoofed = parseAndValidateImageDataUrl(`data:image/png;base64,${spoofedBase64}`, 'fake.png', 'workshop');
  assert.equal(spoofed.valid, false);

  // Unsupported SVG format rejected
  const svg = parseAndValidateImageDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', 'icon.svg', 'course');
  assert.equal(svg.valid, false);
});

test('storeUploadedImage falls back to local uploads directory when Supabase credentials are absent', async () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bionexa-media-'));
  try {
    const result = await storeUploadedImage({
      dataUrl: VALID_PNG_DATA_URL,
      filename: 'crispr-banner.png',
      folder: 'workshops',
      localUploadsRoot: tempRoot,
      env: {},
    });

    assert.equal(result.storage, 'local');
    assert.match(result.imageUrl, /^\/uploads\/workshops\/crispr-banner-\d+-[a-f0-9]+\.png$/);
    const expectedPath = path.join(tempRoot, result.objectPath);
    assert.equal(fs.existsSync(expectedPath), true);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('storeUploadedImage uploads to Supabase Storage REST API when SUPABASE_URL and service role key are configured', async () => {
  let capturedUrl = '';
  let capturedAuth = '';
  let capturedContentType = '';

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = typeof input === 'string' ? input : input.toString();
    const headers = new Headers(init?.headers);
    capturedAuth = headers.get('authorization') || '';
    capturedContentType = headers.get('content-type') || '';
    return new Response(JSON.stringify({ Key: 'bionexa-media/courses/test.png' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const result = await storeUploadedImage({
    dataUrl: VALID_PNG_DATA_URL,
    filename: 'genomics-course.png',
    folder: 'courses',
    env: {
      SUPABASE_URL: 'https://demo-bionexa.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-test-key-1234567890',
      SUPABASE_STORAGE_BUCKET: 'bionexa-assets',
    },
    fetchImpl: mockFetch,
  });

  assert.equal(result.storage, 'supabase');
  assert.ok(capturedUrl.startsWith('https://demo-bionexa.supabase.co/storage/v1/object/bionexa-assets/courses/'));
  assert.equal(capturedAuth, 'Bearer service-role-test-key-1234567890');
  assert.equal(capturedContentType, 'image/png');
  assert.ok(result.imageUrl.startsWith('https://demo-bionexa.supabase.co/storage/v1/object/public/bionexa-assets/courses/'));
});
