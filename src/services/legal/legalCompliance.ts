/**
 * BIO-INEXA Phase 10 & Phase 17 — Indian Legal Compliance, Privacy Governance & Operational Transparency
 *
 * Strictly grounded in BIO-INEXA's ACTUAL live technical architecture (Phases 1–17) and Indian statutory frameworks:
 * - Digital Personal Data Protection Act, 2023 (DPDP Act) & Rules framed thereunder
 * - Information Technology Act, 2000 & IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021
 * - Trade Marks Act, 1999 & Copyright Act, 1957 (India)
 *
 * IMPORTANT:
 * - Publishing policy text does NOT by itself constitute legal compliance.
 * - No corporate registration numbers (CIN), GSTINs, physical street addresses, institutional approvals,
 *   or statutory certifications are invented here.
 * - Items marked `requiresLegalReview: true` or listed in `LEGAL_COUNSEL_REVIEW_CHECKLIST` MUST be
 *   completed and verified by a qualified Indian legal professional prior to public commercial launch.
 */

export type PolicySectionId =
  | 'privacy'
  | 'terms'
  | 'job-disclaimer'
  | 'external-links'
  | 'cookies'
  | 'grievance'
  | 'report-job'
  | 'content-removal';

export interface PolicyNavItem {
  id: PolicySectionId;
  code: string;
  title: string;
  shortTitle: string;
  route: string;
  summary: string;
}

export const POLICY_SECTIONS: PolicyNavItem[] = [
  {
    id: 'privacy',
    code: 'A',
    title: 'Privacy Policy (DPDP Act, 2023)',
    shortTitle: 'Privacy Policy',
    route: '/privacy',
    summary:
      'Actual personal data collected across Student, Company & Admin accounts, storage architecture, retention schedule, third-party services, and DPDP rights.',
  },
  {
    id: 'terms',
    code: 'B',
    title: 'Terms and Conditions',
    shortTitle: 'Terms & Conditions',
    route: '/terms',
    summary:
      'Platform role as an informational aggregator & publisher, account rules, employer verification scope, IP respect, and Indian governing law.',
  },
  {
    id: 'job-disclaimer',
    code: 'C',
    title: 'Job Listing Disclaimer',
    shortTitle: 'Job Disclaimer',
    route: '/job-disclaimer',
    summary:
      'Verification scope, BIO-INEXA Portal vs External Website applications, third-party sourcing, no employment guarantee, and zero-fee anti-fraud notice.',
  },
  {
    id: 'external-links',
    code: 'D',
    title: 'External Links Disclaimer',
    shortTitle: 'External Links',
    route: '/external-links',
    summary:
      'Redirection to official employer, university, course, and workshop portals; third-party payment independence.',
  },
  {
    id: 'cookies',
    code: 'E',
    title: 'Cookie and Tracking Notice',
    shortTitle: 'Cookies & Tracking',
    route: '/cookies',
    summary:
      'Exact HttpOnly session cookies, localStorage, sessionStorage, self-hosted fonts, and opt-in controls for telemetry & YouTube embeds.',
  },
  {
    id: 'grievance',
    code: 'F',
    title: 'Contact and Grievance Information',
    shortTitle: 'Grievance & Contact',
    route: '/grievance',
    summary:
      'Data Fiduciary / Grievance Officer submission channel, statutory response timelines, and legal counsel placeholders.',
  },
  {
    id: 'report-job',
    code: 'G',
    title: 'Job Reporting Policy',
    shortTitle: 'Report a Listing',
    route: '/report-job',
    summary:
      'How candidates report fake jobs, application-fee demands, broken URLs, or expired vacancies.',
  },
  {
    id: 'content-removal',
    code: 'H',
    title: 'Content Removal and Correction Policy',
    shortTitle: 'Removal & Correction',
    route: '/content-removal',
    summary:
      'Takedown and correction process for employers, copyright/trademark holders, and institutions under IT Rules, 2021.',
  },
];

export interface OperationalAuditFact {
  question: string;
  finding: string;
  legalImplication: string;
  requiresLegalReview: boolean;
}

