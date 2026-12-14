import type { UnifiedJob } from '../jobs/jobService';
import type { Internship } from '../../types';
import type { ScholarshipDirectoryRecord } from '../../types/scholarshipDirectory';
import type { UnifiedWorkshop } from '../../components/workshops/WorkshopCard';
import type { UnifiedCourse } from '../courses/courseHelpers';
import { isWorkshopRegistrationClosed } from '../workshops/workshopHelpers';
import { isCourseExpired, isCourseRegistrationClosed } from '../courses/courseHelpers';

export type JobSortOption = 'latest' | 'deadline' | 'title';
export type InternshipSortOption = 'deadline' | 'stipend' | 'title';
export type ScholarshipSortOption = 'recommended' | 'open_first' | 'country' | 'title';
export type WorkshopSortOption = 'upcoming' | 'deadline' | 'title';
export type CourseSortOption = 'featured' | 'deadline' | 'title';

function parseIsoOrDateMs(raw?: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /^(rolling|ongoing|tba|not specified|check official|varies)/i.test(trimmed)) {
    return null;
  }
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const ts = Date.parse(`${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}T23:59:59Z`);
    return Number.isNaN(ts) ? null : ts;
  }
  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

function parseNumericAmount(raw?: string | null): number {
  if (!raw) return -1;
  if (/unpaid|volunteer|nil|none|no stipend/i.test(raw)) return 0;
  const match = raw.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) return -1;
  const num = Number(match[1]);
  return Number.isFinite(num) ? num : -1;
}

export function normalizeDurationLabel(raw?: string | null): string {
  return (raw || '').trim().replace(/\s+/g, ' ');
}

export function extractUniqueDurations(items: Array<{ duration?: string | null }>): string[] {
  const map = new Map<string, string>();
  for (const item of items) {
    const label = normalizeDurationLabel(item.duration);
    if (!label || /^(tba|not specified|n\/a)$/i.test(label)) continue;
    const key = label.toLowerCase();
    if (!map.has(key)) map.set(key, label);
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
}

export function matchesDurationFilter(itemDuration: string | undefined | null, filter: string): boolean {
  if (!filter || filter === 'all') return true;
  return normalizeDurationLabel(itemDuration).toLowerCase() === filter.trim().toLowerCase();
}

export function sortJobs(jobs: UnifiedJob[], sortBy: JobSortOption): UnifiedJob[] {
  return [...jobs].sort((a, b) => {
    const aClosed = Boolean(a.isExpired || a.isClosed || a.verificationStatus === 'Expired');
    const bClosed = Boolean(b.isExpired || b.isClosed || b.verificationStatus === 'Expired');
    if (aClosed !== bClosed) return aClosed ? 1 : -1;

    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === 'deadline') {
      const aMs = parseIsoOrDateMs(a.deadline);
      const bMs = parseIsoOrDateMs(b.deadline);
      if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
      return a.title.localeCompare(b.title);
    }

    // 'latest': featured/verified first, then newest postedDate
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    const aPosted = parseIsoOrDateMs(a.postedDate) ?? 0;
    const bPosted = parseIsoOrDateMs(b.postedDate) ?? 0;
    if (aPosted !== bPosted) return bPosted - aPosted;
    return a.title.localeCompare(b.title);
  });
}

export function sortInternships(
  internships: Internship[],
  sortBy: InternshipSortOption
): Internship[] {
  return [...internships].sort((a, b) => {
    const aClosed = Boolean(a.isExpired || a.verificationStatus === 'Expired' || a.isActive === false);
    const bClosed = Boolean(b.isExpired || b.verificationStatus === 'Expired' || b.isActive === false);
    if (aClosed !== bClosed) return aClosed ? 1 : -1;

    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === 'stipend') {
      const aAmt = parseNumericAmount(a.stipend);
      const bAmt = parseNumericAmount(b.stipend);
      if (aAmt !== bAmt) return bAmt - aAmt;
      return a.title.localeCompare(b.title);
    }

    // 'deadline'
    const aMs = parseIsoOrDateMs(a.deadline);
    const bMs = parseIsoOrDateMs(b.deadline);
    if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
    if (aMs !== null && bMs === null) return -1;
    if (aMs === null && bMs !== null) return 1;
    return a.title.localeCompare(b.title);
  });
}

function getScholarshipStatusRank(status: ScholarshipDirectoryRecord['applicationStatus']): number {
  switch (status) {
    case 'Open (Check Entry Rules)':
      return 0;
    case 'Calls Appearing':
      return 1;
    case 'Varies by Region / Institution':
      return 2;
    case 'Check Official Portal':
      return 2;
    case 'Upcoming / Not Yet Open':
      return 3;
    case 'Closed (Monitor Next Cycle)':
      return 4;
    default:
      return 3;
  }
}

export function sortScholarships(
  scholarships: ScholarshipDirectoryRecord[],
  sortBy: ScholarshipSortOption
): ScholarshipDirectoryRecord[] {
  if (sortBy === 'recommended') {
    return [...scholarships];
  }
  return [...scholarships].sort((a, b) => {
    if (sortBy === 'title') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'country') {
      const countryCmp = a.country.localeCompare(b.country);
      return countryCmp !== 0 ? countryCmp : a.name.localeCompare(b.name);
    }
    // 'open_first'
    const rankDiff =
      getScholarshipStatusRank(a.applicationStatus) -
      getScholarshipStatusRank(b.applicationStatus);
    if (rankDiff !== 0) return rankDiff;
    if (a.fundingTier !== b.fundingTier) {
      return a.fundingTier === 'fully_funded' ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

export function sortWorkshops(
  workshops: UnifiedWorkshop[],
  sortBy: WorkshopSortOption
): UnifiedWorkshop[] {
  return [...workshops].sort((a, b) => {
    const aClosed = isWorkshopRegistrationClosed(a);
    const bClosed = isWorkshopRegistrationClosed(b);
    if (aClosed !== bClosed) return aClosed ? 1 : -1;

    if (sortBy === 'title') {
      return (a.title || '').localeCompare(b.title || '');
    }

    if (sortBy === 'deadline') {
      const aMs = parseIsoOrDateMs(a.registrationDeadline);
      const bMs = parseIsoOrDateMs(b.registrationDeadline);
      if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
      return (a.title || '').localeCompare(b.title || '');
    }

    // 'upcoming': soonest session date first
    const aDate = parseIsoOrDateMs(a.date);
    const bDate = parseIsoOrDateMs(b.date);
    if (aDate !== null && bDate !== null && aDate !== bDate) return aDate - bDate;
    if (aDate !== null && bDate === null) return -1;
    if (aDate === null && bDate !== null) return 1;
    return (a.title || '').localeCompare(b.title || '');
  });
}

export function sortCourses(
  courses: UnifiedCourse[],
  sortBy: CourseSortOption
): UnifiedCourse[] {
  return [...courses].sort((a, b) => {
    const aClosed = isCourseExpired(a) || isCourseRegistrationClosed(a);
    const bClosed = isCourseExpired(b) || isCourseRegistrationClosed(b);
    if (aClosed !== bClosed) return aClosed ? 1 : -1;

    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === 'deadline') {
      const aMs = parseIsoOrDateMs(a.registrationDeadline);
      const bMs = parseIsoOrDateMs(b.registrationDeadline);
      if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
      return a.title.localeCompare(b.title);
    }

    // 'featured'
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return a.title.localeCompare(b.title);
  });
}
