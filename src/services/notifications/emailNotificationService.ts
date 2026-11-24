/**
 * BIO-INEXA Phase 18 — Transactional Email & Notification Service
 *
 * Server-side transactional email architecture supporting:
 * - Resend (primary REST provider, https://api.resend.com/emails)
 * - Postmark (secondary REST provider, https://api.postmarkapp.com/email)
 *
 * Strict Operational Guarantees:
 * 1. Credentials are read exclusively from server-side environment variables (NEVER exposed to clients).
 * 2. Honest delivery reporting: when no provider API key is configured, records `not_configured`
 *    and returns `delivered: false` — NEVER displays fake delivery confirmations.
 * 3. Every trigger is legitimate and validated; optional communications honor signed unsubscribe controls.
 * 4. Deduplication (`dedupeKey`) prevents duplicate emails and duplicate in-app notifications.
 * 5. Delivery failures are retried conservatively on transient 429/5xx/network errors and logged cleanly.
 */

import crypto from 'node:crypto';

export type EmailProviderName = 'resend' | 'postmark' | 'none';

export type EmailDeliveryStatus =
  | 'sent'
  | 'failed'
  | 'not_configured'
  | 'suppressed_unsubscribed'
  | 'deduplicated';

export type EmailCategory = 'transactional' | 'optional';

export type EmailEventType =
  | 'email_verification'
  | 'password_reset'
  | 'registration_confirmation'
  | 'opportunity_submission'
  | 'admin_alert'
  | 'approval_notice'
  | 'rejection_notice'
  | 'workshop_notification'
  | 'course_notification'
  | 'application_update'
  | 'newsletter_confirmation';

export type EmailRecipientRole = 'student' | 'company' | 'admin' | 'public';

export type UnsubscribeScope =
  | 'all_optional'
  | 'opportunities'
  | 'workshops'
  | 'courses'
  | 'newsletter';

export interface EmailNotificationLogRecord {
  id: string;
  dedupeKey: string | null;
  eventType: EmailEventType;
  category: EmailCategory;
  recipientEmail: string;
  recipientRole: EmailRecipientRole;
  recipientUserId: string;
  subject: string;
  provider: EmailProviderName;
  status: EmailDeliveryStatus;
  providerMessageId: string;
  errorMessage: string;
  attemptCount: number;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  sentAt: string | null;
}

export interface EmailPreferencesRecord {
  email: string;
  userRole: EmailRecipientRole;
  userId: string;
  optionalOpportunityAlerts: boolean;
  optionalWorkshopUpdates: boolean;
  optionalCourseUpdates: boolean;
  optionalNewsletter: boolean;
  unsubscribedAllOptional: boolean;
  updatedAt: string;
}

export interface EmailProviderConfig {
  provider: EmailProviderName;
  configured: boolean;
  apiKey: string;
  fromAddress: string;
  replyTo: string;
  adminNotificationEmail: string;
  appBaseUrl: string;
  unsubscribeSecret: string;
}

export interface PublicEmailProviderStatus {
  provider: EmailProviderName;
  configured: boolean;
  fromAddress: string;
  replyTo: string;
  adminNotificationConfigured: boolean;
  appBaseUrl: string;
  honestNotice: string;
}

export interface EmailDeliverySummary {
  delivered: boolean;
  status: EmailDeliveryStatus;
  provider: EmailProviderName;
  logId: string;
  providerMessageId?: string;
  errorMessage?: string;
  userFacingMessage: string;
}