export const OPERATIONAL_FACT_SHEET: OperationalAuditFact[] = [
  {
    question: 'Who operates BIO-INEXA?',
    finding:
      'An independent educational and career-discovery web platform managed by the BIO-INEXA operator team (contactable at council@bio-inexa.org). No corporate entity registration (CIN/LLPIN), GSTIN, physical office address, or statutory educational accreditation is claimed or invented in the codebase.',
    legalImplication:
      'Before commercial/public launch in India, the exact legal operator identity (sole proprietor, partnership, LLP, Section 8 non-profit, or private limited company) and verified Indian registered correspondence address must be inserted by qualified Indian legal counsel.',
    requiresLegalReview: true,
  },
  {
    question: 'What personal information is collected and why?',
    finding:
      'Public browsing of jobs, internships, workshops, courses, exams, scholarships, and research requires no login. Optional server-side registration is available for: (1) Private Student Accounts (name, email, salted scrypt password hash, optional academic degree/institution/skills/LinkedIn/ORCID, saved items, external redirect bookmarks, notifications, and voluntary BIO-INEXA portal applications), (2) Company/Employer Accounts (work email, contact person, organization details, official website, optional CIN/registration ID, verification dossier, submitted openings, and employer audit logs), and (3) Administrator Accounts (/admin). Public forms also store voluntary opportunity submissions, job fraud reports, contact messages, newsletter emails, community discussions, and DPDP/grievance/takedown requests.',
    legalImplication:
      'Under Sections 5 & 6 of India’s DPDP Act, 2023, BIO-INEXA collects affirmative registration consent, isolates student/company/admin roles server-side, stores student profiles privately by default, and separates direct portal applications from external website redirects.',
    requiresLegalReview: true,
  },
  {
    question: 'Where is information stored and how is account deletion handled?',
    finding:
      'Server-side records reside in the local SQLite database (db/bionexa.db) in self-hosted/dev mode or in Supabase PostgreSQL (via Netlify Functions with service-role RLS protection) in serverless production. Device preferences (theme, guest bookmarks, privacy consent choice) reside in browser localStorage/sessionStorage. Students can execute immediate self-service account erasure from /dashboard-student (Account Settings), which revokes sessions and deletes their profile, saved items, external redirects, and notifications, leaving only a hashed-email deletion receipt in student_deletion_requests. Companies can request closure/erasure via the Grievance & Removal workflow.',
    legalImplication:
      'Cross-border cloud hosting regions (Netlify / Supabase / Cloud Run under DPDP Act Sec 16) and retention/purging of database backups and employer-received applications must be reviewed by qualified Indian legal counsel.',
    requiresLegalReview: true,
  },
  {
    question: 'Which external services & third-party requests occur automatically vs on opt-in?',
    finding:
      'Typography (Plus Jakarta Sans & JetBrains Mono) is self-hosted locally via @fontsource — BIO-INEXA does NOT send automatic requests to Google Fonts (fonts.googleapis.com / fonts.gstatic.com). Stock listing cover imagery loads from Unsplash CDN (images.unsplash.com) when viewing cards with stock thumbnails. Optional Google Apps Script visit-entry pings (script.google.com) and YouTube instructional video embeds (www.youtube-nocookie.com) are strictly OPT-IN and blocked by default until the visitor explicitly consents via the Privacy Notice, /cookies controls, or click-to-load video shield. Outbound redirects to employer/university/course portals occur only when the user clicks an external link.',
    legalImplication:
      'Self-hosting fonts eliminates unsolicited visitor IP disclosure on initial page load. Blocking optional telemetry and YouTube iframes prior to explicit user action aligns implementation with DPDP Section 6 affirmative consent principles. Stock image CDN licensing/self-hosting should be verified before commercial launch.',
    requiresLegalReview: false,
  },
  {
    question: 'Are third-party job sources used?',
    finding:
      'Yes. Listings combine public government notifications (e.g., DBT India, CSIR institutes, FSSAI, AIIMS, ICAR), institutional collaborative Google Sheets (when configured server-side), optional licensed Adzuna India API feeds (server-side only when keys are configured), moderated employer submissions (held in Pending Review until admin approval), and outbound search query links (LinkedIn, Naukri, WorkIndia, Google Jobs).',
    legalImplication:
      'BIO-INEXA attributes public/licensed sources accurately, respects third-party trademarks under the Trade Marks Act, 1999, avoids unauthorized scraping, never implies official employer endorsement, and offers fast takedown under IT Rules, 2021.',
    requiresLegalReview: false,
  },
  {
    question: 'Do workshops or courses involve payments on BIO-INEXA?',
    finding:
      'BIO-INEXA does not process, collect, or intermediate payments, tuition fees, registration charges, or recruitment deposits. Where a third-party workshop or external course charges fees (e.g., provider cohort fees or SWAYAM exam fees), any payment is conducted exclusively on that external organization’s official website.',
    legalImplication:
      'Clearly disclaims third-party payment liability and warns candidates against fraudulent recruitment fees.',
    requiresLegalReview: false,
  },
  {
    question: 'Is BIO-INEXA a publisher, aggregator, or recruitment intermediary?',
    finding:
      'BIO-INEXA operates strictly as an informational discovery aggregator, educational directory, and verified-employer listing platform. Most vacancies redirect candidates to external employer websites (explicitly marked as not BIO-INEXA transactions); only listings explicitly configured for BIO-INEXA Portal intake transmit portal applications to the listed employer’s dashboard. BIO-INEXA is not a licensed staffing/placement agency, university, or statutory accreditation authority.',
    legalImplication:
      'Terms and Job Listing Disclaimers must accurately reflect intermediary/publisher status under IT Act Section 79 & IT Rules 2021, disclaim hiring outcomes, and define "Verified Listing" and "Verified Employer" accurately without implying statutory certification.',
    requiresLegalReview: true,
  },
];

