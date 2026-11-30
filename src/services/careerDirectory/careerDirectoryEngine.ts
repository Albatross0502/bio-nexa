import type {
  CareerDirectorySummary,
  EmployerCategory,
  EmployerRecord,
  EmployerSuggestionInput,
  JobFamily,
  LocationPresenceType,
  LocationRecord,
  QualificationRecord,
  RoleRecord,
  SalaryRangeRecord,
  SectorRecord,
  SkillRecord,
  SourceRecord,
  StatisticRecord,
  WorkType,
} from '../../types/careerDirectory';

import summaryJson from '../../data/careerDirectory/summary.json';
import sectorsJson from '../../data/careerDirectory/sectors.json';
import employersJson from '../../data/careerDirectory/employers.json';
import rolesJson from '../../data/careerDirectory/roles.json';
import locationsJson from '../../data/careerDirectory/locations.json';
import statisticsJson from '../../data/careerDirectory/statistics.json';
import skillsJson from '../../data/careerDirectory/skills.json';
import qualificationsJson from '../../data/careerDirectory/qualifications.json';
import salaryRangesJson from '../../data/careerDirectory/salary_ranges.json';
import sourcesJson from '../../data/careerDirectory/sources.json';

export const STATIC_SUMMARY = summaryJson as CareerDirectorySummary;
export const STATIC_SECTORS = sectorsJson as SectorRecord[];
export const STATIC_EMPLOYERS = employersJson as EmployerRecord[];
export const STATIC_ROLES = rolesJson as RoleRecord[];
export const STATIC_LOCATIONS = locationsJson as LocationRecord[];
export const STATIC_STATISTICS = statisticsJson as StatisticRecord[];
export const STATIC_SKILLS = skillsJson as SkillRecord[];
export const STATIC_QUALIFICATIONS = qualificationsJson as QualificationRecord[];
export const STATIC_SALARY_RANGES = salaryRangesJson as SalaryRangeRecord[];
export const STATIC_SOURCES = sourcesJson as SourceRecord[];

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EmployerFilterParams {
  q?: string;
  sectorId?: string;
  category?: string;
  state?: string;
  city?: string;
  jobFamily?: string;
  verificationStatus?: string;
  page?: number;
  limit?: number;
}

export interface RoleFilterParams {
  q?: string;
  jobFamily?: string;
  workType?: string;
  sectorId?: string;
  qualificationId?: string;
  skill?: string;
  experienceLevel?: string;
  page?: number;
  limit?: number;
}

export interface LocationFilterParams {
  q?: string;
  state?: string;
  locationType?: string;
  tierLabel?: string;
  sectorId?: string;
  page?: number;
  limit?: number;
}

export interface CareerExplorerRequest {
  qualificationId?: string;
  workInterests?: Array<WorkType | JobFamily | string>;
  skills?: string[];
  preferredSectorId?: string;
  experienceLevel?: string;
  limit?: number;
}

export interface CareerExplorerMatch {
  role: RoleRecord;
  matchScore: number;
  matchTier: 'Strong Fit' | 'Good Fit' | 'Adjacent Exploratory Fit';
  matchedReasons: string[];
  salaryBand: SalaryRangeRecord | null;
  exampleEmployers: Array<{
    id: string;
    name: string;
    headquarters: string;
    headquartersState: string;
    sectorName: string;
    officialWebsite: string;
    officialCareersUrl: string | null;
  }>;
  relevantSectors: Array<{ id: string; name: string; ecosystemScope: string }>;
}

export interface UnifiedSearchResult {
  query: string;
  employers: EmployerRecord[];
  roles: RoleRecord[];
  sectors: SectorRecord[];
  locations: LocationRecord[];
  counts: {
    employers: number;
    roles: number;
    sectors: number;
    locations: number;
  };
}

function norm(v?: string | null): string {
  return String(v || '').trim().toLowerCase();
}

export function paginateList<T>(items: T[], pageRaw = 1, limitRaw = 24): PaginatedResult<T> {
  const limit = Math.max(1, Math.min(200, Number(limitRaw) || 24));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Number(pageRaw) || 1));
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