export interface EmailPersistenceAdapter {
  findEmailLogByDedupeKey(dedupeKey: string): Promise<EmailNotificationLogRecord | null> | EmailNotificationLogRecord | null;
  createEmailNotificationLog(input: {
    dedupeKey?: string | null;
    eventType: EmailEventType;
    category: EmailCategory;
    recipientEmail: string;
    recipientRole: EmailRecipientRole;
    recipientUserId?: string;
    subject: string;
    provider: EmailProviderName;
    status: EmailDeliveryStatus;
    providerMessageId?: string;
    errorMessage?: string;
    attemptCount?: number;
    metadata?: Record<string, unknown>;
    sentAt?: string | null;
  }): Promise<EmailNotificationLogRecord> | EmailNotificationLogRecord;
  updateEmailNotificationLog(
    id: string,
    patch: {
      provider?: EmailProviderName;
      status?: EmailDeliveryStatus;
      providerMessageId?: string;
      errorMessage?: string;
      attemptCount?: number;
      sentAt?: string | null;
    }
  ): Promise<EmailNotificationLogRecord | null> | EmailNotificationLogRecord | null;
  getEmailPreferences(email: string): Promise<EmailPreferencesRecord | null> | EmailPreferencesRecord | null;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeNotificationEmail(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function isValidNotificationEmail(raw: string): boolean {
  const clean = normalizeNotificationEmail(raw);
  return clean.length >= 5 && clean.length <= 254 && SIMPLE_EMAIL_REGEX.test(clean);
}

export function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getEmailProviderConfig(
  env: Record<string, string | undefined> = process.env
): EmailProviderConfig {
  const requested = String(env.EMAIL_PROVIDER || 'resend').trim().toLowerCase();
  const resendKey = String(env.RESEND_API_KEY || '').trim();
  const postmarkKey = String(env.POSTMARK_SERVER_TOKEN || '').trim();

  let provider: EmailProviderName = 'none';
  let apiKey = '';

  if (requested === 'postmark' && postmarkKey) {
    provider = 'postmark';
    apiKey = postmarkKey;
  } else if (resendKey) {
    provider = 'resend';
    apiKey = resendKey;
  } else if (postmarkKey) {
    provider = 'postmark';
    apiKey = postmarkKey;
  }

  const fromAddress =
    String(env.EMAIL_FROM_ADDRESS || '').trim() || 'BIO-INEXA <no-reply@bio-inexa.org>';
  const replyTo = String(env.EMAIL_REPLY_TO || '').trim() || 'council@bio-inexa.org';
  const adminNotificationEmail = normalizeNotificationEmail(env.ADMIN_NOTIFICATION_EMAIL || '');
  const appBaseUrl = (
    String(env.APP_BASE_URL || env.URL || '').trim() || 'https://bio-inexa-0.netlify.app'
  ).replace(/\/+$/, '');
  const unsubscribeSecret =
    String(env.EMAIL_UNSUBSCRIBE_SECRET || '').trim() ||
    String(env.ADMIN_SESSION_SECRET || '').trim() ||
    'bionexa-dev-unsubscribe-secret-rotate-in-prod';

  return {
    provider,
    configured: Boolean(provider !== 'none' && apiKey),
    apiKey,
    fromAddress,
    replyTo,
    adminNotificationEmail: isValidNotificationEmail(adminNotificationEmail)
      ? adminNotificationEmail
      : '',
    appBaseUrl,
    unsubscribeSecret,
  };
}

export function getPublicEmailProviderStatus(
  env: Record<string, string | undefined> = process.env
): PublicEmailProviderStatus {
  const cfg = getEmailProviderConfig(env);
  return {
    provider: cfg.provider,
    configured: cfg.configured,
    fromAddress: cfg.fromAddress,
    replyTo: cfg.replyTo,
    adminNotificationConfigured: Boolean(cfg.adminNotificationEmail),
    appBaseUrl: cfg.appBaseUrl,
    honestNotice: cfg.configured
      ? `Transactional email delivery is active via ${cfg.provider === 'resend' ? 'Resend' : 'Postmark'} (server-side credentials).`
      : 'No server-side transactional email API key (RESEND_API_KEY or POSTMARK_SERVER_TOKEN) is configured yet. Events are logged truthfully as "not_configured" and no fake delivery confirmation is displayed.',
  };
}

export function createUnsubscribeToken(
  email: string,
  scope: UnsubscribeScope = 'all_optional',
  secret?: string
): string {
  const cleanEmail = normalizeNotificationEmail(email);
  const signingKey = secret || getEmailProviderConfig().unsubscribeSecret;
  const payload = Buffer.from(
    JSON.stringify({ email: cleanEmail, scope, v: 1 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', signingKey).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(
  token: string,
  secret?: string
): { valid: boolean; email?: string; scope?: UnsubscribeScope; error?: string } {
  const raw = String(token || '').trim();
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0 || dotIdx === raw.length - 1) {
    return { valid: false, error: 'Malformed unsubscribe token.' };
  }
  const payloadB64 = raw.slice(0, dotIdx);
  const providedSig = raw.slice(dotIdx + 1);
  const signingKey = secret || getEmailProviderConfig().unsubscribeSecret;
  const expectedSig = crypto.createHmac('sha256', signingKey).update(payloadB64).digest('base64url');

  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { valid: false, error: 'Invalid or tampered unsubscribe token.' };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const email = normalizeNotificationEmail(parsed?.email || '');
    const allowedScopes: UnsubscribeScope[] = [
      'all_optional',
      'opportunities',
      'workshops',
      'courses',
      'newsletter',
    ];
    const scope: UnsubscribeScope = allowedScopes.includes(parsed?.scope)
      ? parsed.scope
      : 'all_optional';
    if (!isValidNotificationEmail(email)) {
      return { valid: false, error: 'Token does not contain a valid email address.' };
    }
    return { valid: true, email, scope };
  } catch {
    return { valid: false, error: 'Unable to parse unsubscribe token.' };
  }
}

export function buildUnsubscribeUrl(
  email: string,
  scope: UnsubscribeScope = 'all_optional',
  cfg: EmailProviderConfig = getEmailProviderConfig()
): string {
  const token = createUnsubscribeToken(email, scope, cfg.unsubscribeSecret);
  return `${cfg.appBaseUrl}/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function getDefaultEmailPreferences(
  email: string,
  userRole: EmailRecipientRole = 'public',
  userId: string = ''
): EmailPreferencesRecord {
  return {
    email: normalizeNotificationEmail(email),
    userRole,
    userId,
    optionalOpportunityAlerts: true,
    optionalWorkshopUpdates: true,
    optionalCourseUpdates: true,
    optionalNewsletter: true,
    unsubscribedAllOptional: false,
    updatedAt: new Date().toISOString(),
  };
}

export function isOptionalEmailAllowed(
  prefs: EmailPreferencesRecord | null,
  eventType: EmailEventType
): boolean {
  if (!prefs) return true;
  if (prefs.unsubscribedAllOptional) return false;
  switch (eventType) {
    case 'workshop_notification':
      return prefs.optionalWorkshopUpdates;
    case 'course_notification':
      return prefs.optionalCourseUpdates;
    case 'newsletter_confirmation':
      return prefs.optionalNewsletter;
    case 'application_update':
      return prefs.optionalOpportunityAlerts;
    default:
      return true;
  }
}

export function buildDedupeKey(parts: Array<string | number | undefined | null>): string {
  const normalized = parts
    .map((p) => String(p ?? '').trim().toLowerCase())
    .filter(Boolean)
    .join(':');
  return normalized.slice(0, 180);
}

export interface RenderedEmailTemplate {
  eventType: EmailEventType;
  category: EmailCategory;
  unsubscribeScope?: UnsubscribeScope;
  subject: string;
  html: string;
  text: string;
}

function wrapBioNexaEmailHtml(input: {
  heading: string;
  preheader: string;
  bodyParagraphs: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  codeBlock?: string;
  footerNote: string;
  unsubscribeUrl?: string;
}): string {
  const paragraphsHtml = input.bodyParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px;color:#334155;font-size:14px;line-height:1.65;">${escapeHtml(p)}</p>`
    )
    .join('');

  const ctaHtml =
    input.ctaLabel && input.ctaUrl
      ? `<p style="margin:22px 0;"><a href="${escapeHtml(input.ctaUrl)}" style="display:inline-block;background:#0B2A5B;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:10px;">${escapeHtml(input.ctaLabel)}</a></p>`
      : '';

  const codeHtml = input.codeBlock
    ? `<div style="margin:16px 0;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-family:monospace;font-size:13px;color:#0f172a;word-break:break-all;">${escapeHtml(input.codeBlock)}</div>`
    : '';

  const unsubHtml = input.unsubscribeUrl
    ? `<p style="margin:10px 0 0;font-size:11px;color:#64748b;">Optional communication: <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#0B2A5B;text-decoration:underline;">Manage preferences or unsubscribe</a>.</p>`
    : '';

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>${escapeHtml(input.heading)}</title></head>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(input.preheader)}</span>
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;border:1px solid #e2e8f0;overflow:hidden;">
      <tr>
        <td style="background:#0B2A5B;padding:20px 26px;">
          <div style="font-size:18px;font-weight:800;letter-spacing:0.5px;color:#ffffff;">BIO-INEXA</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">Biotechnology · Careers · Fellowships · Education</div>
        </td>
      </tr>
      <tr>
        <td style="padding:26px;">
          <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#0f172a;">${escapeHtml(input.heading)}</h1>
          ${paragraphsHtml}
          ${ctaHtml}
          ${codeHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:18px 26px;background:#f8fafc;border-top:1px solid #e2e8f0;">
          <p style="margin:0;font-size:12px;color:#64748b;line-height:1.5;">${escapeHtml(input.footerNote)}</p>
          ${unsubHtml}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderEmailVerificationTemplate(params: {
  recipientName: string;
  accountType: 'student' | 'company';
  verificationUrl: string;
  rawToken: string;
  expiresHours?: number;
}): RenderedEmailTemplate {
  const roleLabel = params.accountType === 'company' ? 'Employer / Organization' : 'Student';
  const hrs = params.expiresHours ?? 24;
  const subject = `Verify your BIO-INEXA ${roleLabel} email address`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    `Thank you for registering a ${roleLabel} account on BIO-INEXA. Please confirm your email address within ${hrs} hours using the secure link below.`,
    'If you did not create this account, you may safely ignore this message.',
  ];
  return {
    eventType: 'email_verification',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: `Verify Your ${roleLabel} Email`,
      preheader: `Confirm your BIO-INEXA ${roleLabel} email address.`,
      bodyParagraphs,
      ctaLabel: 'Verify Email Address',
      ctaUrl: params.verificationUrl,
      codeBlock: `Verification Link: ${params.verificationUrl}`,
      footerNote:
        'This is an essential security email triggered by your BIO-INEXA account registration.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nVerify here: ${params.verificationUrl}\nToken: ${params.rawToken}\n`,
  };
}

export function renderPasswordResetTemplate(params: {
  recipientName: string;
  accountType: 'student' | 'company' | 'admin';
  resetUrl: string;
  expiresMinutes?: number;
}): RenderedEmailTemplate {
  const roleLabel =
    params.accountType === 'company'
      ? 'Employer'
      : params.accountType === 'admin'
      ? 'Administrator'
      : 'Student';
  const mins = params.expiresMinutes ?? 30;
  const subject = `BIO-INEXA ${roleLabel} Password Reset Instructions`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    `A password reset was requested for your BIO-INEXA ${roleLabel} account. Use the one-time link below within ${mins} minutes to choose a new password.`,
    'If you did not request a password reset, no action is needed and your current password remains unchanged.',
  ];
  return {
    eventType: 'password_reset',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: `${roleLabel} Password Reset`,
      preheader: `Reset your BIO-INEXA ${roleLabel} account password.`,
      bodyParagraphs,
      ctaLabel: 'Reset Password',
      ctaUrl: params.resetUrl,
      codeBlock: `Reset Link: ${params.resetUrl}`,
      footerNote:
        'This is a strictly necessary security email triggered by a password reset request.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nReset here: ${params.resetUrl}\n`,
  };
}

export function renderRegistrationConfirmationTemplate(params: {
  recipientName: string;
  accountType: 'student' | 'company';
  dashboardUrl: string;
  organizationName?: string;
}): RenderedEmailTemplate {
  const isCompany = params.accountType === 'company';
  const subject = isCompany
    ? `BIO-INEXA Employer Email Verified — ${params.organizationName || 'Organization Account'}`
    : 'Welcome to BIO-INEXA — Your Student Email Is Verified';
  const bodyParagraphs = isCompany
    ? [
        `Hello ${params.recipientName},`,
        `Your work email for ${params.organizationName || 'your organization'} is now verified on BIO-INEXA.`,
        'Next step: submit your organization verification dossier from your Employer Dashboard so moderators can verify your organization and review your opportunity listings.',
      ]
    : [
        `Hello ${params.recipientName},`,
        'Your BIO-INEXA Student account email is verified. Your academic profile remains private by default.',
        'You can now save opportunities and internships across devices, track external redirects separately from portal applications, and manage optional notification preferences anytime.',
      ];
  return {
    eventType: 'registration_confirmation',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: isCompany ? 'Employer Email Confirmed' : 'Student Registration Confirmed',
      preheader: subject,
      bodyParagraphs,
      ctaLabel: isCompany ? 'Open Employer Dashboard' : 'Open Student Dashboard',
      ctaUrl: params.dashboardUrl,
      footerNote: 'Triggered by your completed email verification on BIO-INEXA.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nDashboard: ${params.dashboardUrl}\n`,
  };
}

export function renderOpportunitySubmissionTemplate(params: {
  recipientName: string;
  opportunityTitle: string;
  organization: string;
  opportunityType: string;
  dashboardUrl?: string;
}): RenderedEmailTemplate {
  const subject = `Submission Received (Pending Review): ${params.opportunityTitle}`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    `BIO-INEXA has received your ${params.opportunityType} submission "${params.opportunityTitle}" for ${params.organization}.`,
    'All submitted openings enter our Pending Review queue for source/URL verification before public publication. You will be notified once moderation is complete.',
  ];
  return {
    eventType: 'opportunity_submission',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: 'Opportunity Submission Received',
      preheader: `Pending moderation: ${params.opportunityTitle}`,
      bodyParagraphs,
      ctaLabel: params.dashboardUrl ? 'Track Submission Status' : undefined,
      ctaUrl: params.dashboardUrl,
      footerNote: 'Triggered by an opportunity submission to BIO-INEXA.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}${params.dashboardUrl ? `\n\nTrack here: ${params.dashboardUrl}` : ''}\n`,
  };
}