export interface CookieAndStorageItem {
  name: string;
  mechanism: 'HTTP Cookie' | 'localStorage' | 'sessionStorage' | 'Third-Party Network / Embed';
  category: 'Strictly Necessary' | 'Functional Preference' | 'Optional Telemetry / External Embed';
  purpose: string;
  retention: string;
  canOptOut: boolean;
}

export const COOKIE_AND_STORAGE_INVENTORY: CookieAndStorageItem[] = [
  {
    name: 'bionexa_student_session',
    mechanism: 'HTTP Cookie',
    category: 'Strictly Necessary',
    purpose:
      'HttpOnly, SameSite=Lax authentication cookie set only when a user signs into a Student Account (/student/login or /student/register). Never set for public visitors.',
    retention: 'Up to 7 days, or until logout / session revocation / account deletion',
    canOptOut: false,
  },
  {
    name: 'bionexa_company_session',
    mechanism: 'HTTP Cookie',
    category: 'Strictly Necessary',
    purpose:
      'HttpOnly, SameSite=Lax authentication cookie set only when an employer signs into a Company Account (/company/login or /company/register). Strictly isolated from Student and Admin scopes.',
    retention: 'Up to 7 days, or until logout / session revocation',
    canOptOut: false,
  },
  {
    name: 'bionexa_admin_session',
    mechanism: 'HTTP Cookie',
    category: 'Strictly Necessary',
    purpose:
      'HttpOnly, SameSite=Lax session token authenticating Staff/Administrator logins on /admin only. Not set for students, companies, or public visitors.',
    retention: 'Up to 8 hours or until logout / revocation',
    canOptOut: false,
  },
  {
    name: 'bionexa_privacy_consent_v1',
    mechanism: 'localStorage',
    category: 'Strictly Necessary',
    purpose:
      'Stores your explicit consent preferences (Essential Only vs optional session entry telemetry and external YouTube video embeds) so your choices are enforced across visits.',
    retention: 'Until cleared by user',
    canOptOut: false,
  },
  {
    name: 'bionexa_welcome_entered',
    mechanism: 'sessionStorage',
    category: 'Functional Preference',
    purpose:
      'Tracks whether you have entered past the Welcome Landing Screen during your current browser tab session.',
    retention: 'Current browser tab session',
    canOptOut: false,
  },
  {
    name: 'bionexa_dark_mode, bionexa_saved_ids & guest local preferences',
    mechanism: 'localStorage',
    category: 'Functional Preference',
    purpose:
      'Stores UI dark/light theme preference, guest-mode bookmarks, and local study-guide quiz notes on your own device (authenticated students sync bookmarks to the database instead).',
    retention: 'Until cleared in browser or via "Clear My Local Browser Data"',
    canOptOut: true,
  },
  {
    name: 'Google Apps Script Session Entry Ping (script.google.com)',
    mechanism: 'Third-Party Network / Embed',
    category: 'Optional Telemetry / External Embed',
    purpose:
      'OPT-IN ONLY. Blocked by default and when "Essential Only" is active. Only if you explicitly enable optional session telemetry does clicking ENTER on the Welcome Screen send one lightweight GET request for aggregate visit counting (no account credentials or form payloads).',
    retention: 'Controlled under Google Workspace / Apps Script logs',
    canOptOut: true,
  },
  {
    name: 'YouTube Instructional Video Embeds (www.youtube-nocookie.com)',
    mechanism: 'Third-Party Network / Embed',
    category: 'Optional Telemetry / External Embed',
    purpose:
      'OPT-IN / CLICK-TO-LOAD. Blocked behind a privacy shield by default inside /courses reference study guides. Loads via YouTube’s privacy-enhanced domain (youtube-nocookie.com) only when you explicitly opt in to external embeds or click "Load Video".',
    retention: 'Governed by Google / YouTube Privacy Policies once loaded',
    canOptOut: true,
  },
  {
    name: 'Unsplash Stock Imagery CDN (images.unsplash.com)',
    mechanism: 'Third-Party Network / Embed',
    category: 'Functional Preference',
    purpose:
      'Delivers illustrative laboratory/biotechnology thumbnail photography for curated workshop, course, and opportunity cards where external image URLs are stored. Receives standard HTTP image request metadata (IP address, User-Agent).',
    retention: 'Governed by Unsplash Privacy Policy',
    canOptOut: false,
  },
];

