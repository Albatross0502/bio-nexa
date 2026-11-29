import { Job, JobVerificationStatus } from '../../types';
import { Opportunity } from '../../types/opportunity';
import { SEED_JOBS } from '../../data/seedData';
import { SEED_OPPORTUNITIES } from '../opportunities/seedOpportunities';
import { opportunityStore } from '../opportunities/opportunityStore';
import { getDaysUntilDeadline } from '../opportunities/expiryManager';
import {
  VALID_JOB_VERIFICATION_STATUSES,
  normalizeJobVerificationStatus,
  validateApplicationUrl,
  getOfficialEmployerPortal,
  findDuplicateJob,
  isJobExpiredByDeadline,
  isVerificationDateAllowed,
} from './jobVerification';

export {
  VALID_JOB_VERIFICATION_STATUSES,
  normalizeJobVerificationStatus,
  validateApplicationUrl,
  getOfficialEmployerPortal,
  findDuplicateJob,
  isJobExpiredByDeadline,
  isVerificationDateAllowed,
};

export interface UnifiedJob {
  id: string;
  slug: string;
  title: string;
  company: string;
  employer: string; // Verified employer identity
  companyLogo?: string;
  location: string;
  workMode: string;
  type: string;
  sector: string;
  experienceLevel: string;
  qualification: string;
  salary: string;
  postedDate: string;
  deadline: string;
  publicationDate: string;
  expiryDate: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  sourceName: string; // Original listing source
  sourceUrl: string;
  originalJobUrl: string; // Original job announcement URL
  applicationUrl: string; // Application destination
  lastVerificationDate: string; // Last verified date
  recheckDate?: string; // Next scheduled verification recheck date
  verificationStatus: JobVerificationStatus; // 5 statuses
  verificationNotes?: string;
  status: 'Active' | 'Closing Soon' | 'Expired' | 'Closed';
  isExpired: boolean;
  isClosed: boolean;
  isClosingSoon: boolean;
  featured: boolean;
  isVerified: boolean;
  daysLeft: number | null;
  branches: string[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function mapJobToUnified(job: Job): UnifiedJob {
  const daysLeft = getDaysUntilDeadline(job.deadline || job.expiryDate);
  const isExpired =
    Boolean(job.isExpired) ||
    job.isActive === false ||
    (daysLeft !== null && daysLeft < 0) ||
    job.verificationStatus === 'Expired';
  const isClosingSoon = !isExpired && daysLeft !== null && daysLeft <= 5 && daysLeft >= 0;
  const status: UnifiedJob['status'] = isExpired ? 'Expired' : isClosingSoon ? 'Closing Soon' : 'Active';

  const locLower = (job.location || '').toLowerCase();
  const workMode = locLower.includes('remote') ? 'Remote' : locLower.includes('hybrid') ? 'Hybrid' : 'On-site';

  // Never default unverified records to 'Verified'
  let verificationStatus: JobVerificationStatus = job.verificationStatus
    ? normalizeJobVerificationStatus(job.verificationStatus)
    : job.isVerified === true
      ? 'Verified'
      : 'Pending Verification';

  if (isExpired && verificationStatus !== 'Rejected') {
    verificationStatus = 'Expired';
  }

  // Verification is true ONLY if verificationStatus === 'Verified'
  const isVerified = verificationStatus === 'Verified';

  const sourceName = job.source?.name || 'Submitted Career Listing';
  const originalJobUrl = job.originalJobUrl || job.source?.url || job.applicationUrl || '';
  const applicationUrl = job.applicationUrl || job.source?.url || '';
  const pubDate = job.publicationDate || job.postedDate || '';
  const expDate = job.expiryDate || job.deadline || 'Not Specified';
  // Never generate artificial verification dates; Pending Verification has no verification date
  const lastVerDate =
    verificationStatus === 'Pending Verification'
      ? ''
      : (job.lastVerificationDate || '');

  return {
    id: job.id,
    slug: job.slug || slugify(job.title),
    title: job.title,
    company: job.company || job.employer || '',
    employer: job.employer || job.company || '',
    companyLogo: job.companyLogo,
    location: job.location || 'Not Specified',
    workMode,
    type: job.type || 'Full-time',
    sector: job.sector || 'Biotechnology',
    experienceLevel: job.experienceLevel || 'Not Specified',
    qualification: job.qualification || 'Not Specified',
    salary: job.salary || 'Not Disclosed',
    postedDate: pubDate,
    deadline: expDate,
    publicationDate: pubDate,
    expiryDate: expDate,
    description: job.description || '',
    responsibilities: job.responsibilities || [],
    requirements: job.requirements || [],
    skills: job.skills || [],
    benefits: job.benefits || [],
    sourceName,
    sourceUrl: job.source?.url || originalJobUrl,
    originalJobUrl,
    applicationUrl,
    lastVerificationDate: lastVerDate,
    recheckDate: job.recheckDate || '',
    verificationStatus,
    verificationNotes: job.verificationNotes || undefined,
    status,
    isExpired,
    isClosed: verificationStatus === 'Rejected',
    isClosingSoon,
    featured: !!job.featured,
    isVerified,
    daysLeft,
    branches: ['biotechnology']
  };
}

export function mapOpportunityToUnified(opp: Opportunity): UnifiedJob {
  const daysLeft = getDaysUntilDeadline(opp.deadline || opp.applicationDeadline);
  const isExpired = 
    opp.status === 'expired' || 
    opp.status === 'Expired' || 
    (daysLeft !== null && daysLeft < 0);
  const isClosed = 
    opp.status === 'closed' || 
    opp.status === 'Closed';
  const isClosingSoon = 
    !isExpired && 
    !isClosed && 
    (opp.status === 'closing_soon' || opp.status === 'Closing Soon' || (daysLeft !== null && daysLeft <= 5 && daysLeft >= 0));

  let status: UnifiedJob['status'] = 'Active';
  if (isExpired) status = 'Expired';
  else if (isClosed) status = 'Closed';
  else if (isClosingSoon) status = 'Closing Soon';

  let salary = 'Not Disclosed';
  if (opp.salaryOrStipend && opp.salaryOrStipend !== 'Not Disclosed') {
    salary = opp.salaryOrStipend;
  } else if (opp.compensation && opp.compensation.isDisclosed && opp.compensation.amount) {
    salary = `${opp.compensation.currency || '₹'}${opp.compensation.amount}${opp.compensation.period ? ` / ${opp.compensation.period}` : ''}`;
  }

  const appUrl = opp.applicationUrl || opp.sourceUrl || '';
  const origUrl = opp.source?.originalUrl || opp.sourceUrl || appUrl;
  const rawVerStatus = opp.verificationStatus ? normalizeJobVerificationStatus(opp.verificationStatus) : undefined;
  const verificationStatus: JobVerificationStatus = isExpired
    ? 'Expired'
    : opp.status === 'source_unavailable' || opp.status === 'Source Unavailable'
      ? 'Link Unavailable'
      : rawVerStatus || (opp.isVerified === true ? 'Verified' : 'Pending Verification');
  const isVerified = verificationStatus === 'Verified';

  const pubDate = opp.postedDate || opp.createdAt || '';
  const expDate = opp.deadline || opp.applicationDeadline || 'Not Specified';
  // Never generate artificial verification dates
  const lastVerDate =
    verificationStatus === 'Pending Verification'
      ? ''
      : (opp.lastVerifiedDate || '');

  return {
    id: opp.id,
    slug: slugify(opp.title),
    title: opp.title,
    company: opp.organization,
    employer: opp.organization,
    companyLogo: opp.organizationLogo,
    location: opp.location,
    workMode: opp.workMode || 'On-site',
    type: opp.subCategory || (opp.type === 'internship' ? 'Internship' : 'Full-time'),
    sector: opp.sector || 'Biotechnology & Life Sciences',
    experienceLevel: opp.experience || 'Not Specified',
    qualification: opp.qualification || opp.qualifications?.join(', ') || opp.eligibility || 'Relevant Degree in Life Sciences',
    salary,
    postedDate: pubDate,
    deadline: expDate,
    publicationDate: pubDate,
    expiryDate: expDate,
    description: opp.description || '',
    responsibilities: opp.responsibilities || [],
    requirements: opp.requirements || opp.qualifications || [],
    skills: opp.skills || [],
    benefits: (opp as any).benefits || [],
    sourceName: opp.source?.name || opp.sourceName || 'Submitted Opportunity Feed',
    sourceUrl: opp.source?.originalUrl || opp.sourceUrl || appUrl,
    originalJobUrl: origUrl,
    applicationUrl: appUrl,
    lastVerificationDate: lastVerDate,
    verificationStatus,
    verificationNotes: undefined,
    status,
    isExpired,
    isClosed,
    isClosingSoon,
    featured: !!opp.featured,
    isVerified,
    daysLeft,
    branches: opp.branches || ['biotechnology']
  };
}

export interface UnifiedJobsOptions {
  /** Include job-type records from local opportunityStore (default true when contextJobs is omitted). */
  includeOpportunityStore?: boolean;
  /** Alias for includeOpportunityStore. */
  includeOpportunities?: boolean;
  /** Fall back to static SEED_JOBS when contextJobs is empty/omitted (default true when contextJobs is omitted). */
  allowSeedFallback?: boolean;
  /** When true, treats contextJobs as authoritative backend data (disables SEED_JOBS fallback). */
  isHydrated?: boolean;
}

/**
 * Returns unified job listings.
 * When live database jobs are passed from AppContext (with isHydrated: true / allowSeedFallback: false),
 * avoids polluting the Jobs list with static seeds or non-job items (workshops/courses/internships).
 */
export function getAllUnifiedJobs(
  contextJobs?: Job[],
  options?: UnifiedJobsOptions
): UnifiedJob[] {
  const result: UnifiedJob[] = [];
  const seenIds = new Set<string>();
  const isContextProvided = contextJobs !== undefined;
  const allowSeedFallback =
    options?.isHydrated !== undefined
      ? !options.isHydrated
      : (options?.allowSeedFallback ?? !isContextProvided);
  const includeOpportunityStore =
    options?.includeOpportunities !== undefined
      ? options.includeOpportunities
      : (options?.includeOpportunityStore ?? !isContextProvided);

  // 1. Context jobs (authoritative DB data when provided) or optional seed fallback
  const baseJobs =
    contextJobs && contextJobs.length > 0
      ? contextJobs
      : allowSeedFallback
        ? SEED_JOBS
        : [];
  for (const j of baseJobs) {
    if (!seenIds.has(j.id)) {
      result.push(mapJobToUnified(j));
      seenIds.add(j.id);
    }
  }

  // 2. Optionally merge ONLY job-type opportunities (never courses, workshops, or internships)
  if (includeOpportunityStore) {
    let opps: Opportunity[] = [];
    try {
      opps = opportunityStore.getAllOpportunities();
    } catch {
      opps = allowSeedFallback ? SEED_OPPORTUNITIES : [];
    }
    if ((!opps || opps.length === 0) && allowSeedFallback) {
      opps = SEED_OPPORTUNITIES;
    }

    for (const opp of opps) {
      const oppType = String(opp.type || '').toLowerCase();
      const isJobOpportunity = oppType === 'job' || oppType === 'biotech_job';
      if (!isJobOpportunity) continue;
      if (!seenIds.has(opp.id)) {
        result.push(mapOpportunityToUnified(opp));
        seenIds.add(opp.id);
      }
    }
  }

  return result;
}

export interface JobFilterCriteria {
  search?: string;
  sector?: string;
  location?: string;
  qualification?: string;
  experienceLevel?: string;
  experience?: string;
  type?: string;
  verificationStatus?: string;
  includeExpired?: boolean;
}

export interface JobFilterOptions {
  sectors: string[];
  locations: string[];
  qualifications: string[];
  experienceLevels: string[];
  types: string[];
  verificationStatuses: JobVerificationStatus[];
}

function normalizeFilterToken(value?: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[-–—_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function uniqueSortedValues(values: Array<string | undefined | null>): string[] {
  const seen = new Map<string, string>();
  for (const raw of values) {
    const clean = String(raw || '').trim();
    if (!clean || clean.toLowerCase() === 'not specified') continue;
    const key = normalizeFilterToken(clean);
    if (key && !seen.has(key)) {
      seen.set(key, clean);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

function matchesNormalizedField(itemValue: string | undefined, selectedFilter: string | undefined): boolean {
  const f = normalizeFilterToken(selectedFilter);
  if (!f || f === 'all') return true;
  const item = normalizeFilterToken(itemValue);
  if (!item || item === 'not specified') return false;
  return item === f || item.includes(f);
}

function matchesExperienceFilter(itemExp: string | undefined, selectedExp: string | undefined): boolean {
  const f = normalizeFilterToken(selectedExp);
  if (!f || f === 'all') return true;
  const item = normalizeFilterToken(itemExp);
  if (!item || item === 'not specified') return false;

  if (item === f || item.includes(f) || f.includes(item)) return true;

  const isFresherFilter = f.includes('fresher') || f.includes('0 1') || f.includes('entry');
  const isMidFilter = f.includes('mid') || f.includes('2 5') || f.includes('1 3');
  const isSeniorFilter = f.includes('senior') || f.includes('5+') || f.includes('lead') || f.includes('principal');

  if (isFresherFilter) {
    return item.includes('fresher') || item.includes('0 1') || item.includes('0 2') || item.includes('entry') || item.includes('graduate');
  }
  if (isMidFilter) {
    return item.includes('mid') || item.includes('2 5') || item.includes('1 3') || item.includes('2 4') || item.includes('3 5') || item.includes('experienced');
  }
  if (isSeniorFilter) {
    return item.includes('senior') || item.includes('5+') || item.includes('lead') || item.includes('principal') || item.includes('7+') || item.includes('8+');
  }

  return false;
}

/**
 * Extracts real, data-backed filter option values from loaded jobs so dropdowns
 * never advertise bogus categories or experience levels absent from the catalog.
 */
export function extractJobFilterOptions(jobs: UnifiedJob[]): JobFilterOptions {
  const sectors = uniqueSortedValues(jobs.map((j) => j.sector));
  const locations = uniqueSortedValues(jobs.map((j) => j.location));
  const qualifications = uniqueSortedValues(jobs.map((j) => j.qualification));
  const experienceLevels = uniqueSortedValues(jobs.map((j) => j.experienceLevel));
  const types = uniqueSortedValues(jobs.map((j) => j.type));
  const statusOrder: JobVerificationStatus[] = [
    'Verified',
    'Pending Verification',
    'Link Unavailable',
    'Expired',
    'Rejected',
  ];
  const presentStatuses = new Set(jobs.map((j) => j.verificationStatus));
  const verificationStatuses = statusOrder.filter((s) => presentStatuses.has(s));

  return {
    sectors,
    locations,
    qualifications,
    experienceLevels,
    types,
    verificationStatuses,
  };
}

/**
 * Pure, deterministic multi-filter matcher for Jobs.
 * Applies strict AND semantics across every active filter dimension.
 */
export function filterUnifiedJobs(
  jobs: UnifiedJob[],
  criteria: JobFilterCriteria
): UnifiedJob[] {
  const search = (criteria.search || '').trim().toLowerCase();
  const verificationStatus = (criteria.verificationStatus || 'All').trim();
  const statusLower = verificationStatus.toLowerCase();
  const includeExpired = criteria.includeExpired !== false || statusLower === 'expired';
  const effectiveExp = criteria.experienceLevel ?? criteria.experience;

  return jobs.filter((job) => {
    if (!includeExpired && (job.isExpired || job.verificationStatus === 'Expired')) {
      return false;
    }

    if (search) {
      const haystack = [
        job.title,
        job.company,
        job.employer,
        job.location,
        job.sector,
        job.qualification,
        job.experienceLevel,
        job.type,
        job.sourceName,
        job.description,
        ...(job.skills || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    if (!matchesNormalizedField(job.sector, criteria.sector)) {
      return false;
    }

    if (!matchesNormalizedField(job.location, criteria.location)) {
      return false;
    }

    if (!matchesNormalizedField(job.qualification, criteria.qualification)) {
      return false;
    }

    if (!matchesExperienceFilter(job.experienceLevel, effectiveExp)) {
      return false;
    }

    if (!matchesNormalizedField(job.type, criteria.type)) {
      return false;
    }

    if (statusLower && statusLower !== 'all') {
      if (statusLower === 'active') {
        if (
          job.isExpired ||
          job.isClosed ||
          job.verificationStatus === 'Expired' ||
          job.verificationStatus === 'Rejected' ||
          job.verificationStatus === 'Link Unavailable'
        ) {
          return false;
        }
      } else if (statusLower === 'expired') {
        if (!job.isExpired && job.verificationStatus !== 'Expired') {
          return false;
        }
      } else if (job.verificationStatus.toLowerCase() !== statusLower) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Lookup a job by ID or slug. Returns null if not found.
 */
export function getJobByIdOrSlug(idOrSlug: string, contextJobs?: Job[]): UnifiedJob | null {
  if (!idOrSlug) return null;
  const target = idOrSlug.trim().toLowerCase();

  const allJobs = getAllUnifiedJobs(contextJobs, {
    includeOpportunityStore: true,
    allowSeedFallback: true,
  });

  // Exact ID match
  const byId = allJobs.find(j => j.id.toLowerCase() === target);
  if (byId) return byId;

  // Exact Slug match
  const bySlug = allJobs.find(j => j.slug.toLowerCase() === target);
  if (bySlug) return bySlug;

  // Relaxed slug match (e.g., partial match or prefix)
  const byRelaxedSlug = allJobs.find(j => 
    j.slug.toLowerCase().includes(target) || target.includes(j.slug.toLowerCase())
  );
  if (byRelaxedSlug) return byRelaxedSlug;

  return null;
}

/**
 * Validates whether an application URL is genuine and actionable.
 * Disables expired, closed, rejected, or link-unavailable listings.
 */
export function isApplicationLinkActionable(job: UnifiedJob): boolean {
  if (job.isExpired || job.isClosed) return false;
  if (
    job.verificationStatus === 'Expired' ||
    job.verificationStatus === 'Link Unavailable' ||
    job.verificationStatus === 'Rejected'
  ) {
    return false;
  }
  if (job.deadline) {
    const parsed = new Date(job.deadline);
    if (!isNaN(parsed.getTime())) {
      parsed.setHours(23, 59, 59, 999);
      if (parsed.getTime() < Date.now()) {
        return false;
      }
    }
  }
  if (!job.applicationUrl) return false;
  const url = job.applicationUrl.trim();
  if (url === '#' || url === '' || url.startsWith('javascript:')) return false;
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/');
}

/**
 * Determines whether BIO-INEXA Quick Apply can be used for a job listing.
 * Blocks expired, closed, rejected, link-unavailable, and unverified/pending jobs.
 */
export function isJobQuickApplyAllowed(job: UnifiedJob): boolean {
  if (job.isExpired || job.isClosed) return false;
  return job.verificationStatus === 'Verified';
}

export interface ApplicationDestinationInfo {
  destinationUrl: string;
  domain: string;
  isExternal: boolean;
  isOfficialDomain: boolean;
  isSuspicious: boolean;
  warning?: string;
  warningMessage?: string;
}

/**
 * Parses and evaluates an application destination for user safety and transparency.
 */
export function parseApplicationDestination(job: UnifiedJob): ApplicationDestinationInfo {
  const url = (job.applicationUrl || '').trim();
  if (!url) {
    const msg = 'No application link has been specified for this opening.';
    return {
      destinationUrl: '',
      domain: 'Not Specified',
      isExternal: false,
      isOfficialDomain: false,
      isSuspicious: false,
      warning: msg,
      warningMessage: msg
    };
  }

  let domain = 'external-portal';
  try {
    const parsed = new URL(url);
    domain = parsed.hostname;
  } catch {
    domain = url.replace(/^https?:\/\//, '').split('/')[0] || 'external';
  }

  const isExternal = true;
  const dLower = domain.toLowerCase();
  const uLower = url.toLowerCase();

  const isOfficialDomain = (
    dLower.includes('biocon.com') ||
    dLower.includes('igib.res.in') ||
    dLower.includes('seruminstitute.com') ||
    dLower.includes('drreddys.com') ||
    dLower.includes('syngeneintl.com') ||
    dLower.includes('iisc.ac.in') ||
    dLower.includes('cdri.res.in') ||
    dLower.includes('ccmb.res.in') ||
    dLower.includes('ncbs.res.in') ||
    dLower.includes('thsti.res.in') ||
    dLower.includes('nibmg.ac.in') ||
    dLower.includes('rcb.res.in') ||
    dLower.includes('gov.in') ||
    dLower.includes('res.in') ||
    dLower.includes('ac.in') ||
    dLower.includes('edu') ||
    dLower.includes('org')
  );

  const isShortener = (
    dLower.includes('bit.ly') ||
    dLower.includes('tinyurl') ||
    dLower.includes('goo.gl') ||
    dLower.includes('is.gd')
  );

  const hasFeeKeywords = (
    uLower.includes('pay-') ||
    uLower.includes('pay.') ||
    uLower.includes('/pay') ||
    uLower.includes('fee') ||
    uLower.includes('deposit') ||
    uLower.includes('money')
  );

  const isShortenerOrFee = isShortener || hasFeeKeywords;
  const isSuspicious = isShortenerOrFee || !job.isVerified;

  let warningMessage: string | undefined;
  if (isShortener) {
    warningMessage = 'CRITICAL WARNING: This destination URL uses a URL shortener service. Legitimate employers provide direct canonical links.';
  } else if (hasFeeKeywords) {
    warningMessage = 'CRITICAL WARNING: This destination references fee or payment terms. Legitimate life science employers never charge registration, interview, or processing fees.';
  } else if (!job.isVerified) {
    warningMessage = 'This listing is pending audit by BIO-INEXA administrators. Verify employer credentials before submitting personal documents.';
  }

  return {
    destinationUrl: url,
    domain,
    isExternal,
    isOfficialDomain,
    isSuspicious,
    warning: warningMessage,
    warningMessage
  };
}
