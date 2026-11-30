import type {
  CareerDirectorySummary,
  EmployerRecord,
  EmployerSuggestionInput,
  LocationRecord,
  QualificationRecord,
  RoleRecord,
  SalaryRangeRecord,
  SectorRecord,
  SkillRecord,
  SourceRecord,
  StatisticRecord,
} from '../../types/careerDirectory';
import {
  buildDirectorySummary,
  filterEmployers,
  filterLocations,
  filterRoles,
  matchCareerExplorer,
  STATIC_EMPLOYERS,
  STATIC_LOCATIONS,
  STATIC_QUALIFICATIONS,
  STATIC_ROLES,
  STATIC_SALARY_RANGES,
  STATIC_SECTORS,
  STATIC_SKILLS,
  STATIC_SOURCES,
  STATIC_STATISTICS,
  unifiedSearch,
  type CareerExplorerMatch,
  type CareerExplorerRequest,
  type EmployerFilterParams,
  type LocationFilterParams,
  type PaginatedResult,
  type RoleFilterParams,
  type UnifiedSearchResult,
} from './careerDirectoryEngine';

function toQueryString(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      qs.set(k, String(v));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status})`);
  }
  return payload as T;
}

export const careerDirectoryApi = {
  async getSummary(): Promise<CareerDirectorySummary> {
    try {
      return await fetchJson<CareerDirectorySummary>('/api/career-directory/summary');
    } catch {
      return buildDirectorySummary(STATIC_EMPLOYERS);
    }
  },

  async searchUnified(q: string): Promise<UnifiedSearchResult> {
    try {
      return await fetchJson<UnifiedSearchResult>(
        `/api/career-directory/search${toQueryString({ q })}`,
      );
    } catch {
      return unifiedSearch(q, STATIC_EMPLOYERS);
    }
  },

  async listEmployers(params: EmployerFilterParams = {}): Promise<
    PaginatedResult<EmployerRecord> & {
      facets: { states: string[]; categories: string[]; jobFamilies: string[] };
    }
  > {
    try {
      return await fetchJson(`/api/career-directory/employers${toQueryString(params as Record<string, string | number | undefined>)}`);
    } catch {
      const res = filterEmployers(STATIC_EMPLOYERS, params);
      return {
        ...res,
        facets: {
          states: Array.from(new Set(STATIC_EMPLOYERS.map((e) => e.headquartersState))).sort(),
          categories: Array.from(new Set(STATIC_EMPLOYERS.map((e) => e.category))).sort(),
          jobFamilies: Array.from(new Set(STATIC_EMPLOYERS.flatMap((e) => e.commonJobFamilies))).sort(),
        },
      };
    }
  },

  async getEmployerById(idOrSlug: string): Promise<{
    employer: EmployerRecord;
    sector: SectorRecord | null;
    relatedRoles: RoleRecord[];
    sources: SourceRecord[];
  } | null> {
    try {
      return await fetchJson(`/api/career-directory/employers/${encodeURIComponent(idOrSlug)}`);
    } catch {
      const employer = STATIC_EMPLOYERS.find(
        (e) => e.id.toLowerCase() === idOrSlug.toLowerCase() || e.slug === idOrSlug.toLowerCase(),
      );
      if (!employer) return null;
      return {
        employer,
        sector: STATIC_SECTORS.find((s) => s.id === employer.sectorId) || null,
        relatedRoles: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(employer.sectorId)).slice(0, 8),
        sources: STATIC_SOURCES.filter((s) => employer.sourceIds.includes(s.id)),
      };
    }
  },

  async listSectors(): Promise<{ items: Array<SectorRecord & { employerCount: number; roleCount: number }> }> {
    try {
      return await fetchJson('/api/career-directory/sectors');
    } catch {
      return {
        items: STATIC_SECTORS.map((s) => ({
          ...s,
          employerCount: STATIC_EMPLOYERS.filter((e) => e.sectorId === s.id).length,
          roleCount: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(s.id)).length,
        })),
      };
    }
  },

  async getSectorById(idOrSlug: string): Promise<{
    sector: SectorRecord;
    employers: EmployerRecord[];
    roles: RoleRecord[];
    skills: SkillRecord[];
    qualifications: QualificationRecord[];
    sources: SourceRecord[];
  } | null> {
    try {
      return await fetchJson(`/api/career-directory/sectors/${encodeURIComponent(idOrSlug)}`);
    } catch {
      const sector = STATIC_SECTORS.find(
        (s) => s.id === idOrSlug || s.slug === idOrSlug.toLowerCase(),
      );
      if (!sector) return null;
      return {
        sector,
        employers: STATIC_EMPLOYERS.filter((e) => e.sectorId === sector.id),
        roles: STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(sector.id)),
        skills: STATIC_SKILLS.filter((sk) => sector.keySkillIds.includes(sk.id)),
        qualifications: STATIC_QUALIFICATIONS.filter((q) => sector.commonQualificationIds.includes(q.id)),
        sources: STATIC_SOURCES.filter((s) => sector.sourceIds.includes(s.id)),
      };
    }
  },

  async listRoles(params: RoleFilterParams = {}): Promise<
    PaginatedResult<RoleRecord> & {
      facets: { jobFamilies: string[]; workTypes: string[]; experienceLevels: string[] };
    }
  > {
    try {
      return await fetchJson(`/api/career-directory/roles${toQueryString(params as Record<string, string | number | undefined>)}`);
    } catch {
      const res = filterRoles(STATIC_ROLES, params);
      return {
        ...res,
        facets: {
          jobFamilies: Array.from(new Set(STATIC_ROLES.map((r) => r.jobFamily))).sort(),
          workTypes: Array.from(new Set(STATIC_ROLES.map((r) => r.workType))).sort(),
          experienceLevels: Array.from(new Set(STATIC_ROLES.map((r) => r.typicalExperienceLevel))),
        },
      };
    }
  },

  async getRoleById(idOrSlug: string): Promise<{
    role: RoleRecord;
    salaryBand: SalaryRangeRecord | null;
    sectors: SectorRecord[];
    exampleEmployers: EmployerRecord[];
    sources: SourceRecord[];
  } | null> {
    try {
      return await fetchJson(`/api/career-directory/roles/${encodeURIComponent(idOrSlug)}`);
    } catch {
      const role = STATIC_ROLES.find(
        (r) => r.id.toLowerCase() === idOrSlug.toLowerCase() || r.slug === idOrSlug.toLowerCase(),
      );
      if (!role) return null;
      return {
        role,
        salaryBand: STATIC_SALARY_RANGES.find((s) => s.id === role.indicativeSalaryBandId) || null,
        sectors: STATIC_SECTORS.filter((s) => role.relevantSectorIds.includes(s.id)),
        exampleEmployers: STATIC_EMPLOYERS.filter((e) => role.exampleEmployerIds.includes(e.id)),
        sources: STATIC_SOURCES.filter((s) => role.sourceIds.includes(s.id)),
      };
    }
  },

  async listLocations(params: LocationFilterParams = {}): Promise<
    PaginatedResult<LocationRecord> & {
      facets: { states: string[]; locationTypes: string[]; tierLabels: string[] };
    }
  > {
    try {
      return await fetchJson(`/api/career-directory/locations${toQueryString(params as Record<string, string | number | undefined>)}`);
    } catch {
      const res = filterLocations(STATIC_LOCATIONS, params);
      return {
        ...res,
        facets: {
          states: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.state))).sort(),
          locationTypes: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.locationType))).sort(),
          tierLabels: Array.from(new Set(STATIC_LOCATIONS.map((l) => l.tierLabel))),
        },
      };
    }
  },

  async getSalaryAndReferenceGuide(): Promise<{
    salaryRanges: SalaryRangeRecord[];
    qualifications: QualificationRecord[];
    skills: SkillRecord[];
    statistics: StatisticRecord[];
    sources: SourceRecord[];
    limitations: string[];
    masterPdfUrl: string;
  }> {
    try {
      return await fetchJson('/api/career-directory/salary-guide');
    } catch {
      return {
        salaryRanges: STATIC_SALARY_RANGES,
        qualifications: STATIC_QUALIFICATIONS,
        skills: STATIC_SKILLS,
        statistics: STATIC_STATISTICS,
        sources: STATIC_SOURCES,
        limitations: buildDirectorySummary().limitations,
        masterPdfUrl: buildDirectorySummary().masterPdfUrl,
      };
    }
  },

  async matchCareerExplorer(req: CareerExplorerRequest): Promise<{
    matches: CareerExplorerMatch[];
    qualification: QualificationRecord | null;
    totalEvaluated: number;
  }> {
    try {
      return await fetchJson('/api/career-explorer/match', {
        method: 'POST',
        body: JSON.stringify(req),
      });
    } catch {
      return matchCareerExplorer(req, STATIC_EMPLOYERS);
    }
  },

  async submitEmployerSuggestion(input: EmployerSuggestionInput): Promise<{
    id: string;
    status: 'pending';
    message: string;
  }> {
    return fetchJson('/api/career-directory/suggestions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
};