export interface DataRetentionItem {
  category: string;
  storageLocation: string;
  retentionPolicy: string;
  deletionMechanism: string;
  requiresLegalReview: boolean;
}

export const DATA_RETENTION_SCHEDULE: DataRetentionItem[] = [
  {
    category: 'Student Accounts, Profiles, Saved Items, External Redirect Logs & Notifications',
    storageLocation: 'Server DB (SQLite dev / Supabase PostgreSQL prod)',
    retentionPolicy:
      'Retained while the student account remains active so dashboard history persists across devices.',
    deletionMechanism:
      'Immediate self-service erasure in /dashboard-student -> Account Settings (purges profile, sessions, saved items, external redirects, and notifications) or DPDP request via /grievance.',
    requiresLegalReview: false,
  },
  {
    category: 'Student Deletion Audit Receipts (student_deletion_requests)',
    storageLocation: 'Server DB (hashed email only — SHA-256)',
    retentionPolicy:
      'Stores only a one-way SHA-256 hash of the deleted email, reason summary, and timestamp to prove DPDP Sec. 12 compliance without retaining personal profile fields. Exact archival duration requires legal counsel sign-off.',
    deletionMechanism: 'Administrative purge aligned with Indian statutory limitation periods.',
    requiresLegalReview: true,
  },
  {
    category: 'Authentication Sessions (Student, Company, Admin)',
    storageLocation: 'HttpOnly Cookie + Server DB session table',
    retentionPolicy: 'Student & Company: max 7 days. Administrator: max 8 hours.',
    deletionMechanism: 'Automatic expiry, explicit Sign Out, or per-device session revocation in dashboards.',
    requiresLegalReview: false,
  },
  {
    category: 'Company Accounts, Verification Dossiers, Submitted Openings & Employer Audit Logs',
    storageLocation: 'Server DB (SQLite dev / Supabase PostgreSQL prod)',
    retentionPolicy:
      'Retained during active employer participation and for anti-fraud/verification audit integrity. Exact post-closure audit retention period requires legal counsel determination.',
    deletionMechanism:
      'Employers may edit/close/delete individual job openings in /dashboard-company and request full organization account deletion via /grievance.',
    requiresLegalReview: true,
  },
  {
    category: 'BIO-INEXA Portal Job Applications (job_applications)',
    storageLocation: 'Server DB (scoped to applicant + listed employer)',
    retentionPolicy:
      'Retained to provide application tracking to the student and applicant review to the hiring organization. Note: External website redirects are NOT BIO-INEXA portal applications.',
    deletionMechanism: 'Erasure request via /grievance (note: copies already reviewed by an independent employer are subject to that employer’s own privacy policy).',
    requiresLegalReview: true,
  },
  {
    category: 'Job Reports, Contact Messages, Newsletter Emails & Compliance/Grievance Tickets',
    storageLocation: 'Server DB (SQLite dev / Supabase PostgreSQL prod)',
    retentionPolicy:
      'Retained as needed to investigate fraud reports, resolve grievances/takedowns under IT Rules 2021, or send newsletter dispatches. Exact statutory retention schedule pending legal counsel review.',
    deletionMechanism: 'Unsubscribe / erasure via /grievance (DPDP Sec. 12).',
    requiresLegalReview: true,
  },
  {
    category: 'Database Backup Snapshots',
    storageLocation: 'Server / managed database backup storage',
    retentionPolicy:
      'Point-in-time administrative backups may temporarily retain prior snapshots until rotated out.',
    deletionMechanism: 'Scheduled backup rotation & administrative cleanup (timeline requires counsel sign-off under DPDP Rules).',
    requiresLegalReview: true,
  },
  {
    category: 'Device-Local Browser Storage (theme, guest bookmarks, consent choice)',
    storageLocation: 'Visitor browser only (localStorage / sessionStorage)',
    retentionPolicy: 'Stored strictly on your own device; never uploaded by public browsing.',
    deletionMechanism: 'Instant one-click wipe via "Clear My Local Browser Data" on /cookies or browser settings.',
    requiresLegalReview: false,
  },
];

