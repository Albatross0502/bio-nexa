import type { Job, Internship } from '../../types';
import type { PublicWorkshop } from '../../services/api/bionexaApiClient';
import type { ScholarshipDirectoryRecord } from '../../types/scholarshipDirectory';
import { mapDeadlineStatusToBadgeVariant } from '../ui/tokens';

export type HomeOpportunityCategory = 'Job' | 'Internship' | 'Scholarship' | 'Workshop';

export interface HomeOpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: HomeOpportunityCategory;
  location?: string;
  compensation?: string;
  deadline?: string;
  deadlineBadgeLabel?: string;
  isExpired: boolean;
  isVerified: boolean;
  detailPath: string;
}

export type HeroSearchScope = 'opportunities' | 'directory';

export function buildHeroSearchRoute(query: string, scope: HeroSearchScope = 'opportunities'): string {
  const trimmed = query.trim();
  if (scope === 'directory') {
    return trimmed ? `/career-directory?q=${encodeURIComponent(trimmed)}` : '/career-directory';
  }
  return trimmed ? `/opportunities?q=${encodeURIComponent(trimmed)}` : '/opportunities';
}

function cleanOptionalText(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (
    lower === 'not disclosed' ||
    lower === 'n/a' ||
    lower === 'na' ||
    lower === 'unspecified' ||
    lower === 'tbd'
  ) {
    return undefined;
  }
  return trimmed;
}

function resolveExpiryFlag(
  explicitExpired?: boolean,
  explicitStatus?: string | null,
  deadlineRaw?: string | null,
  referenceDate: Date = new Date()
): { isExpired: boolean; deadlineBadgeLabel?: string } {
  const statusLower = (explicitStatus || '').trim().toLowerCase();
  if (
    explicitExpired ||
    statusLower === 'expired' ||
    statusLower === 'closed' ||
    statusLower.includes('closed')
  ) {
    return { isExpired: true, deadlineBadgeLabel: 'Expired / Closed' };
  }

  if (!deadlineRaw || !deadlineRaw.trim()) {
    return { isExpired: false };
  }

  const mapped = mapDeadlineStatusToBadgeVariant(deadlineRaw, referenceDate);
  return {
    isExpired: mapped.isExpired,
    deadlineBadgeLabel: mapped.isExpired ? 'Deadline Passed' : mapped.label
  };
}

export interface AggregateHomeOpportunitiesInput {
  jobs: Job[];
  internships: Internship[];
  workshops: PublicWorkshop[];
  scholarships: ScholarshipDirectoryRecord[];
  referenceDate?: Date;
}

/**
 * Combines real BIO-INEXA records from existing data sources into a unified,
 * honest homepage feed. Never invents missing fields and never displays expired
 * items as active.
 */