export function renderAdminAlertTemplate(params: {
  alertTitle: string;
  categoryLabel: string;
  summary: string;
  adminUrl: string;
}): RenderedEmailTemplate {
  const subject = `[BIO-INEXA Admin Alert] ${params.categoryLabel}: ${params.alertTitle}`;
  const bodyParagraphs = [
    'An item requiring BIO-INEXA administrator attention has been recorded:',
    params.summary,
  ];
  return {
    eventType: 'admin_alert',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: params.alertTitle,
      preheader: `${params.categoryLabel} requires admin review.`,
      bodyParagraphs,
      ctaLabel: 'Open Admin Dashboard',
      ctaUrl: params.adminUrl,
      footerNote: 'Server-generated BIO-INEXA moderation & compliance notification.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nAdmin Portal: ${params.adminUrl}\n`,
  };
}

export function renderApprovalOrRejectionTemplate(params: {
  decision: 'approved' | 'rejected' | 'suspended' | 'reinstated';
  recipientName: string;
  itemLabel: string;
  notes?: string;
  actionUrl?: string;
}): RenderedEmailTemplate {
  const isPositive = params.decision === 'approved' || params.decision === 'reinstated';
  const verbMap = {
    approved: 'Approved',
    rejected: 'Not Approved / Action Required',
    suspended: 'Suspended',
    reinstated: 'Reinstated',
  };
  const statusLabel = verbMap[params.decision];
  const subject = `BIO-INEXA Update (${statusLabel}): ${params.itemLabel}`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    `Status update for "${params.itemLabel}": ${statusLabel}.`,
    ...(params.notes ? [`Moderator / Review Notes: ${params.notes}`] : []),
    isPositive
      ? 'Your updated status is now reflected live on BIO-INEXA.'
      : 'You may review the notes above and address any requested corrections from your dashboard or contact council@bio-inexa.org.',
  ];
  return {
    eventType: isPositive ? 'approval_notice' : 'rejection_notice',
    category: 'transactional',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: `${params.itemLabel} — ${statusLabel}`,
      preheader: subject,
      bodyParagraphs,
      ctaLabel: params.actionUrl ? 'View Details on BIO-INEXA' : undefined,
      ctaUrl: params.actionUrl,
      footerNote: 'Triggered by an official moderation decision on BIO-INEXA.',
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}${params.actionUrl ? `\n\nView details: ${params.actionUrl}` : ''}\n`,
  };
}

export function renderWorkshopNotificationTemplate(params: {
  recipientName: string;
  workshopTitle: string;
  organizer: string;
  summary: string;
  workshopUrl: string;
  isOptional: boolean;
  unsubscribeUrl?: string;
}): RenderedEmailTemplate {
  const subject = `BIO-INEXA Workshop Update: ${params.workshopTitle}`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    params.summary,
    `Organizer: ${params.organizer}`,
  ];
  return {
    eventType: 'workshop_notification',
    category: params.isOptional ? 'optional' : 'transactional',
    unsubscribeScope: params.isOptional ? 'workshops' : undefined,
    subject,
    html: wrapBioNexaEmailHtml({
      heading: params.workshopTitle,
      preheader: params.summary,
      bodyParagraphs,
      ctaLabel: 'View Workshop',
      ctaUrl: params.workshopUrl,
      footerNote: params.isOptional
        ? 'You received this update because you saved this workshop on BIO-INEXA and opted in to workshop notifications.'
        : 'Triggered by your workshop submission or organizer status update on BIO-INEXA.',
      unsubscribeUrl: params.isOptional ? params.unsubscribeUrl : undefined,
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nView workshop: ${params.workshopUrl}${
      params.isOptional && params.unsubscribeUrl
        ? `\n\nUnsubscribe from optional workshop alerts: ${params.unsubscribeUrl}`
        : ''
    }\n`,
  };
}