export interface ThirdPartyIntegrationItem {
  service: string;
  triggerType:
    | 'Self-Hosted (No External Call)'
    | 'Automatic Browser Request'
    | 'Opt-In / Consent-Gated Browser Request'
    | 'User-Initiated Outbound Click'
    | 'Server-Side Only (No Direct Visitor Browser Call)';
  dataShared: string;
  userControl: string;
}

export const THIRD_PARTY_INTEGRATIONS_INVENTORY: ThirdPartyIntegrationItem[] = [
  {
    service: 'Web Fonts (Plus Jakarta Sans & JetBrains Mono via @fontsource)',
    triggerType: 'Self-Hosted (No External Call)',
    dataShared: 'None. Bundled locally with BIO-INEXA static assets; zero requests sent to Google Fonts CDN.',
    userControl: 'Privacy-by-design default (no third-party font tracking).',
  },
  {
    service: 'Google Apps Script Visit Counter (script.google.com)',
    triggerType: 'Opt-In / Consent-Gated Browser Request',
    dataShared: 'Standard HTTP GET request metadata (IP/User-Agent) on Welcome entry — no account data or forms.',
    userControl: 'Disabled by default (DPDP opt-in). Enabled only if you choose "Accept All" or toggle telemetry on /cookies.',
  },
  {
    service: 'YouTube Instructional Videos (www.youtube-nocookie.com)',
    triggerType: 'Opt-In / Consent-Gated Browser Request',
    dataShared: 'Video playback request metadata sent to YouTube privacy-enhanced domain only after explicit consent or click-to-load.',
    userControl: 'Blocked behind a privacy shield by default; toggleable on /cookies or per-video click.',
  },
  {
    service: 'Unsplash Stock Photography CDN (images.unsplash.com)',
    triggerType: 'Automatic Browser Request',
    dataShared: 'Standard HTTP image request metadata (IP/User-Agent) when rendering curated listing thumbnails.',
    userControl: 'Disclosed transparently; candidate for full self-hosting before commercial launch.',
  },
  {
    service: 'External Employer, Government, Course & Research Portals (DBT, CSIR, SWAYAM, NPTEL, EMBL-EBI, DOI, LinkedIn, Naukri)',
    triggerType: 'User-Initiated Outbound Click',
    dataShared: 'You leave BIO-INEXA and interact directly with the third-party website under their own privacy policy.',
    userControl: 'Only triggered when you click an external Apply, Register, or Source link.',
  },
  {
    service: 'Supabase PostgreSQL, Netlify Functions, Optional Adzuna India API & Google Sheets Sync',
    triggerType: 'Server-Side Only (No Direct Visitor Browser Call)',
    dataShared: 'Production database storage (Supabase) and server-side public listing aggregation when configured by operators.',
    userControl: 'API credentials stay strictly server-side; cross-border hosting region subject to counsel disclosure.',
  },
];