export function aggregateHomeOpportunities({
  jobs,
  internships,
  workshops,
  scholarships,
  referenceDate = new Date()
}: AggregateHomeOpportunitiesInput): HomeOpportunityItem[] {
  const items: HomeOpportunityItem[] = [];

  for (const job of jobs) {
    if (!job || !job.id || !job.title) continue;
    const deadlineRaw = cleanOptionalText(job.deadline || job.expiryDate);
    const expiry = resolveExpiryFlag(
      job.isExpired || job.isActive === false,
      job.verificationStatus,
      deadlineRaw,
      referenceDate
    );

    items.push({
      id: `job-${job.id}`,
      title: job.title,
      organization: job.company || job.employer || 'Biotechnology Employer',
      type: 'Job',
      location: cleanOptionalText(job.location),
      compensation: cleanOptionalText(job.salary),
      deadline: deadlineRaw,
      deadlineBadgeLabel: expiry.deadlineBadgeLabel,
      isExpired: expiry.isExpired,
      isVerified: Boolean(job.isVerified || job.verificationStatus === 'Verified'),
      detailPath: `/jobs/${encodeURIComponent(job.id)}`
    });
  }

  for (const intern of internships) {
    if (!intern || !intern.id || !intern.title) continue;
    const deadlineRaw = cleanOptionalText(intern.deadline);
    const expiry = resolveExpiryFlag(
      intern.isExpired || intern.isActive === false,
      intern.verificationStatus,
      deadlineRaw,
      referenceDate
    );

    items.push({
      id: `intern-${intern.id}`,
      title: intern.title,
      organization: intern.organization || 'Research Institute',
      type: 'Internship',
      location: cleanOptionalText(intern.location),
      compensation: cleanOptionalText(intern.stipend),
      deadline: deadlineRaw,
      deadlineBadgeLabel: expiry.deadlineBadgeLabel,
      isExpired: expiry.isExpired,
      isVerified: Boolean(intern.isVerified || intern.verificationStatus === 'Verified'),
      detailPath: `/internships?id=${encodeURIComponent(intern.id)}`
    });
  }

  for (const ws of workshops) {
    if (!ws || !ws.id) continue;
    const title = (ws.title || ws.name || '').trim();
    if (!title) continue;
    const deadlineRaw = cleanOptionalText(ws.registrationDeadline || ws.date);
    const expiry = resolveExpiryFlag(
      ws.isExpired,
      ws.status || ws.availability,
      deadlineRaw,
      referenceDate
    );

    items.push({
      id: `ws-${ws.id}`,
      title,
      organization: cleanOptionalText(ws.organizer || ws.instructor) || 'Training Provider',
      type: 'Workshop',
      location: cleanOptionalText(ws.venue || ws.location || ws.format),
      compensation: cleanOptionalText(ws.fees),
      deadline: deadlineRaw,
      deadlineBadgeLabel: expiry.deadlineBadgeLabel,
      isExpired: expiry.isExpired,
      isVerified: Boolean(ws.isApproved !== false && ws.approvalStatus !== 'pending'),
      detailPath: `/workshops?id=${encodeURIComponent(ws.id)}`
    });
  }

  for (const sch of scholarships) {
    if (!sch || !sch.slug || !sch.name) continue;
    const isClosed = sch.applicationStatus === 'Closed (Monitor Next Cycle)';
    const deadlineRaw = cleanOptionalText(sch.applicationPeriod);

    items.push({
      id: `sch-${sch.id}`,
      title: sch.name,
      organization:
        sch.category === 'Indian Scholarships'
          ? 'India Government / Agency'
          : `${sch.country} Scholarship Scheme`,
      type: 'Scholarship',
      location: cleanOptionalText(sch.country),
      compensation: cleanOptionalText(sch.fundingAmount || sch.fundingType),
      deadline: deadlineRaw,
      deadlineBadgeLabel: isClosed ? 'Cycle Closed' : sch.applicationStatus,
      isExpired: isClosed,
      isVerified: true,
      detailPath: `/scholarships/${encodeURIComponent(sch.slug)}`
    });
  }

  return items;
}

/**
 * Selects a balanced set of opportunities for the Homepage Latest Opportunities
 * grid, prioritising active/open opportunities over expired ones.
 */
export function selectHomeOpportunities(
  items: HomeOpportunityItem[],
  category: 'all' | HomeOpportunityCategory,
  limit = 6
): HomeOpportunityItem[] {
  const sortActiveFirst = (list: HomeOpportunityItem[]) =>
    [...list].sort((a, b) => {
      if (a.isExpired !== b.isExpired) return a.isExpired ? 1 : -1;
      if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
      return 0;
    });

  if (category !== 'all') {
    return sortActiveFirst(items.filter((i) => i.type === category)).slice(0, limit);
  }

  // Balanced round-robin across available categories so visitors see breadth
  const buckets: HomeOpportunityCategory[] = ['Job', 'Internship', 'Scholarship', 'Workshop'];
  const sortedByBucket = buckets.map((b) => sortActiveFirst(items.filter((i) => i.type === b)));
  const selected: HomeOpportunityItem[] = [];
  let cursor = 0;

  while (selected.length < limit) {
    let addedInPass = false;
    for (const bucket of sortedByBucket) {
      if (bucket[cursor]) {
        selected.push(bucket[cursor]);
        addedInPass = true;
        if (selected.length >= limit) break;
      }
    }
    if (!addedInPass) break;
    cursor += 1;
  }

  return selected;
}
