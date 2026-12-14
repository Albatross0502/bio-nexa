/**
 * BIO-INEXA Production Environment Auditor & Content-Security-Policy Builder
 *
 * Pure, side-effect-free validation utility used by `npm run verify:env` and
 * security middleware to verify production deployment readiness without ever
 * exposing secret values.
 */

export type EnvCheckSeverity = 'pass' | 'warn' | 'fail';

export interface EnvAuditItem {
  key: string;
  category: 'database' | 'admin_auth' | 'email' | 'security' | 'integrations' | 'storage';
  severity: EnvCheckSeverity;
  message: string;
}

export interface ProductionEnvAuditReport {
  readyForProduction: boolean;
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
  items: EnvAuditItem[];
}

/**
 * Validates versioned RFC 7914 scrypt hashes produced by hashPassword() and
 * scripts/admin-password-reset.ts: scrypt$N=32768,r=8,p=1$<saltHex>$<keyHex>.
 */
export function isValidAdminPasswordHash(value: string): boolean {
  const trimmed = (value || '').trim();
  if (!trimmed.startsWith('scrypt$')) return false;
  const parts = trimmed.split('$');
  if (parts.length !== 4) return false;
  const [, paramStr, saltHex, keyHex] = parts;
  if (!/^[a-f0-9]{16,}$/i.test(saltHex) || !/^[a-f0-9]{64,}$/i.test(keyHex)) {
    return false;
  }
  const params: Record<string, number> = {};
  for (const pair of paramStr.split(',')) {
    const [k, v] = pair.split('=');
    if (!k || !v || !/^\d+$/.test(v)) return false;
    params[k] = Number(v);
  }
  const { N, r, p } = params;
  return (
    Number.isInteger(N) &&
    Number.isInteger(r) &&
    Number.isInteger(p) &&
    N >= 16384 &&
    r >= 8 &&
    p >= 1
  );
}

export function buildContentSecurityPolicy(options?: {
  isDevelopment?: boolean;
  supabaseUrl?: string;
}): string {
  const isDev = Boolean(options?.isDevelopment);
  const connectSources = new Set<string>([
    "'self'",
    'https://script.google.com',
    'https://script.googleusercontent.com',
  ]);
  if (isDev) {
    connectSources.add('ws:');
    connectSources.add('wss:');
  }
  const imgSources = new Set<string>(["'self'", 'data:', 'blob:', 'https:']);

  const supabaseUrl = (options?.supabaseUrl || '').trim();
  if (supabaseUrl) {
    try {
      const origin = new URL(supabaseUrl).origin;
      connectSources.add(origin);
      imgSources.add(origin);
    } catch {
      // ignore malformed URL
    }
  }

  const scriptSrc = isDev ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
  const frameAncestors = isDev
    ? "'self' https://aistudio.google.com https://*.aistudio.google.com https://*.google.com https://*.googleusercontent.com https://*.usercontent.goog https://*.run.app"
    : "'self'";
  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `img-src ${Array.from(imgSources).join(' ')}`,
    `connect-src ${Array.from(connectSources).join(' ')}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
    `frame-ancestors ${frameAncestors}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  return directives.join('; ');
}

function isHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function auditProductionEnvironment(
  env: Record<string, string | undefined>
): ProductionEnvAuditReport {
  const items: EnvAuditItem[] = [];

  // 1. Database (Supabase)
  const supabaseUrl = (env.SUPABASE_URL || '').trim();
  const serviceRoleKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseUrl) {
    items.push({
      key: 'SUPABASE_URL',
      category: 'database',
      severity: 'fail',
      message: 'Missing SUPABASE_URL. Required for persistent production PostgreSQL storage.',
    });
  } else if (!isHttpsUrl(supabaseUrl)) {
    items.push({
      key: 'SUPABASE_URL',
      category: 'database',
      severity: 'fail',
      message: 'SUPABASE_URL must be a valid HTTPS URL.',
    });
  } else {
    items.push({
      key: 'SUPABASE_URL',
      category: 'database',
      severity: 'pass',
      message: 'Valid HTTPS Supabase project URL configured.',
    });
  }

  if (!serviceRoleKey || serviceRoleKey.length < 24) {
    items.push({
      key: 'SUPABASE_SERVICE_ROLE_KEY',
      category: 'database',
      severity: 'fail',
      message: 'Missing or too short SUPABASE_SERVICE_ROLE_KEY (server-side only).',
    });
  } else {
    items.push({
      key: 'SUPABASE_SERVICE_ROLE_KEY',
      category: 'database',
      severity: 'pass',
      message: 'Server-side Supabase service role key is set.',
    });
  }

  // 2. Administrator Authentication
  const adminUsername = (env.ADMIN_USERNAME || '').trim();
  const adminPasswordHash = (env.ADMIN_PASSWORD_HASH || '').trim();
  const adminPassword = (env.ADMIN_PASSWORD || '').trim();
  const adminSessionSecret = (env.ADMIN_SESSION_SECRET || '').trim();
  const adminTotpSecret = (env.ADMIN_TOTP_SECRET || '').trim();

  if (!adminUsername) {
    items.push({
      key: 'ADMIN_USERNAME',
      category: 'admin_auth',
      severity: 'fail',
      message: 'Missing ADMIN_USERNAME. Administrator login will be locked until configured.',
    });
  } else {
    items.push({
      key: 'ADMIN_USERNAME',
      category: 'admin_auth',
      severity: 'pass',
      message: 'Administrator username configured.',
    });
  }

  if (adminPasswordHash) {
    if (isValidAdminPasswordHash(adminPasswordHash)) {
      items.push({
        key: 'ADMIN_PASSWORD_HASH',
        category: 'admin_auth',
        severity: 'pass',
        message: 'Salted versioned scrypt ADMIN_PASSWORD_HASH configured (recommended).',
      });
    } else {
      items.push({
        key: 'ADMIN_PASSWORD_HASH',
        category: 'admin_auth',
        severity: 'fail',
        message:
          'ADMIN_PASSWORD_HASH is not in valid versioned scrypt$N=<N>,r=<r>,p=<p>$<saltHex>$<keyHex> format (N>=16384, r>=8, p>=1). Generate one via scripts/admin-password-reset.ts.',
      });
    }
  } else if (adminPassword) {
    items.push({
      key: 'ADMIN_PASSWORD_HASH',
      category: 'admin_auth',
      severity: adminPassword.length >= 12 ? 'warn' : 'fail',
      message:
        adminPassword.length >= 12
          ? 'Plaintext ADMIN_PASSWORD is set; replace with salted scrypt ADMIN_PASSWORD_HASH before launch.'
          : 'ADMIN_PASSWORD is shorter than 12 characters; generate a strong scrypt ADMIN_PASSWORD_HASH.',
    });
  } else {
    items.push({
      key: 'ADMIN_PASSWORD_HASH',
      category: 'admin_auth',
      severity: 'fail',
      message: 'Missing ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD).',
    });
  }

  if (!adminSessionSecret || adminSessionSecret.length < 32) {
    items.push({
      key: 'ADMIN_SESSION_SECRET',
      category: 'admin_auth',
      severity: 'fail',
      message: 'ADMIN_SESSION_SECRET must be at least 32 random characters.',
    });
  } else {
    items.push({
      key: 'ADMIN_SESSION_SECRET',
      category: 'admin_auth',
      severity: 'pass',
      message: 'Strong ADMIN_SESSION_SECRET configured (>= 32 chars).',
    });
  }

  if (!adminTotpSecret) {
    items.push({
      key: 'ADMIN_TOTP_SECRET',
      category: 'admin_auth',
      severity: 'warn',
      message: 'ADMIN_TOTP_SECRET not set. Recommended to enable MFA/TOTP for admin logins.',
    });
  } else {
    items.push({
      key: 'ADMIN_TOTP_SECRET',
      category: 'admin_auth',
      severity: 'pass',
      message: 'Admin TOTP MFA secret configured.',
    });
  }

  // 3. Transactional Email Provider (Phase 18)
  const emailProvider = (env.EMAIL_PROVIDER || 'resend').trim().toLowerCase();
  const resendKey = (env.RESEND_API_KEY || '').trim();
  const postmarkToken = (env.POSTMARK_SERVER_TOKEN || '').trim();
  const unsubscribeSecret = (env.EMAIL_UNSUBSCRIBE_SECRET || '').trim();

  const hasEmailKey =
    (emailProvider === 'resend' && Boolean(resendKey)) ||
    (emailProvider === 'postmark' && Boolean(postmarkToken));

  if (!hasEmailKey) {
    items.push({
      key: emailProvider === 'postmark' ? 'POSTMARK_SERVER_TOKEN' : 'RESEND_API_KEY',
      category: 'email',
      severity: 'fail',
      message: `Transactional email provider '${emailProvider}' API key is missing.`,
    });
  } else {
    items.push({
      key: emailProvider === 'postmark' ? 'POSTMARK_SERVER_TOKEN' : 'RESEND_API_KEY',
      category: 'email',
      severity: 'pass',
      message: `Transactional email provider '${emailProvider}' credentials configured.`,
    });
  }

  if (!unsubscribeSecret || unsubscribeSecret.length < 24) {
    items.push({
      key: 'EMAIL_UNSUBSCRIBE_SECRET',
      category: 'email',
      severity: 'fail',
      message: 'EMAIL_UNSUBSCRIBE_SECRET must be at least 24 random characters for HMAC token signing.',
    });
  } else {
    items.push({
      key: 'EMAIL_UNSUBSCRIBE_SECRET',
      category: 'email',
      severity: 'pass',
      message: 'Strong EMAIL_UNSUBSCRIBE_SECRET configured.',
    });
  }

  // 4. Origin & CORS Security
  const appBaseUrl = (env.APP_BASE_URL || env.URL || '').trim();
  const corsOrigins = (env.CORS_ALLOWED_ORIGINS || '').trim();

  if (!appBaseUrl || !isHttpsUrl(appBaseUrl)) {
    items.push({
      key: 'APP_BASE_URL',
      category: 'security',
      severity: 'fail',
      message: 'APP_BASE_URL (or Netlify URL) must be a valid HTTPS production origin.',
    });
  } else {
    items.push({
      key: 'APP_BASE_URL',
      category: 'security',
      severity: 'pass',
      message: 'HTTPS APP_BASE_URL configured.',
    });
  }

  if (corsOrigins.split(',').some((o) => o.trim() === '*')) {
    items.push({
      key: 'CORS_ALLOWED_ORIGINS',
      category: 'security',
      severity: 'fail',
      message: 'CORS_ALLOWED_ORIGINS must never contain wildcard "*" with credentialed cookies.',
    });
  } else {
    items.push({
      key: 'CORS_ALLOWED_ORIGINS',
      category: 'security',
      severity: 'pass',
      message: corsOrigins
        ? 'Explicit CORS allowlist configured without wildcards.'
        : 'Using default strict BIO-INEXA CORS allowlist.',
    });
  }

  // 5. Persistent Media Storage
  const storageBucket = (env.SUPABASE_STORAGE_BUCKET || '').trim();
  items.push({
    key: 'SUPABASE_STORAGE_BUCKET',
    category: 'storage',
    severity: storageBucket ? 'pass' : 'warn',
    message: storageBucket
      ? `Supabase Storage bucket '${storageBucket}' configured for persistent uploads.`
      : "SUPABASE_STORAGE_BUCKET not explicitly set; will default to 'bionexa-media' when Supabase credentials are active.",
  });

  // 6. Optional External Feeds (Google Sheets / Adzuna)
  const hasGoogleSheets = Boolean(
    (env.GOOGLE_SHEETS_CSV_URL || '').trim() ||
      (env.GOOGLE_SHEETS_SPREADSHEET_ID || '').trim() ||
      (env.GOOGLE_SHEETS_WEBAPP_URL || '').trim()
  );
  items.push({
    key: 'GOOGLE_SHEETS_*',
    category: 'integrations',
    severity: hasGoogleSheets ? 'pass' : 'warn',
    message: hasGoogleSheets
      ? 'Google Sheets synchronization source configured.'
      : 'Google Sheets sync variables not set; scheduled sheet ingestion will remain idle until configured.',
  });

  const hasAdzuna = Boolean((env.ADZUNA_APP_ID || '').trim() && (env.ADZUNA_APP_KEY || '').trim());
  items.push({
    key: 'ADZUNA_APP_ID / ADZUNA_APP_KEY',
    category: 'integrations',
    severity: hasAdzuna ? 'pass' : 'warn',
    message: hasAdzuna
      ? 'Adzuna external job feed credentials configured.'
      : 'Adzuna credentials not set; optional external job feed will remain disabled.',
  });

  const summary = {
    pass: items.filter((i) => i.severity === 'pass').length,
    warn: items.filter((i) => i.severity === 'warn').length,
    fail: items.filter((i) => i.severity === 'fail').length,
  };

  return {
    readyForProduction: summary.fail === 0,
    summary,
    items,
  };
}