export interface LegalCounselChecklistItem {
  id: string;
  area: string;
  statusLabel: string;
  actionRequired: string;
}

export const LEGAL_COUNSEL_REVIEW_CHECKLIST: LegalCounselChecklistItem[] = [
  {
    id: 'lc-operator',
    area: 'Legal Entity & Registered Indian Address (IT Rules, 2021 / DPDP Act Sec. 5)',
    statusLabel: 'PLACEHOLDER — REQUIRES COMPLETION',
    actionRequired:
      'Insert verified legal name of the proprietor, partnership, LLP, Section 8 non-profit, or company operating BIO-INEXA along with a verified physical Indian address for service of legal notices.',
  },
  {
    id: 'lc-grievance-officer',
    area: 'Grievance Officer & Data Protection Contact (IT Rules Rule 3(2) & DPDP Act Sec. 13)',
    statusLabel: 'PLACEHOLDER — REQUIRES APPOINTMENT',
    actionRequired:
      'Appoint and publish the full name, designation, dedicated grievance email (e.g., grievance@...), and Indian contact details of the designated Grievance Officer (and Data Protection Officer if notified as a Significant Data Fiduciary).',
  },
  {
    id: 'lc-dpdp-minors',
    area: 'DPDP Act Sec. 9 — Children’s Verifiable Parental Consent (Under 18 Students)',
    statusLabel: 'COUNSEL REVIEW REQUIRED',
    actionRequired:
      'Confirm age-gating and verifiable parental/guardian consent flow under notified DPDP Rules for students under 18 (e.g., Class 12 or 1st-year B.Sc applicants) registering student accounts or submitting forms.',
  },
  {
    id: 'lc-retention-backups',
    area: 'Data Retention Timelines, Backup Purging & Cross-Border Transfers (DPDP Act Sec. 8(7) & Sec. 16)',
    statusLabel: 'COUNSEL REVIEW REQUIRED',
    actionRequired:
      'Define exact statutory retention periods for compliance tickets, employer audit logs, portal job applications, and backup snapshot rotation, and confirm cross-border transfer compliance for Netlify / Supabase cloud regions.',
  },
  {
    id: 'lc-api-licensing',
    area: 'Commercial / API Terms & Third-Party Asset Licensing',
    statusLabel: 'COUNSEL & OPERATIONS AUDIT',
    actionRequired:
      'Verify active written API/commercial license terms for Adzuna, Google Sheets sync, Unsplash thumbnail usage (or migrate thumbnails to self-hosted local assets), and public government notification attribution.',
  },
  {
    id: 'lc-jurisdiction',
    area: 'Dispute Resolution & Exclusive Court Jurisdiction',
    statusLabel: 'PLACEHOLDER — REQUIRES CITY/STATE',
    actionRequired:
      'Specify exact city and state courts in India having exclusive territorial jurisdiction matching the operator’s registered place of business.',
  },
];

export const PRIVACY_CONSENT_KEY = 'bionexa_privacy_consent_v1';
export const PRIVACY_CONSENT_EVENT = 'bionexa:privacy-consent-changed';

