import {
  DOCUMENT_CHECKLIST_ITEMS,
  MASTERS_COURSES_ITEMS,
  SCHOLARSHIP_DIRECTORY_ITEMS,
} from '../../data/scholarshipDirectoryData';
import type {
  MastersCourseFilterState,
  MastersCourseRecord,
  ScholarshipDirectoryRecord,
  ScholarshipFilterState,
} from '../../types/scholarshipDirectory';

export const DEFAULT_SCHOLARSHIP_FILTERS: ScholarshipFilterState = {
  search: '',
  country: 'all',
  category: 'all',
  degreeLevel: 'all',
  fundingType: 'all',
  fundingTier: 'all',
  applicationStatus: 'all',
  applicationYear: 'all',
};

export const DEFAULT_MASTERS_COURSE_FILTERS: MastersCourseFilterState = {
  search: '',
  country: 'all',
  university: 'all',
  category: 'all',
  duration: 'all',
  teachingLanguage: 'all',
};

export const DOCUMENT_CHECKLIST_STORAGE_KEY = 'bio_inexa_scholarship_document_checklist_v1';

export function filterScholarships(
  items: ScholarshipDirectoryRecord[],
  filters: ScholarshipFilterState
): ScholarshipDirectoryRecord[] {
  const q = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.country !== 'all' && item.country !== filters.country) {
      return false;
    }
    if (filters.category !== 'all' && item.category !== filters.category) {
      return false;
    }
    if (
      filters.degreeLevel !== 'all' &&
      !item.eligibleDegreeLevels.includes(filters.degreeLevel)
    ) {
      return false;
    }
    if (filters.fundingType !== 'all' && item.fundingType !== filters.fundingType) {
      return false;
    }
    if (filters.fundingTier !== 'all' && item.fundingTier !== filters.fundingTier) {
      return false;
    }
    if (
      filters.applicationStatus !== 'all' &&
      item.applicationStatus !== filters.applicationStatus
    ) {
      return false;
    }
    if (
      filters.applicationYear !== 'all' &&
      !item.applicationYears.includes(filters.applicationYear)
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        item.name,
        item.country,
        item.category,
        item.fundingType,
        item.fundingAmount,
        item.eligibilitySummary,
        item.eligibleCourses,
        item.overview,
        item.applicationPeriod,
        ...item.eligibleDegreeLevels,
        ...item.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function getScholarshipFilterFacets(items: ScholarshipDirectoryRecord[]) {
  const countries = Array.from(new Set(items.map((i) => i.country))).sort((a, b) => {
    if (a === 'India') return -1;
    if (b === 'India') return 1;
    return a.localeCompare(b);
  });
  const categories = Array.from(new Set(items.map((i) => i.category)));
  const degreeLevels = Array.from(
    new Set(items.flatMap((i) => i.eligibleDegreeLevels))
  ).sort((a, b) => a.localeCompare(b));
  const fundingTypes = Array.from(new Set(items.map((i) => i.fundingType))).sort((a, b) =>
    a.localeCompare(b)
  );
  const applicationStatuses = Array.from(
    new Set(items.map((i) => i.applicationStatus))
  ).sort((a, b) => a.localeCompare(b));
  const applicationYears = Array.from(
    new Set(items.flatMap((i) => i.applicationYears))
  ).sort((a, b) => a.localeCompare(b));

  return {
    countries,
    categories,
    degreeLevels,
    fundingTypes,
    applicationStatuses,
    applicationYears,
  };
}

export function getScholarshipBySlugOrId(
  slugOrId: string,
  items: ScholarshipDirectoryRecord[] = SCHOLARSHIP_DIRECTORY_ITEMS
): ScholarshipDirectoryRecord | null {
  const clean = decodeURIComponent((slugOrId || '').trim()).toLowerCase();
  if (!clean) return null;
  return (
    items.find((s) => s.slug.toLowerCase() === clean || s.id.toLowerCase() === clean) || null
  );
}

export function filterMastersCourses(
  items: MastersCourseRecord[],
  filters: MastersCourseFilterState
): MastersCourseRecord[] {
  const q = filters.search.trim().toLowerCase();

  return items.filter((course) => {
    if (filters.country !== 'all' && course.country !== filters.country) {
      return false;
    }
    if (filters.university !== 'all' && course.university !== filters.university) {
      return false;
    }
    if (filters.category !== 'all' && course.category !== filters.category) {
      return false;
    }
    if (filters.duration !== 'all' && course.durationFilter !== filters.duration) {
      return false;
    }
    if (
      filters.teachingLanguage !== 'all' &&
      course.languageFilter !== filters.teachingLanguage
    ) {
      return false;
    }
    if (q) {
      const haystack = [
        course.university,
        course.country,
        course.courseName,
        course.category,
        course.duration,
        course.teachingLanguage,
        course.overview,
        ...course.majorSubjects,
        ...course.scholarshipOpportunities,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function getMastersCourseFilterFacets(items: MastersCourseRecord[]) {
  return {
    countries: Array.from(new Set(items.map((c) => c.country))).sort((a, b) =>
      a.localeCompare(b)
    ),
    universities: Array.from(new Set(items.map((c) => c.university))).sort((a, b) =>
      a.localeCompare(b)
    ),
    categories: Array.from(new Set(items.map((c) => c.category))).sort((a, b) =>
      a.localeCompare(b)
    ),
    durations: Array.from(new Set(items.map((c) => c.durationFilter))).sort((a, b) =>
      a.localeCompare(b)
    ),
    teachingLanguages: Array.from(new Set(items.map((c) => c.languageFilter))).sort((a, b) =>
      a.localeCompare(b)
    ),
  };
}

export function getMastersCourseBySlugOrId(
  slugOrId: string,
  items: MastersCourseRecord[] = MASTERS_COURSES_ITEMS
): MastersCourseRecord | null {
  const clean = decodeURIComponent((slugOrId || '').trim()).toLowerCase();
  if (!clean) return null;
  return (
    items.find((c) => c.slug.toLowerCase() === clean || c.id.toLowerCase() === clean) || null
  );
}

export function hasActiveScholarshipFilters(filters: ScholarshipFilterState): boolean {
  return (
    Boolean(filters.search.trim()) ||
    filters.country !== 'all' ||
    filters.category !== 'all' ||
    filters.degreeLevel !== 'all' ||
    filters.fundingType !== 'all' ||
    filters.fundingTier !== 'all' ||
    filters.applicationStatus !== 'all' ||
    filters.applicationYear !== 'all'
  );
}

export function hasActiveMastersCourseFilters(filters: MastersCourseFilterState): boolean {
  return (
    Boolean(filters.search.trim()) ||
    filters.country !== 'all' ||
    filters.university !== 'all' ||
    filters.category !== 'all' ||
    filters.duration !== 'all' ||
    filters.teachingLanguage !== 'all'
  );
}

export function calculateChecklistProgress(
  completedIds: string[],
  totalItems: number = DOCUMENT_CHECKLIST_ITEMS.length
): { completedCount: number; totalCount: number; percentage: number } {
  const validSet = new Set(DOCUMENT_CHECKLIST_ITEMS.map((d) => d.id));
  const uniqueCompleted = Array.from(new Set(completedIds)).filter((id) => validSet.has(id));
  const completedCount = uniqueCompleted.length;
  const totalCount = Math.max(totalItems, 1);
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount: totalItems, percentage };
}

export function loadChecklistStateFromStorage(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DOCUMENT_CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(DOCUMENT_CHECKLIST_ITEMS.map((item) => item.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function saveChecklistStateToStorage(completedIds: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DOCUMENT_CHECKLIST_STORAGE_KEY, JSON.stringify(completedIds));
  } catch {
    // ignore storage quota errors
  }
}

export interface ScholarshipDirectorySummary {
  totalCount: number;
  indianCount: number;
  internationalCount: number;
  fullyFundedCount: number;
  activeOrOpenCount: number;
  uniqueCountryCount: number;
  countryBreakdown: Array<{ country: string; count: number }>;
}

export function isScholarshipActiveOrAppearing(item: ScholarshipDirectoryRecord): boolean {
  return (
    item.applicationStatus === 'Open (Check Entry Rules)' ||
    item.applicationStatus === 'Calls Appearing'
  );
}

export function getScholarshipDirectorySummary(
  items: readonly ScholarshipDirectoryRecord[]
): ScholarshipDirectorySummary {
  const countryMap = new Map<string, number>();
  let indianCount = 0;
  let internationalCount = 0;
  let fullyFundedCount = 0;
  let activeOrOpenCount = 0;

  for (const item of items) {
    if (item.category === 'Indian Scholarships') indianCount += 1;
    else internationalCount += 1;

    if (item.fundingTier === 'fully_funded') fullyFundedCount += 1;
    if (isScholarshipActiveOrAppearing(item)) activeOrOpenCount += 1;

    countryMap.set(item.country, (countryMap.get(item.country) || 0) + 1);
  }

  const countryBreakdown = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => {
      if (a.country === 'India') return -1;
      if (b.country === 'India') return 1;
      if (b.count !== a.count) return b.count - a.count;
      return a.country.localeCompare(b.country);
    });

  return {
    totalCount: items.length,
    indianCount,
    internationalCount,
    fullyFundedCount,
    activeOrOpenCount,
    uniqueCountryCount: countryMap.size,
    countryBreakdown,
  };
}

export function resolvePriorityShortlistCountry(
  relatedSlugs: readonly string[],
  items: readonly ScholarshipDirectoryRecord[] = SCHOLARSHIP_DIRECTORY_ITEMS
): string {
  for (const slug of relatedSlugs) {
    const match = items.find((s) => s.slug === slug);
    if (match?.country) {
      return match.country;
    }
  }
  return 'Worldwide';
}