export function buildDirectorySummary(employers: EmployerRecord[] = STATIC_EMPLOYERS): CareerDirectorySummary {
  const verifiedEmployers = employers.filter((e) => e.verificationStatus === 'Verified').length;
  const partiallyVerifiedEmployers = employers.filter((e) => e.verificationStatus === 'Partially Verified').length;
  return {
    ...STATIC_SUMMARY,
    counts: {
      ...STATIC_SUMMARY.counts,
      employers: employers.length,
      verifiedEmployers,
      partiallyVerifiedEmployers,
      roles: STATIC_ROLES.length,
      locations: STATIC_LOCATIONS.length,
      sectors: STATIC_SECTORS.length,
      skills: STATIC_SKILLS.length,
      qualifications: STATIC_QUALIFICATIONS.length,
      statistics: STATIC_STATISTICS.length,
      sources: STATIC_SOURCES.length,
      salaryRanges: STATIC_SALARY_RANGES.length,
    },
  };
}

export function filterEmployers(
  employers: EmployerRecord[],
  params: EmployerFilterParams = {},
): PaginatedResult<EmployerRecord> {
  const q = norm(params.q);
  const sectorId = norm(params.sectorId);
  const category = norm(params.category);
  const state = norm(params.state);
  const city = norm(params.city);
  const jobFamily = norm(params.jobFamily);
  const verificationStatus = norm(params.verificationStatus);

  const filtered = employers.filter((emp) => {
    if (sectorId && sectorId !== 'all' && norm(emp.sectorId) !== sectorId) return false;
    if (category && category !== 'all' && norm(emp.category) !== category) return false;
    if (verificationStatus && verificationStatus !== 'all' && norm(emp.verificationStatus) !== verificationStatus) {
      return false;
    }
    if (state && state !== 'all') {
      const stateHit =
        norm(emp.headquartersState) === state ||
        emp.verifiedLocations.some((l) => norm(l.state) === state);
      if (!stateHit) return false;
    }
    if (city && city !== 'all') {
      const cityHit =
        norm(emp.headquarters) === city ||
        emp.verifiedLocations.some((l) => norm(l.city) === city);
      if (!cityHit) return false;
    }
    if (jobFamily && jobFamily !== 'all') {
      if (!emp.commonJobFamilies.some((jf) => norm(jf) === jobFamily)) return false;
    }
    if (q) {
      const haystack = [
        emp.name,
        ...emp.alternateNames,
        emp.category,
        emp.sectorName,
        emp.description,
        emp.headquarters,
        emp.headquartersState,
        ...emp.biotechActivities,
        ...emp.usefulSkills,
        ...emp.commonJobFamilies,
        ...emp.verifiedLocations.map((l) => `${l.city} ${l.state} ${l.presenceType}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return paginateList(filtered, params.page, params.limit);
}

export function filterRoles(roles: RoleRecord[], params: RoleFilterParams = {}): PaginatedResult<RoleRecord> {
  const q = norm(params.q);
  const jobFamily = norm(params.jobFamily);
  const workType = norm(params.workType);
  const sectorId = norm(params.sectorId);
  const qualificationId = norm(params.qualificationId);
  const skill = norm(params.skill);
  const experienceLevel = norm(params.experienceLevel);

  const filtered = roles.filter((role) => {
    if (jobFamily && jobFamily !== 'all' && norm(role.jobFamily) !== jobFamily) return false;
    if (workType && workType !== 'all' && norm(role.workType) !== workType) return false;
    if (sectorId && sectorId !== 'all' && !role.relevantSectorIds.some((s) => norm(s) === sectorId)) {
      return false;
    }
    if (qualificationId && qualificationId !== 'all' && !role.qualificationIds.some((qid) => norm(qid) === qualificationId)) {
      return false;
    }
    if (experienceLevel && experienceLevel !== 'all' && norm(role.typicalExperienceLevel) !== experienceLevel) {
      return false;
    }
    if (skill && skill !== 'all') {
      const skillHit = [...role.technicalSkills, ...role.professionalSkills].some((sk) =>
        norm(sk).includes(skill),
      );
      if (!skillHit) return false;
    }
    if (q) {
      const haystack = [
        role.title,
        role.jobFamily,
        role.workType,
        role.workDescription,
        role.workEnvironment,
        ...role.technicalSkills,
        ...role.professionalSkills,
        ...role.commonQualifications,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return paginateList(filtered, params.page, params.limit);
}

export function filterLocations(
  locations: LocationRecord[],
  params: LocationFilterParams = {},
): PaginatedResult<LocationRecord> {
  const q = norm(params.q);
  const state = norm(params.state);
  const locationType = norm(params.locationType);
  const tierLabel = norm(params.tierLabel);
  const sectorId = norm(params.sectorId);

  const filtered = locations.filter((loc) => {
    if (state && state !== 'all' && norm(loc.state) !== state) return false;
    if (locationType && locationType !== 'all' && norm(loc.locationType) !== locationType) return false;
    if (tierLabel && tierLabel !== 'all' && norm(loc.tierLabel) !== tierLabel) return false;
    if (sectorId && sectorId !== 'all' && !loc.relevantSectorIds.some((s) => norm(s) === sectorId)) {
      return false;
    }
    if (q) {
      const haystack = [
        loc.name,
        loc.city,
        loc.state,
        loc.locationType,
        loc.tierLabel,
        loc.supportedActivity,
        ...loc.associatedEmployerNames,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return paginateList(filtered, params.page, params.limit);
}

export function unifiedSearch(
  query: string,
  employers: EmployerRecord[] = STATIC_EMPLOYERS,
): UnifiedSearchResult {
  const q = norm(query);
  if (!q) {
    return {
      query: '',
      employers: employers.slice(0, 6),
      roles: STATIC_ROLES.slice(0, 6),
      sectors: STATIC_SECTORS.slice(0, 6),
      locations: STATIC_LOCATIONS.slice(0, 6),
      counts: {
        employers: employers.length,
        roles: STATIC_ROLES.length,
        sectors: STATIC_SECTORS.length,
        locations: STATIC_LOCATIONS.length,
      },
    };
  }

  const empRes = filterEmployers(employers, { q, page: 1, limit: 12 });
  const roleRes = filterRoles(STATIC_ROLES, { q, page: 1, limit: 12 });
  const locRes = filterLocations(STATIC_LOCATIONS, { q, page: 1, limit: 12 });
  const secMatches = STATIC_SECTORS.filter((s) =>
    [s.name, s.shortName, s.ecosystemScope, s.overview, s.whatItDoes, ...s.productsAndServices]
      .join(' ')
      .toLowerCase()
      .includes(q),
  );

  return {
    query: query.trim(),
    employers: empRes.items,
    roles: roleRes.items,
    sectors: secMatches.slice(0, 8),
    locations: locRes.items,
    counts: {
      employers: empRes.total,
      roles: roleRes.total,
      sectors: secMatches.length,
      locations: locRes.total,
    },
  };
}

export function matchCareerExplorer(
  request: CareerExplorerRequest,
  employers: EmployerRecord[] = STATIC_EMPLOYERS,
): {
  matches: CareerExplorerMatch[];
  qualification: QualificationRecord | null;
  totalEvaluated: number;
} {
  const qualId = norm(request.qualificationId);
  const qualification = qualId
    ? STATIC_QUALIFICATIONS.find((q) => norm(q.id) === qualId) || null
    : null;
  const interests = (request.workInterests || []).map(norm).filter(Boolean);
  const selectedSkills = (request.skills || []).map(norm).filter(Boolean);
  const preferredSector = norm(request.preferredSectorId);
  const expFilter = norm(request.experienceLevel);

  const salaryMap = new Map(STATIC_SALARY_RANGES.map((s) => [s.id, s]));
  const employerMap = new Map(employers.map((e) => [e.id, e]));
  const sectorMap = new Map(STATIC_SECTORS.map((s) => [s.id, s]));

  const scored: CareerExplorerMatch[] = [];

  for (const role of STATIC_ROLES) {
    let score = 0;
    const reasons: string[] = [];

    if (qualId) {
      if (role.qualificationIds.some((id) => norm(id) === qualId)) {
        score += 42;
        reasons.push(`Commonly aligned with ${qualification?.name || request.qualificationId}`);
      } else if (qualification && qualification.alignedJobFamilies.includes(role.jobFamily)) {
        score += 18;
        reasons.push(`Adjacent job family for ${qualification.name}`);
      }
    } else {
      score += 15;
    }

    if (interests.length > 0) {
      const workTypeMatch = interests.some((i) => norm(role.workType).includes(i) || i.includes(norm(role.workType)));
      const familyMatch = interests.some((i) => norm(role.jobFamily).includes(i) || i.includes(norm(role.jobFamily)));
      if (workTypeMatch) {
        score += 28;
        reasons.push(`Matches ${role.workType} work preference`);
      }
      if (familyMatch) {
        score += 24;
        reasons.push(`Aligned with ${role.jobFamily}`);
      }
    }

    if (selectedSkills.length > 0) {
      const roleSkillText = [...role.technicalSkills, ...role.professionalSkills, role.workDescription]
        .join(' ')
        .toLowerCase();
      const matchedSkills: string[] = [];
      for (const sk of selectedSkills) {
        const tokens = sk.split(/[^a-z0-9+]+/).filter((t) => t.length >= 2);
        const isHit =
          roleSkillText.includes(sk) ||
          (tokens.length > 0 && tokens.some((tok) => roleSkillText.includes(tok)));
        if (isHit) {
          matchedSkills.push(sk);
        }
      }
      if (matchedSkills.length > 0) {
        score += Math.min(30, matchedSkills.length * 12);
        reasons.push(`Uses ${matchedSkills.length} of your selected skills`);
      }
    }

    if (preferredSector && preferredSector !== 'all') {
      if (role.relevantSectorIds.some((s) => norm(s) === preferredSector)) {
        score += 18;
        const sec = sectorMap.get(request.preferredSectorId || '');
        if (sec) reasons.push(`Active in ${sec.shortName}`);
      }
    }

    if (expFilter && expFilter !== 'all') {
      if (
        norm(role.typicalExperienceLevel) === expFilter ||
        norm(role.typicalExperienceLevel).includes(expFilter)
      ) {
        score += 12;
        reasons.push(`Matches ${role.typicalExperienceLevel}`);
      }
    }

    // Filter out near-zero irrelevant matches when filters are active
    const hasFilters = Boolean(qualId || interests.length || selectedSkills.length || (preferredSector && preferredSector !== 'all'));
    if (hasFilters && score < 24) continue;

    const matchTier: CareerExplorerMatch['matchTier'] =
      score >= 65 ? 'Strong Fit' : score >= 40 ? 'Good Fit' : 'Adjacent Exploratory Fit';

    const exampleEmployers = role.exampleEmployerIds
      .map((id) => employerMap.get(id))
      .filter((e): e is EmployerRecord => Boolean(e))
      .slice(0, 4)
      .map((e) => ({
        id: e.id,
        name: e.name,
        headquarters: e.headquarters,
        headquartersState: e.headquartersState,
        sectorName: e.sectorName,
        officialWebsite: e.officialWebsite,
        officialCareersUrl: e.officialCareersUrl,
      }));

    const relevantSectors = role.relevantSectorIds
      .map((sid) => sectorMap.get(sid))
      .filter((s): s is SectorRecord => Boolean(s))
      .map((s) => ({ id: s.id, name: s.name, ecosystemScope: s.ecosystemScope }));

    scored.push({
      role,
      matchScore: Math.min(100, score),
      matchTier,
      matchedReasons: reasons.length > 0 ? reasons : [`Core biotechnology track in ${role.jobFamily}`],
      salaryBand: salaryMap.get(role.indicativeSalaryBandId) || null,
      exampleEmployers,
      relevantSectors,
    });
  }

  scored.sort((a, b) => b.matchScore - a.matchScore || a.role.title.localeCompare(b.role.title));
  const limit = Math.max(1, Math.min(40, Number(request.limit) || 18));

  return {
    matches: scored.slice(0, limit),
    qualification,
    totalEvaluated: STATIC_ROLES.length,
  };
}

export const ALLOWED_EMPLOYER_CATEGORIES: EmployerCategory[] = [
  'Core Biotechnology',
  'Pharmaceutical / Biopharmaceutical',
  'CRO / CDMO',
  'Diagnostics / Genomics',
  'Bioinformatics / Computational Biology',
  'Agricultural / Plant Biotechnology',
  'Food / Industrial Biotechnology',
  'Clinical Research / Pharmacovigilance',
  'Quality / Regulatory / Scientific Services',
  'Medical Devices / Laboratory Technology',
  'Environmental Biotechnology',
  'Research / Public Institutions',
  'Academic / Research Organizations',
  'Other Relevant Life Sciences',
];

export const ALLOWED_LOCATION_TYPES: LocationPresenceType[] = [
  'Headquarters',
  'Manufacturing Facility',
  'Research Centre',
  'Laboratory',
  'Corporate Office',
  'General Operations',
  'Industry Cluster',
];

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateEmployerSuggestionInput(raw: Partial<EmployerSuggestionInput>): {
  valid: boolean;
  errors: string[];
  sanitized?: EmployerSuggestionInput;
} {
  const errors: string[] = [];
  const organizationName = String(raw.organizationName || '').trim().slice(0, 180);
  const category = String(raw.category || '').trim() as EmployerCategory;
  const sectorId = String(raw.sectorId || '').trim();
  const headquarters = String(raw.headquarters || '').trim().slice(0, 100);
  const headquartersState = String(raw.headquartersState || '').trim().slice(0, 100);
  const officialWebsite = String(raw.officialWebsite || '').trim().slice(0, 300);
  const officialCareersUrl = String(raw.officialCareersUrl || '').trim().slice(0, 300);
  const description = String(raw.description || '').trim().slice(0, 1200);
  const biotechActivities = String(raw.biotechActivities || '').trim().slice(0, 500);
  const submitterName = String(raw.submitterName || '').trim().slice(0, 120);
  const submitterEmail = String(raw.submitterEmail || '').trim().toLowerCase().slice(0, 180);
  const sourceReferenceUrl = String(raw.sourceReferenceUrl || '').trim().slice(0, 300);
  const notes = String(raw.notes || '').trim().slice(0, 600);

  if (organizationName.length < 2) errors.push('Organization name is required (at least 2 characters).');
  if (!ALLOWED_EMPLOYER_CATEGORIES.includes(category)) errors.push('Select a valid organization category.');
  if (!STATIC_SECTORS.some((s) => s.id === sectorId)) errors.push('Select a valid biotechnology sector.');
  if (headquarters.length < 2) errors.push('Headquarters city is required.');
  if (headquartersState.length < 2) errors.push('Headquarters state or UT is required.');
  if (!isSafeHttpUrl(officialWebsite)) errors.push('A valid official website URL (https://...) is required.');
  if (officialCareersUrl && !isSafeHttpUrl(officialCareersUrl)) {
    errors.push('Official careers URL must start with https:// or http://.');
  }
  if (sourceReferenceUrl && !isSafeHttpUrl(sourceReferenceUrl)) {
    errors.push('Source reference URL must start with https:// or http://.');
  }
  if (description.length < 20) errors.push('Provide a brief factual description (at least 20 characters).');
  if (submitterName.length < 2) errors.push('Your name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitterEmail)) errors.push('A valid contact email address is required.');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      organizationName,
      category,
      sectorId,
      headquarters,
      headquartersState,
      officialWebsite,
      officialCareersUrl: officialCareersUrl || undefined,
      description,
      biotechActivities: biotechActivities || undefined,
      submitterName,
      submitterEmail,
      sourceReferenceUrl: sourceReferenceUrl || undefined,
      notes: notes || undefined,
    },
  };
}