export interface PrivacyConsentState {
  version: string;
  essential: true;
  optionalTelemetry: boolean;
  externalEmbeds: boolean;
  externalEmbedsNoticeAcknowledged: boolean;
  updatedAt: string;
}

export function createConsentState(
  optionalTelemetry: boolean,
  externalEmbeds?: boolean
): PrivacyConsentState {
  const allowEmbeds = externalEmbeds !== undefined ? Boolean(externalEmbeds) : Boolean(optionalTelemetry);
  return {
    version: '2026-11-dpdp-v2',
    essential: true,
    optionalTelemetry: Boolean(optionalTelemetry),
    externalEmbeds: allowEmbeds,
    externalEmbedsNoticeAcknowledged: true,
    updatedAt: new Date().toISOString(),
  };
}

export function readPrivacyConsent(
  storage?: Pick<Storage, 'getItem'> | null
): PrivacyConsentState | null {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return null;
    const raw = store.getItem(PRIVACY_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const optionalTelemetry = Boolean(parsed.optionalTelemetry);
    const externalEmbeds =
      typeof parsed.externalEmbeds === 'boolean' ? parsed.externalEmbeds : optionalTelemetry;
    return {
      version: typeof parsed.version === 'string' ? parsed.version : '2026-11-dpdp-v2',
      essential: true,
      optionalTelemetry,
      externalEmbeds,
      externalEmbedsNoticeAcknowledged: Boolean(parsed.externalEmbedsNoticeAcknowledged),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

function dispatchPrivacyConsentChanged(state: PrivacyConsentState | null): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(PRIVACY_CONSENT_EVENT, { detail: state }));
    } catch {
      // Ignore in restricted runtimes
    }
  }
}

export function savePrivacyConsent(
  optionalTelemetry: boolean,
  storage?: Pick<Storage, 'setItem'> | null,
  externalEmbeds?: boolean
): PrivacyConsentState {
  const next = createConsentState(optionalTelemetry, externalEmbeds);
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (store) {
      store.setItem(PRIVACY_CONSENT_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  dispatchPrivacyConsentChanged(next);
  return next;
}

/**
 * DPDP Act Section 6 Affirmative Opt-In Gate for Optional Session Telemetry.
 *
 * Non-essential Google Apps Script entry pings are STRICTLY BLOCKED unless the
 * visitor has explicitly saved `optionalTelemetry: true` (Accept All / Allow Optional Telemetry).
 * Before any explicit consent is recorded — or whenever "Essential Only" or Do-Not-Track is active
 * without explicit opt-in — this returns `false`.
 */
export function canSendNonEssentialTelemetry(
  storage?: Pick<Storage, 'getItem'> | null,
  doNotTrack?: string | null
): boolean {
  const consent = readPrivacyConsent(storage);
  if (!consent) {
    return false;
  }
  const dnt = doNotTrack ?? (typeof navigator !== 'undefined' ? navigator.doNotTrack : null);
  if (dnt === '1' || dnt === 'yes') {
    return consent.optionalTelemetry === true;
  }
  return consent.optionalTelemetry === true;
}

/**
 * DPDP Affirmative Opt-In Gate for Third-Party Video Embeds (YouTube).
 * Returns true ONLY when the user has explicitly consented to external embeds.
 */
export function canLoadExternalEmbeds(
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  const consent = readPrivacyConsent(storage);
  return Boolean(consent?.externalEmbeds);
}

/**
 * Rewrites standard youtube.com/embed URLs to YouTube's privacy-enhanced
 * youtube-nocookie.com domain so no tracking cookies are set prior to playback.
 */
export function toPrivacyEnhancedYouTubeUrl(rawUrl: string): string {
  const clean = String(rawUrl || '').trim();
  if (!clean) return '';
  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'www.youtube.com' ||
      host === 'youtube.com' ||
      host === 'm.youtube.com'
    ) {
      parsed.hostname = 'www.youtube-nocookie.com';
      if (!parsed.searchParams.has('rel')) {
        parsed.searchParams.set('rel', '0');
      }
      return parsed.toString();
    }
    return clean;
  } catch {
    return clean;
  }
}