export function renderCourseNotificationTemplate(params: {
  recipientName: string;
  courseTitle: string;
  providerName: string;
  summary: string;
  courseUrl: string;
  unsubscribeUrl: string;
}): RenderedEmailTemplate {
  const subject = `BIO-INEXA Course Update: ${params.courseTitle}`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    params.summary,
    `Course Provider: ${params.providerName}`,
  ];
  return {
    eventType: 'course_notification',
    category: 'optional',
    unsubscribeScope: 'courses',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: params.courseTitle,
      preheader: params.summary,
      bodyParagraphs,
      ctaLabel: 'View Course Details',
      ctaUrl: params.courseUrl,
      footerNote:
        'You received this optional update because you bookmarked this course on BIO-INEXA.',
      unsubscribeUrl: params.unsubscribeUrl,
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nCourse link: ${params.courseUrl}\n\nUnsubscribe from optional course updates: ${params.unsubscribeUrl}\n`,
  };
}

export function renderApplicationStatusUpdateTemplate(params: {
  recipientName: string;
  jobTitle: string;
  organization: string;
  newStatus: string;
  dashboardUrl: string;
  unsubscribeUrl: string;
}): RenderedEmailTemplate {
  const subject = `BIO-INEXA Portal Application Update: ${params.jobTitle} (${params.newStatus})`;
  const bodyParagraphs = [
    `Hello ${params.recipientName},`,
    `${params.organization} updated your BIO-INEXA portal application status for "${params.jobTitle}" to: ${params.newStatus}.`,
    'Sign in to your Student Dashboard to review your portal applications.',
  ];
  return {
    eventType: 'application_update',
    category: 'optional',
    unsubscribeScope: 'opportunities',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: 'Portal Application Status Updated',
      preheader: `${params.jobTitle} is now marked ${params.newStatus}.`,
      bodyParagraphs,
      ctaLabel: 'Open Student Dashboard',
      ctaUrl: params.dashboardUrl,
      footerNote: 'Triggered by an employer update to your BIO-INEXA portal application.',
      unsubscribeUrl: params.unsubscribeUrl,
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nDashboard: ${params.dashboardUrl}\n\nManage optional opportunity emails: ${params.unsubscribeUrl}\n`,
  };
}

