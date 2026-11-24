/**
 * BIO-INEXA Phase 16 — Real Student & Company Dashboard Helpers
 *
 * Pure, deterministic domain helpers & validators for:
 *  - Saved opportunities vs saved internships partitioning
 *  - Strict separation between BIO-INEXA portal applications and external website redirects
 *  - Company opportunity lifecycle buckets (Submitted, Published, Pending Review, Rejected, Expired, Closed)
 *  - Company submission history timeline aggregation
 *  - Real event-driven user notifications
 */

export type SavedItemType = 'job' | 'internship' | 'workshop' | 'course' | 'opportunity';

export type ExternalRedirectStatus =
  | 'Redirect Opened'
  | 'Applied Externally (Self-Reported)'
  | 'Interviewing (Self-Reported)'
  | 'Archived';

export type NotificationUserRole = 'student' | 'company' | 'admin';

export type NotificationCategory =
  | 'account'
  | 'verification'
  | 'application'
  | 'opportunity'
  | 'workshop'
  | 'course'
  | 'compliance'
  | 'system';

export interface StudentSavedItemRecord {
  id: string;
  studentId: string;
  itemType: SavedItemType;
  itemId: string;
  title: string;
  organization: string;
  location: string;
  url: string;
  metadata: Record<string, string>;
  createdAt: string;
}

export interface StudentExternalRedirectRecord {
  id: string;
  studentId: string;
  opportunityId: string;
  opportunityType: 'job' | 'internship' | 'workshop' | 'course' | 'opportunity';
  title: string;
  organization: string;
  externalUrl: string;
  selfStatus: ExternalRedirectStatus;
  notes: string;
  openedAt: string;
  updatedAt: string;
}

export interface UserNotificationRecord {
  id: string;
  userRole: NotificationUserRole;
  userId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  dedupeKey?: string | null;
  createdAt: string;
}

export interface StudentPortalApplicationSummary {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  appliedDate: string;
  status: string;
  coverNote: string;
  channel: 'bionexa_portal';
}

export interface StudentApplicationChannelSummary {
  bionexaPortalCount: number;
  externalRedirectCount: number;
  externalSelfReportedAppliedCount: number;
  note: string;
}

export type CompanyJobStatusBucket =
  | 'all'
  | 'published'
  | 'pending_review'
  | 'rejected'
  | 'expired'
  | 'closed';