export const BIONEXA_LOCAL_STORAGE_KEYS = [
  'bionexa_user',
  'bionexa_dark_mode',
  'bionexa_saved_ids',
  'bionexa_jobs',
  'bionexa_internships',
  'bionexa_courses',
  'bionexa_applications',
  'bionexa_enrolled_courses',
  'bionexa_completed_lessons',
  'bionexa_certificates',
  'bionexa_discussions',
  'bionexa_sync_logs',
  'bionexa_reports',
  'bionexa_contact_msgs',
  'bionexa_newsletter',
  'bionexa_opportunities_store_v1',
  'bionexa_sync_logs_v1',
  'bionexa_sheets_config_v1',
  'bionexa_sheets_cached_opportunities_v1',
  PRIVACY_CONSENT_KEY,
];

export function clearBioNexaLocalData(
  localStore?: Pick<Storage, 'removeItem'> | null,
  sessionStore?: Pick<Storage, 'removeItem'> | null
): number {
  let cleared = 0;
  const ls = localStore ?? (typeof window !== 'undefined' ? window.localStorage : null);
  const ss = sessionStore ?? (typeof window !== 'undefined' ? window.sessionStorage : null);

  if (ls) {
    for (const key of BIONEXA_LOCAL_STORAGE_KEYS) {
      try {
        ls.removeItem(key);
        cleared++;
      } catch {
        // Ignore
      }
    }
  }
  if (ss) {
    for (const sKey of ['bionexa_welcome_entered']) {
      try {
        ss.removeItem(sKey);
        cleared++;
      } catch {
        // Ignore
      }
    }
  }
  dispatchPrivacyConsentChanged(null);
  return cleared;
}

export type ComplianceRequestType =
  | 'privacy_request'
  | 'grievance'
  | 'job_report'
  | 'content_removal';

export interface ComplianceRequestInput {
  requestType: ComplianceRequestType;
  subCategory: string;
  requesterName: string;
  requesterEmail: string;
  organization?: string;
  targetTitleOrUrl?: string;
  details: string;
  consentAccepted: boolean;
}

export interface ComplianceValidationResult {
  valid: boolean;
  error?: string;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeComplianceRequestType(raw?: string): ComplianceRequestType {
  const clean = (raw || '').trim().toLowerCase();
  if (clean === 'privacy_request' || clean === 'privacy') return 'privacy_request';
  if (clean === 'job_report' || clean === 'report') return 'job_report';
  if (clean === 'content_removal' || clean === 'removal' || clean === 'correction')
    return 'content_removal';
  return 'grievance';
}

export function validateComplianceRequest(
  input: ComplianceRequestInput
): ComplianceValidationResult {
  if (!input.requesterName || input.requesterName.trim().length < 2) {
    return { valid: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!input.requesterEmail || !SIMPLE_EMAIL_REGEX.test(input.requesterEmail.trim())) {
    return { valid: false, error: 'Please enter a valid email address so we can respond.' };
  }
  if (!input.subCategory || !input.subCategory.trim()) {
    return { valid: false, error: 'Please select a request category.' };
  }
  if (!input.details || input.details.trim().length < 15) {
    return {
      valid: false,
      error: 'Please provide specific details (at least 15 characters) to help us review and act.',
    };
  }
  if (
    (input.requestType === 'job_report' || input.requestType === 'content_removal') &&
    (!input.targetTitleOrUrl || input.targetTitleOrUrl.trim().length < 4)
  ) {
    return {
      valid: false,
      error: 'Please specify the affected listing title, page route, or URL.',
    };
  }
  if (!input.consentAccepted) {
    return {
      valid: false,
      error: 'Please confirm your consent to process this request for compliance resolution.',
    };
  }
  return { valid: true };
}

export function createComplianceReferenceId(
  nowMs: number = Date.now(),
  randomHex?: string
): string {
  const suffix = (randomHex || Math.random().toString(16).slice(2, 8)).toUpperCase().slice(0, 6);
  const stamp = new Date(nowMs).toISOString().slice(0, 10).replace(/-/g, '');
  return `BN-COMP-${stamp}-${suffix}`;
}