export function renderNewsletterConfirmationTemplate(params: {
  email: string;
  unsubscribeUrl: string;
}): RenderedEmailTemplate {
  const subject = 'BIO-INEXA Dispatch — Newsletter Subscription Confirmed';
  const bodyParagraphs = [
    'Hello,',
    `Your email (${params.email}) is now subscribed to optional BIO-INEXA biotechnology opportunity and research dispatches.`,
    'You can unsubscribe in one click at any time using the link below.',
  ];
  return {
    eventType: 'newsletter_confirmation',
    category: 'optional',
    unsubscribeScope: 'newsletter',
    subject,
    html: wrapBioNexaEmailHtml({
      heading: 'Newsletter Subscription Confirmed',
      preheader: 'You subscribed to BIO-INEXA biotech career & research updates.',
      bodyParagraphs,
      footerNote: 'Triggered by your voluntary newsletter signup on BIO-INEXA.',
      unsubscribeUrl: params.unsubscribeUrl,
    }),
    text: `${subject}\n\n${bodyParagraphs.join('\n\n')}\n\nUnsubscribe anytime: ${params.unsubscribeUrl}\n`,
  };
}

export type FetchLike = (
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: string;
    signal?: AbortSignal;
  }
) => Promise<{
  ok: boolean;
  status: number;
  text: () => Promise<string>;
}>;