export interface CompanyJobLike {
  id: string;
  title: string;
  company?: string;
  location?: string;
  status: string;
  verificationStatus?: string;
  verificationNotes?: string;
  applicationDestinationType?: string;
  applicationUrl?: string;
  applicationEmail?: string;
  postedDate?: string;
  deadline?: string;
  isExpired?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyOpportunityCounts {
  totalSubmitted: number;
  published: number;
  pendingReview: number;
  rejected: number;
  expired: number;
  closed: number;
}

export interface CompanySubmissionHistoryEntry {
  id: string;
  source: 'opportunity' | 'audit';
  timestamp: string;
  title: string;
  status: string;
  details: string;
  targetId: string;
  actor?: string;
}

const VALID_SAVED_ITEM_TYPES: ReadonlySet<SavedItemType> = new Set([
  'job',
  'internship',
  'workshop',
  'course',
  'opportunity',
]);

const VALID_EXTERNAL_STATUSES: ReadonlySet<ExternalRedirectStatus> = new Set([
  'Redirect Opened',
  'Applied Externally (Self-Reported)',
  'Interviewing (Self-Reported)',
  'Archived',
]);

export function normalizeSavedItemType(raw?: string | null): SavedItemType {
  const clean = String(raw || '').trim().toLowerCase();
  if (clean === 'internship' || clean === 'internships') return 'internship';
  if (clean === 'workshop' || clean === 'workshops') return 'workshop';
  if (clean === 'course' || clean === 'courses') return 'course';
  if (clean === 'opportunity' || clean === 'opportunities') return 'opportunity';
  return 'job';
}

export function normalizeExternalRedirectStatus(raw?: string | null): ExternalRedirectStatus {
  const clean = String(raw || '').trim();
  if (VALID_EXTERNAL_STATUSES.has(clean as ExternalRedirectStatus)) {
    return clean as ExternalRedirectStatus;
  }
  return 'Redirect Opened';
}

export function isSafeHttpUrl(raw?: string | null): boolean {
  const clean = String(raw || '').trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateSavedItemInput(raw: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  value?: {
    itemType: SavedItemType;
    itemId: string;
    title: string;
    organization: string;
    location: string;
    url: string;
    metadata: Record<string, string>;
  };
} {
  const itemId = String(raw.itemId || '').trim().slice(0, 128);
  const rawType = String(raw.itemType || '').trim().toLowerCase();
  const title = String(raw.title || '').trim().slice(0, 240);
  const organization = String(raw.organization || '').trim().slice(0, 200);
  const location = String(raw.location || '').trim().slice(0, 160);
  const url = String(raw.url || '').trim().slice(0, 500);

  if (!itemId) {
    return { valid: false, error: 'Item identifier is required.' };
  }
  if (rawType && !VALID_SAVED_ITEM_TYPES.has(rawType as SavedItemType)) {
    return {
      valid: false,
      error: 'Saved item type must be job, internship, workshop, course, or opportunity.',
    };
  }
  if (!title) {
    return { valid: false, error: 'Item title is required.' };
  }

  const itemType = normalizeSavedItemType(rawType || 'job');
  const metadata: Record<string, string> = {};
  if (raw.metadata && typeof raw.metadata === 'object' && !Array.isArray(raw.metadata)) {
    for (const [k, v] of Object.entries(raw.metadata as Record<string, unknown>)) {
      const cleanKey = String(k).trim().slice(0, 40);
      const cleanVal = String(v ?? '').trim().slice(0, 180);
      if (cleanKey && cleanVal) {
        metadata[cleanKey] = cleanVal;
      }
    }
  }

  return {
    valid: true,
    value: {
      itemType,
      itemId,
      title,
      organization,
      location,
      url,
      metadata,
    },
  };
}

export function validateExternalRedirectInput(raw: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  value?: {
    opportunityId: string;
    opportunityType: SavedItemType;
    title: string;
    organization: string;
    externalUrl: string;
    selfStatus: ExternalRedirectStatus;
    notes: string;
  };
} {
  const opportunityId = String(raw.opportunityId || '').trim().slice(0, 128);
  const title = String(raw.title || '').trim().slice(0, 240);
  const organization = String(raw.organization || '').trim().slice(0, 200);
  const externalUrl = String(raw.externalUrl || '').trim().slice(0, 600);
  const notes = String(raw.notes || '').trim().slice(0, 600);
  const opportunityType = normalizeSavedItemType(String(raw.opportunityType || 'job'));
  const selfStatus = normalizeExternalRedirectStatus(String(raw.selfStatus || 'Redirect Opened'));

  if (!opportunityId) {
    return { valid: false, error: 'Opportunity identifier is required.' };
  }
  if (!title) {
    return { valid: false, error: 'Opportunity title is required.' };
  }
  if (!isSafeHttpUrl(externalUrl)) {
    return { valid: false, error: 'A valid http(s) external employer website URL is required.' };
  }

  return {
    valid: true,
    value: {
      opportunityId,
      opportunityType,
      title,
      organization: organization || 'External Organization',
      externalUrl,
      selfStatus,
      notes,
    },
  };
}

export function validateExternalRedirectUpdate(raw: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  value?: {
    selfStatus?: ExternalRedirectStatus;
    notes?: string;
  };
} {
  const out: { selfStatus?: ExternalRedirectStatus; notes?: string } = {};

  if (raw.selfStatus !== undefined) {
    const cleanStatus = String(raw.selfStatus || '').trim();
    if (!VALID_EXTERNAL_STATUSES.has(cleanStatus as ExternalRedirectStatus)) {
      return {
        valid: false,
        error:
          'Status must be Redirect Opened, Applied Externally (Self-Reported), Interviewing (Self-Reported), or Archived.',
      };
    }
    out.selfStatus = cleanStatus as ExternalRedirectStatus;
  }

  if (raw.notes !== undefined) {
    out.notes = String(raw.notes || '').trim().slice(0, 600);
  }

  if (out.selfStatus === undefined && out.notes === undefined) {
    return { valid: false, error: 'Provide selfStatus or notes to update.' };
  }

  return { valid: true, value: out };
}

/**
 * Partition saved items into clean dashboard sections so Saved Opportunities
 * and Saved Internships (plus Courses & Workshops) are never mixed up.
 */
export function partitionSavedItems(items: StudentSavedItemRecord[]): {
  savedOpportunities: StudentSavedItemRecord[];
  savedInternships: StudentSavedItemRecord[];
  savedCourses: StudentSavedItemRecord[];
  savedWorkshops: StudentSavedItemRecord[];
} {
  const savedOpportunities: StudentSavedItemRecord[] = [];
  const savedInternships: StudentSavedItemRecord[] = [];
  const savedCourses: StudentSavedItemRecord[] = [];
  const savedWorkshops: StudentSavedItemRecord[] = [];

  for (const item of items) {
    if (item.itemType === 'internship') {
      savedInternships.push(item);
    } else if (item.itemType === 'course') {
      savedCourses.push(item);
    } else if (item.itemType === 'workshop') {
      savedWorkshops.push(item);
    } else {
      savedOpportunities.push(item);
    }
  }

  return { savedOpportunities, savedInternships, savedCourses, savedWorkshops };
}

/**
 * Build honest student application channel summary.
 * CRITICAL PHASE 16 RULE: External employer website redirects MUST NEVER be
 * added into bionexaPortalCount or displayed as completed BIO-INEXA transactions.
 */
export function buildStudentApplicationSummary(
  portalApplications: readonly { id: string }[],
  externalRedirects: readonly StudentExternalRedirectRecord[]
): StudentApplicationChannelSummary {
  const bionexaPortalCount = portalApplications.length;
  const externalRedirectCount = externalRedirects.length;
  const externalSelfReportedAppliedCount = externalRedirects.filter(
    (r) =>
      r.selfStatus === 'Applied Externally (Self-Reported)' ||
      r.selfStatus === 'Interviewing (Self-Reported)'
  ).length;

  return {
    bionexaPortalCount,
    externalRedirectCount,
    externalSelfReportedAppliedCount,
    note: 'External employer website applications are completed directly on the employer website and are never counted as BIO-INEXA portal transactions.',
  };
}

/**
 * Compute exact, honest company opportunity counts from database records.
 */
export function computeCompanyOpportunityCounts(
  jobs: readonly CompanyJobLike[]
): CompanyOpportunityCounts {
  let published = 0;
  let pendingReview = 0;
  let rejected = 0;
  let expired = 0;
  let closed = 0;

  for (const job of jobs) {
    const status = String(job.status || '').trim();
    if (status === 'Published') published += 1;
    else if (status === 'Pending Review') pendingReview += 1;
    else if (status === 'Rejected') rejected += 1;
    else if (status === 'Expired' || job.isExpired) expired += 1;
    else if (status === 'Closed') closed += 1;
  }

  return {
    totalSubmitted: jobs.length,
    published,
    pendingReview,
    rejected,
    expired,
    closed,
  };
}

export function filterCompanyJobsByBucket<T extends CompanyJobLike>(
  jobs: readonly T[],
  bucket: CompanyJobStatusBucket
): T[] {
  if (bucket === 'all') return [...jobs];
  if (bucket === 'published') return jobs.filter((j) => j.status === 'Published');
  if (bucket === 'pending_review') return jobs.filter((j) => j.status === 'Pending Review');
  if (bucket === 'rejected') return jobs.filter((j) => j.status === 'Rejected');
  if (bucket === 'expired') return jobs.filter((j) => j.status === 'Expired' || Boolean(j.isExpired));
  if (bucket === 'closed') return jobs.filter((j) => j.status === 'Closed');
  return [...jobs];
}

/**
 * Build chronological submission history combining real submitted opportunities
 * and real company audit log records (zero fabricated entries).
 */
export function buildCompanySubmissionHistory(
  jobs: readonly CompanyJobLike[],
  auditLogs: readonly {
    id: string;
    action: string;
    targetType: string;
    targetId: string;
    actorType: string;
    actorEmail: string;
    status: string;
    details: string;
    createdAt: string;
  }[]
): CompanySubmissionHistoryEntry[] {
  const entries: CompanySubmissionHistoryEntry[] = [];

  for (const job of jobs) {
    const destLabel =
      job.applicationDestinationType === 'bionexa_portal'
        ? 'BIO-INEXA Portal'
        : job.applicationDestinationType === 'email'
        ? `Email (${job.applicationEmail || 'configured'})`
        : `External Careers URL`;
    entries.push({
      id: `opp-${job.id}`,
      source: 'opportunity',
      timestamp: job.createdAt || job.postedDate || new Date(0).toISOString(),
      title: `Submitted Opening: ${job.title}`,
      status: job.status,
      details: `${job.location || 'Location listed'} · Application channel: ${destLabel}${
        job.deadline ? ` · Deadline: ${job.deadline}` : ''
      }${job.verificationNotes ? ` · ${job.verificationNotes}` : ''}`,
      targetId: job.id,
    });
  }

  for (const log of auditLogs) {
    if (
      log.targetType === 'job' ||
      log.targetType === 'verification' ||
      log.action.startsWith('JOB_') ||
      log.action.startsWith('EMPLOYER_VERIFICATION') ||
      log.action.startsWith('COMPANY_VERIFIED') ||
      log.action.startsWith('COMPANY_VERIFICATION')
    ) {
      entries.push({
        id: `aud-${log.id}`,
        source: 'audit',
        timestamp: log.createdAt,
        title: log.action.replace(/_/g, ' '),
        status: log.status,
        details: log.details,
        targetId: log.targetId,
        actor: `${log.actorType}: ${log.actorEmail || 'system'}`,
      });
    }
  }

  return entries.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}
