/**
 * BIO-INEXA Production Media Storage Adapter
 *
 * Replaces ephemeral local-only image uploads in serverless production by uploading
 * verified workshop/course banner images to Supabase Storage when SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY are configured, while falling back cleanly to local
 * public/uploads/<folder>/ during local Express development.
 *
 * Security controls:
 * - Strict allowlist of image MIME types (png, jpeg, jpg, webp, gif)
 * - Binary magic-byte signature verification (blocks spoofed non-image base64 payloads)
 * - 5 MB maximum decoded size enforcement
 * - Path traversal safe filename sanitization
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type MediaFolder = 'workshops' | 'courses';

export interface ValidatedImagePayload {
  valid: true;
  ext: 'png' | 'jpg' | 'webp' | 'gif';
  mimeType: string;
  buffer: Buffer;
  storedName: string;
}

export interface InvalidImagePayload {
  valid: false;
  error: string;
}

export type ImageValidationResult = ValidatedImagePayload | InvalidImagePayload;

export interface StoredImageResult {
  imageUrl: string;
  storage: 'supabase' | 'local';
  objectPath: string;
  sizeBytes: number;
  mimeType: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function matchesImageMagicBytes(buffer: Buffer, ext: 'png' | 'jpg' | 'webp' | 'gif'): boolean {
  if (buffer.length < 4) return false;
  switch (ext) {
    case 'png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case 'jpg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'gif':
      return (
        buffer.length >= 6 &&
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
      );
    case 'webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    default:
      return false;
  }
}

export function parseAndValidateImageDataUrl(
  dataUrl: unknown,
  filename: unknown,
  fallbackPrefix: string
): ImageValidationResult {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
    return { valid: false, error: 'Image data is required.' };
  }

  const match = dataUrl.trim().match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    return {
      valid: false,
      error: 'Unsupported image format. Please upload PNG, JPG, WEBP, or GIF.',
    };
  }

  const rawType = match[1].toLowerCase();
  const ext = (rawType === 'jpeg' ? 'jpg' : rawType) as 'png' | 'jpg' | 'webp' | 'gif';
  const mimeType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
  const cleanBase64 = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  if (buffer.length === 0) {
    return { valid: false, error: 'Uploaded image file is empty.' };
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'Image must be 5 MB or smaller.' };
  }
  if (!matchesImageMagicBytes(buffer, ext)) {
    return {
      valid: false,
      error: 'Image binary signature does not match the declared image format.',
    };
  }

  const rawName = typeof filename === 'string' ? filename.trim() : '';
  const safeBase =
    rawName
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || fallbackPrefix;

  const storedName = `${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
  return {
    valid: true,
    ext,
    mimeType,
    buffer,
    storedName,
  };
}

export async function storeUploadedImage(options: {
  dataUrl: unknown;
  filename?: unknown;
  folder: MediaFolder;
  localUploadsRoot?: string;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
}): Promise<StoredImageResult> {
  const env = options.env || process.env;
  const fallbackPrefix = options.folder === 'workshops' ? 'workshop' : 'course';
  const parsed = parseAndValidateImageDataUrl(options.dataUrl, options.filename, fallbackPrefix);
  if (parsed.valid === false) {
    throw new Error(parsed.error);
  }

  const supabaseUrl = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (env.SUPABASE_STORAGE_BUCKET || 'bionexa-media').trim().replace(/^\/+|\/+$/g, '') || 'bionexa-media';
  const objectPath = `${options.folder}/${parsed.storedName}`;

  if (supabaseUrl && serviceRoleKey) {
    const fetchFn = options.fetchImpl || fetch;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`;
    const response = await fetchFn(uploadEndpoint, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': parsed.mimeType,
        'x-upsert': 'false',
      },
      body: new Uint8Array(parsed.buffer),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Supabase Storage upload failed (${response.status}): ${detail.slice(0, 200) || response.statusText}`
      );
    }

    return {
      imageUrl: `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`,
      storage: 'supabase',
      objectPath,
      sizeBytes: parsed.buffer.length,
      mimeType: parsed.mimeType,
    };
  }

  const uploadsRoot = options.localUploadsRoot || path.resolve(process.cwd(), 'public', 'uploads');
  const folderDir = path.resolve(uploadsRoot, options.folder);
  if (!fs.existsSync(folderDir)) {
    fs.mkdirSync(folderDir, { recursive: true });
  }
  const targetFile = path.resolve(folderDir, parsed.storedName);
  if (!targetFile.startsWith(folderDir + path.sep)) {
    throw new Error('Resolved upload path escaped target directory.');
  }
  fs.writeFileSync(targetFile, parsed.buffer);

  return {
    imageUrl: `/uploads/${objectPath}`,
    storage: 'local',
    objectPath,
    sizeBytes: parsed.buffer.length,
    mimeType: parsed.mimeType,
  };
}