export interface DispatchEmailInput {
  recipientEmail: string;
  recipientRole: EmailRecipientRole;
  recipientUserId?: string;
  dedupeKey?: string | null;
  template: RenderedEmailTemplate;
  metadata?: Record<string, unknown>;
  unsubscribeUrl?: string;
  maxAttempts?: number;
  retryDelayMs?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: FetchLike;
}

async function sendViaResend(
  cfg: EmailProviderConfig,
  input: DispatchEmailInput,
  fetchImpl: FetchLike
): Promise<{ ok: boolean; status: number; messageId?: string; error?: string }> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${cfg.apiKey}`,
    'Content-Type': 'application/json',
  };
  if (input.dedupeKey) {
    headers['Idempotency-Key'] = input.dedupeKey.slice(0, 128);
  }
  const emailHeaders: Record<string, string> = {};
  if (input.template.category === 'optional' && input.unsubscribeUrl) {
    emailHeaders['List-Unsubscribe'] = `<${input.unsubscribeUrl}>`;
    emailHeaders['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: cfg.fromAddress,
        to: [normalizeNotificationEmail(input.recipientEmail)],
        reply_to: cfg.replyTo,
        subject: input.template.subject,
        html: input.template.html,
        text: input.template.text,
        ...(Object.keys(emailHeaders).length > 0 ? { headers: emailHeaders } : {}),
      }),
      signal: controller.signal,
    });
    const rawText = await res.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
    if (res.ok) {
      return { ok: true, status: res.status, messageId: String(parsed?.id || '') };
    }
    const errMsg = parsed?.message || parsed?.error || rawText.slice(0, 300) || `HTTP ${res.status}`;
    return { ok: false, status: res.status, error: `Resend API error (${res.status}): ${errMsg}` };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      error: `Resend network failure: ${err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Unknown error'}`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function sendViaPostmark(
  cfg: EmailProviderConfig,
  input: DispatchEmailInput,
  fetchImpl: FetchLike
): Promise<{ ok: boolean; status: number; messageId?: string; error?: string }> {
  const customHeaders: Array<{ Name: string; Value: string }> = [];
  if (input.template.category === 'optional' && input.unsubscribeUrl) {
    customHeaders.push({ Name: 'List-Unsubscribe', Value: `<${input.unsubscribeUrl}>` });
    customHeaders.push({ Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetchImpl('https://api.postmarkapp.com/email', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Postmark-Server-Token': cfg.apiKey,
      },
      body: JSON.stringify({
        From: cfg.fromAddress,
        To: normalizeNotificationEmail(input.recipientEmail),
        ReplyTo: cfg.replyTo,
        Subject: input.template.subject,
        HtmlBody: input.template.html,
        TextBody: input.template.text,
        MessageStream: 'outbound',
        ...(customHeaders.length > 0 ? { Headers: customHeaders } : {}),
      }),
      signal: controller.signal,
    });
    const rawText = await res.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
    if (res.ok) {
      return { ok: true, status: res.status, messageId: String(parsed?.MessageID || '') };
    }
    const errMsg = parsed?.Message || rawText.slice(0, 300) || `HTTP ${res.status}`;
    return { ok: false, status: res.status, error: `Postmark API error (${res.status}): ${errMsg}` };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      error: `Postmark network failure: ${err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Unknown error'}`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 0 || status === 429 || status >= 500;
}

export async function dispatchTransactionalEmail(
  adapter: EmailPersistenceAdapter,
  input: DispatchEmailInput
): Promise<EmailDeliverySummary> {
  const cleanEmail = normalizeNotificationEmail(input.recipientEmail);
  const cfg = getEmailProviderConfig(input.env);

  if (!isValidNotificationEmail(cleanEmail)) {
    const failedLog = await adapter.createEmailNotificationLog({
      dedupeKey: input.dedupeKey || null,
      eventType: input.template.eventType,
      category: input.template.category,
      recipientEmail: cleanEmail || '(invalid)',
      recipientRole: input.recipientRole,
      recipientUserId: input.recipientUserId || '',
      subject: input.template.subject,
      provider: cfg.provider,
      status: 'failed',
      errorMessage: 'Invalid recipient email address; email dispatch aborted.',
      attemptCount: 0,
      metadata: input.metadata || {},
    });
    return {
      delivered: false,
      status: 'failed',
      provider: cfg.provider,
      logId: failedLog.id,
      errorMessage: failedLog.errorMessage,
      userFacingMessage: 'Email could not be delivered because the recipient address is invalid.',
    };
  }

  // 1. Deduplication check — prevent duplicate emails for the same trigger
  if (input.dedupeKey) {
    const existing = await adapter.findEmailLogByDedupeKey(input.dedupeKey);
    if (existing && (existing.status === 'sent' || existing.status === 'not_configured' || existing.status === 'suppressed_unsubscribed')) {
      return {
        delivered: existing.status === 'sent',
        status: 'deduplicated',
        provider: existing.provider,
        logId: existing.id,
        providerMessageId: existing.providerMessageId || undefined,
        userFacingMessage:
          existing.status === 'sent'
            ? 'This notification email was already sent earlier; duplicate send suppressed.'
            : 'This notification event was already logged; duplicate send suppressed.',
      };
    }
  }

  // 2. Optional communication unsubscribe check (strictly honored for optional categories)
  if (input.template.category === 'optional') {
    const prefs = await adapter.getEmailPreferences(cleanEmail);
    if (!isOptionalEmailAllowed(prefs, input.template.eventType)) {
      const suppressedLog = await adapter.createEmailNotificationLog({
        dedupeKey: input.dedupeKey || null,
        eventType: input.template.eventType,
        category: input.template.category,
        recipientEmail: cleanEmail,
        recipientRole: input.recipientRole,
        recipientUserId: input.recipientUserId || '',
        subject: input.template.subject,
        provider: cfg.provider,
        status: 'suppressed_unsubscribed',
        errorMessage: 'Recipient opted out of this optional email category.',
        attemptCount: 0,
        metadata: input.metadata || {},
      });
      return {
        delivered: false,
        status: 'suppressed_unsubscribed',
        provider: cfg.provider,
        logId: suppressedLog.id,
        userFacingMessage: 'Optional email skipped because the recipient unsubscribed from this category.',
      };
    }
  }

  // 3. Honest provider configuration check — NEVER fake delivery when unconfigured
  if (!cfg.configured) {
    const log = await adapter.createEmailNotificationLog({
      dedupeKey: input.dedupeKey || null,
      eventType: input.template.eventType,
      category: input.template.category,
      recipientEmail: cleanEmail,
      recipientRole: input.recipientRole,
      recipientUserId: input.recipientUserId || '',
      subject: input.template.subject,
      provider: 'none',
      status: 'not_configured',
      errorMessage:
        'Transactional email provider is not configured on this server (RESEND_API_KEY or POSTMARK_SERVER_TOKEN not set).',
      attemptCount: 0,
      metadata: {
        ...(input.metadata || {}),
        retryPayload: {
          subject: input.template.subject,
          html: input.template.html,
          text: input.template.text,
          unsubscribeUrl: input.unsubscribeUrl || '',
        },
      },
    });
    return {
      delivered: false,
      status: 'not_configured',
      provider: 'none',
      logId: log.id,
      errorMessage: log.errorMessage,
      userFacingMessage:
        'Email delivery is not configured on this server yet; no email was dispatched.',
    };
  }

  // 4. Create initial log entry and dispatch with bounded retry on transient errors
  const log = await adapter.createEmailNotificationLog({
    dedupeKey: input.dedupeKey || null,
    eventType: input.template.eventType,
    category: input.template.category,
    recipientEmail: cleanEmail,
    recipientRole: input.recipientRole,
    recipientUserId: input.recipientUserId || '',
    subject: input.template.subject,
    provider: cfg.provider,
    status: 'failed',
    errorMessage: '',
    attemptCount: 0,
    metadata: {
      ...(input.metadata || {}),
      retryPayload: {
        subject: input.template.subject,
        html: input.template.html,
        text: input.template.text,
        unsubscribeUrl: input.unsubscribeUrl || '',
      },
    },
  });

  const fetchFn: FetchLike =
    input.fetchImpl ||
    ((url, init) => fetch(url, init as RequestInit) as Promise<{ ok: boolean; status: number; text: () => Promise<string> }>);

  const maxAttempts = Math.max(1, Math.min(input.maxAttempts ?? 2, 3));
  const retryDelayMs = input.retryDelayMs ?? 300;
  let lastError = '';
  let attempts = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    attempts = attempt;
    const outcome =
      cfg.provider === 'postmark'
        ? await sendViaPostmark(cfg, input, fetchFn)
        : await sendViaResend(cfg, input, fetchFn);

    if (outcome.ok) {
      const sentAt = new Date().toISOString();
      await adapter.updateEmailNotificationLog(log.id, {
        provider: cfg.provider,
        status: 'sent',
        providerMessageId: outcome.messageId || '',
        errorMessage: '',
        attemptCount: attempts,
        sentAt,
      });
      return {
        delivered: true,
        status: 'sent',
        provider: cfg.provider,
        logId: log.id,
        providerMessageId: outcome.messageId || undefined,
        userFacingMessage: `Email dispatched via ${cfg.provider === 'resend' ? 'Resend' : 'Postmark'}.`,
      };
    }

    lastError = outcome.error || 'Unknown email provider delivery error.';
    if (!isRetryableStatus(outcome.status) || attempt >= maxAttempts) {
      break;
    }
    if (retryDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
    }
  }

  await adapter.updateEmailNotificationLog(log.id, {
    provider: cfg.provider,
    status: 'failed',
    errorMessage: lastError,
    attemptCount: attempts,
  });

  return {
    delivered: false,
    status: 'failed',
    provider: cfg.provider,
    logId: log.id,
    errorMessage: lastError,
    userFacingMessage:
      'Email delivery failed on the transactional provider. The failure has been logged for administrator review.',
  };
}

