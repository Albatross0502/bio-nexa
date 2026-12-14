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
import type {
  CareerExplorerMatch,
  CareerExplorerRequest,
  EmployerFilterParams,
  LocationFilterParams,
  PaginatedResult,
  RoleFilterParams,
  UnifiedSearchResult,
} from './careerDirectoryEngine';

/**
 * Lazy-load the static directory dataset & engine ONLY when an API request fails
 * (e.g., offline mode or static preview without backend routes).
 * This keeps >1.4 MB of directory JSON out of the initial homepage JS bundle.
 */
async function loadStaticEngine() {
  return import('./careerDirectoryEngine');
}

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
      const engine = await loadStaticEngine();
      return engine.buildDirectorySummary(engine.STATIC_EMPLOYERS);
    }
  },

  async searchUnified(q: string): Promise<UnifiedSearchResult> {
    try {
      return await fetchJson<UnifiedSearchResult>(
        `/api/career-directory/search${toQueryString({ q })}`,
      );
    } catch {
      const engine = await loadStaticEngine();
      return engine.unifiedSearch(q, engine.STATIC_EMPLOYERS);
    }
  },

  async listEmployers(params: EmployerFilterParams = {}): Promise<
    PaginatedResult<EmployerRecord> & {
      facets: { states: string[]; categories: string[]; jobFamilies: string[] };
    }
  > {
    try {
      return await fetchJson(
        `/api/career-directory/employers${toQueryString(params as Record<string, string | number | undefined>)}`,
      );
    } catch {
      const engine = await loadStaticEngine();
      const res = engine.filterEmployers(engine.STATIC_EMPLOYERS, params);
      return {
        ...res,
        facets: {
          states: Array.from(new Set(engine.STATIC_EMPLOYERS.map((e) => e.headquartersState))).sort(),
          categories: Array.from(new Set(engine.STATIC_EMPLOYERS.map((e) => e.category))).sort(),
          jobFamilies: Array.from(new Set(engine.STATIC_EMPLOYERS.flatMap((e) => e.commonJobFamilies))).sort(),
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
      const engine = await loadStaticEngine();
      const employer = engine.STATIC_EMPLOYERS.find(
        (e) => e.id.toLowerCase() === idOrSlug.toLowerCase() || e.slug === idOrSlug.toLowerCase(),
      );
      if (!employer) return null;
      return {
        employer,
        sector: engine.STATIC_SECTORS.find((s) => s.id === employer.sectorId) || null,
        relatedRoles: engine.STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(employer.sectorId)).slice(0, 8),
        sources: engine.STATIC_SOURCES.filter((s) => employer.sourceIds.includes(s.id)),
      };
    }
  },

  async listSectors(): Promise<{ items: Array<SectorRecord & { employerCount: number; roleCount: number }> }> {
    try {
      return await fetchJson('/api/career-directory/sectors');
    } catch {
      const engine = await loadStaticEngine();
      return {
        items: engine.STATIC_SECTORS.map((s) => ({
          ...s,
          employerCount: engine.STATIC_EMPLOYERS.filter((e) => e.sectorId === s.id).length,
          roleCount: engine.STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(s.id)).length,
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
      const engine = await loadStaticEngine();
      const sector = engine.STATIC_SECTORS.find(
        (s) => s.id === idOrSlug || s.slug === idOrSlug.toLowerCase(),
      );
      if (!sector) return null;
      return {
        sector,
        employers: engine.STATIC_EMPLOYERS.filter((e) => e.sectorId === sector.id),
        roles: engine.STATIC_ROLES.filter((r) => r.relevantSectorIds.includes(sector.id)),
        skills: engine.STATIC_SKILLS.filter((sk) => sector.keySkillIds.includes(sk.id)),
        qualifications: engine.STATIC_QUALIFICATIONS.filter((q) => sector.commonQualificationIds.includes(q.id)),
        sources: engine.STATIC_SOURCES.filter((s) => sector.sourceIds.includes(s.id)),
      };
    }
  },

  async listRoles(params: RoleFilterParams = {}): Promise<
    PaginatedResult<RoleRecord> & {
      facets: { jobFamilies: string[]; workTypes: string[]; experienceLevels: string[] };
    }
  > {
    try {
      return await fetchJson(
        `/api/career-directory/roles${toQueryString(params as Record<string, string | number | undefined>)}`,
      );
    } catch {
      const engine = await loadStaticEngine();
      const res = engine.filterRoles(engine.STATIC_ROLES, params);
      return {
        ...res,
        facets: {
          jobFamilies: Array.from(new Set(engine.STATIC_ROLES.map((r) => r.jobFamily))).sort(),
          workTypes: Array.from(new Set(engine.STATIC_ROLES.map((r) => r.workType))).sort(),
          experienceLevels: Array.from(new Set(engine.STATIC_ROLES.map((r) => r.typicalExperienceLevel))),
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
      const engine = await loadStaticEngine();
      const role = engine.STATIC_ROLES.find(
        (r) => r.id.toLowerCase() === idOrSlug.toLowerCase() || r.slug === idOrSlug.toLowerCase(),
      );
      if (!role) return null;
      return {
        role,
        salaryBand: engine.STATIC_SALARY_RANGES.find((s) => s.id === role.indicativeSalaryBandId) || null,
        sectors: engine.STATIC_SECTORS.filter((s) => role.relevantSectorIds.includes(s.id)),
        exampleEmployers: engine.STATIC_EMPLOYERS.filter((e) => role.exampleEmployerIds.includes(e.id)),
        sources: engine.STATIC_SOURCES.filter((s) => role.sourceIds.includes(s.id)),
      };
    }
  },

  async listLocations(params: LocationFilterParams = {}): Promise<
    PaginatedResult<LocationRecord> & {
      facets: { states: string[]; locationTypes: string[]; tierLabels: string[] };
    }
  > {
    try {
      return await fetchJson(
        `/api/career-directory/locations${toQueryString(params as Record<string, string | number | undefined>)}`,
      );
    } catch {
      const engine = await loadStaticEngine();
      const res = engine.filterLocations(engine.STATIC_LOCATIONS, params);
      return {
        ...res,
        facets: {
          states: Array.from(new Set(engine.STATIC_LOCATIONS.map((l) => l.state))).sort(),
          locationTypes: Array.from(new Set(engine.STATIC_LOCATIONS.map((l) => l.locationType))).sort(),
          tierLabels: Array.from(new Set(engine.STATIC_LOCATIONS.map((l) => l.tierLabel))),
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
      const engine = await loadStaticEngine();
      const summary = engine.buildDirectorySummary();
      return {
        salaryRanges: engine.STATIC_SALARY_RANGES,
        qualifications: engine.STATIC_QUALIFICATIONS,
        skills: engine.STATIC_SKILLS,
        statistics: engine.STATIC_STATISTICS,
        sources: engine.STATIC_SOURCES,
        limitations: summary.limitations,
        masterPdfUrl: summary.masterPdfUrl,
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
      const engine = await loadStaticEngine();
      return engine.matchCareerExplorer(req, engine.STATIC_EMPLOYERS);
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