export async function retryEmailNotificationLog(
  adapter: EmailPersistenceAdapter,
  existingLog: EmailNotificationLogRecord,
  options?: {
    env?: Record<string, string | undefined>;
    fetchImpl?: FetchLike;
  }
): Promise<EmailDeliverySummary> {
  const cfg = getEmailProviderConfig(options?.env);
  if (!cfg.configured) {
    return {
      delivered: false,
      status: 'not_configured',
      provider: 'none',
      logId: existingLog.id,
      errorMessage: 'Transactional email provider is not configured on this server.',
      userFacingMessage: 'Cannot retry delivery until RESEND_API_KEY or POSTMARK_SERVER_TOKEN is configured.',
    };
  }

  const retryPayload = (existingLog.metadata as any)?.retryPayload;
  if (!retryPayload || !retryPayload.html || !retryPayload.text) {
    return {
      delivered: false,
      status: 'failed',
      provider: cfg.provider,
      logId: existingLog.id,
      errorMessage: 'Original email body is not stored for replay on this log record.',
      userFacingMessage: 'This log entry cannot be automatically retried because its payload was not stored.',
    };
  }

  const fetchFn: FetchLike =
    options?.fetchImpl ||
    ((url, init) => fetch(url, init as RequestInit) as Promise<{ ok: boolean; status: number; text: () => Promise<string> }>);

  const syntheticInput: DispatchEmailInput = {
    recipientEmail: existingLog.recipientEmail,
    recipientRole: existingLog.recipientRole,
    recipientUserId: existingLog.recipientUserId,
    dedupeKey: existingLog.dedupeKey ? `${existingLog.dedupeKey}:retry:${existingLog.attemptCount + 1}` : null,
    unsubscribeUrl: retryPayload.unsubscribeUrl || undefined,
    template: {
      eventType: existingLog.eventType,
      category: existingLog.category,
      subject: retryPayload.subject || existingLog.subject,
      html: retryPayload.html,
      text: retryPayload.text,
    },
  };

  const outcome =
    cfg.provider === 'postmark'
      ? await sendViaPostmark(cfg, syntheticInput, fetchFn)
      : await sendViaResend(cfg, syntheticInput, fetchFn);

  const nextAttempts = (existingLog.attemptCount || 0) + 1;

  if (outcome.ok) {
    await adapter.updateEmailNotificationLog(existingLog.id, {
      provider: cfg.provider,
      status: 'sent',
      providerMessageId: outcome.messageId || '',
      errorMessage: '',
      attemptCount: nextAttempts,
      sentAt: new Date().toISOString(),
    });
    return {
      delivered: true,
      status: 'sent',
      provider: cfg.provider,
      logId: existingLog.id,
      providerMessageId: outcome.messageId || undefined,
      userFacingMessage: `Retry succeeded via ${cfg.provider === 'resend' ? 'Resend' : 'Postmark'}.`,
    };
  }

  const errMsg = outcome.error || 'Retry delivery failed.';
  await adapter.updateEmailNotificationLog(existingLog.id, {
    provider: cfg.provider,
    status: 'failed',
    errorMessage: errMsg,
    attemptCount: nextAttempts,
  });
  return {
    delivered: false,
    status: 'failed',
    provider: cfg.provider,
    logId: existingLog.id,
    errorMessage: errMsg,
    userFacingMessage: 'Retry delivery failed. Check provider configuration and error details.',
  };
}
